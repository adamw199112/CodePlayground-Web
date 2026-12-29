'use strict';

// One worker serves one language. Each run gets fresh program memory and I/O.
// Keep just the C++ toolchain and most recent compiled program for repeat inputs.
let compiled;
const phase = (name, percent) => postMessage({ phase: name, percent });

async function fetchCompilerAsset(url) {
  const packed = /\/(llvm\.core\.wasm|llvm-resources\.tar)$/.test(url.pathname);
  const response = await fetch(packed ? url.href + '.bin' : url);
  if (!response.ok) throw new Error('无法加载编译器资源。');
  const body = packed ? response.body.pipeThrough(new DecompressionStream('gzip')) : response.body;
  return new Response(body, {
    headers: {
      'Content-Type': url.pathname.endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream',
    },
  });
}

async function compile(source, write) {
  if (compiled?.source === source) {
    write(compiled.warnings, true);
    return compiled.module;
  }
  if (!self.DecompressionStream) throw new Error('请更新浏览器后再试用 C++ 模拟运行。');
  if (!self.CppRuntime) importScripts('cpp-runtime.js' + location.search);
  let last = -1;
  await CppRuntime.runClang(
    null,
    {},
    {
      fetchProgress({ doneLength, totalLength }) {
        const percent = Math.floor((100 * doneLength) / totalLength);
        if (last !== percent) phase('loading', percent);
        last = percent;
      },
    }
  );

  phase('compiling');
  const decoder = new TextDecoder();
  let warnings = '';
  const diagnostic = (bytes) => {
    const text = bytes ? decoder.decode(bytes, { stream: true }) : decoder.decode();
    write(text, true);
    warnings += text;
  };
  try {
    const files = await CppRuntime.runClang(
      [
        'clang++',
        '-std=c++17',
        '-fno-exceptions',
        '-ferror-limit=4',
        '-Wl,--max-memory=67108864',
        'main.cpp',
        '-o',
        'main.wasm',
      ],
      { 'main.cpp': source },
      { stdout: diagnostic, stderr: diagnostic }
    );
    const module = await WebAssembly.compile(files['main.wasm']);
    compiled = { source, module, warnings };
    return module;
  } catch (error) {
    if (error instanceof CppRuntime.Exit) throw new Error('C++ 编译失败，请检查下面的提示。');
    throw error;
  }
}

function runCpp(module, input, write) {
  const { WASI, File, OpenFile, ConsoleStdout } = CppRuntime;
  const stdout = new TextDecoder();
  const stderr = new TextDecoder();
  const wasi = new WASI(
    ['main'],
    [],
    [
      new OpenFile(new File(new TextEncoder().encode(input), { readonly: true })),
      new ConsoleStdout((data) => write(stdout.decode(data, { stream: true }))),
      new ConsoleStdout((data) => write(stderr.decode(data, { stream: true }), true)),
    ],
    { debug: false }
  );
  // No directory handles, environment variables or host objects. Only import
  // WASI functions needed for console programs, with no inherited JS names.
  const api = Object.create(null);
  for (const name of [
    'args_get',
    'args_sizes_get',
    'environ_get',
    'environ_sizes_get',
    'proc_exit',
    'clock_time_get',
    'clock_res_get',
    'random_get',
    'fd_close',
    'fd_fdstat_get',
    'fd_filestat_get',
    'fd_prestat_get',
    'fd_prestat_dir_name',
    'fd_read',
    'fd_seek',
    'fd_tell',
    'fd_write',
    'fd_sync',
  ])
    api[name] = wasi.wasiImport[name];
  const instance = new WebAssembly.Instance(module, { __proto__: null, wasi_snapshot_preview1: api });
  const code = wasi.start(instance);
  write(stdout.decode());
  write(stderr.decode(), true);
  if (code !== 0) throw new Error('程序退出，返回值为 ' + code + '。');
}

self.onmessage = async ({ data: { language, source, input } }) => {
  let output = '';
  let diagnostics = '';
  let error = '';
  function write(text, isError = false) {
    if (output.length + diagnostics.length + text.length > 16384) {
      throw new Error('输出过多，已停止运行。请检查循环或减少打印内容。');
    }
    if (isError) diagnostics += text;
    else output += text;
  }

  try {
    if (language === 'cpp') {
      const module = await compile(source, write);
      phase('executing');
      runCpp(module, input, write);
    } else {
      importScripts('simulator-python.js' + location.search);
      await runPython(source, input, write, () => phase('executing'));
    }
  } catch (failure) {
    if (failure instanceof WebAssembly.LinkError) {
      error = '模拟运行不支持此程序所需的接口，请使用本地版完整判题。';
    } else if (failure instanceof TypeError || failure instanceof DOMException) {
      error = '加载运行环境失败，请检查网络并重试。';
    } else {
      error = failure.message || '运行出错，请检查程序。';
    }
  }
  postMessage({ output, diagnostics, error });
};
