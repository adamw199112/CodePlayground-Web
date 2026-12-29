'use strict';

// Each run gets its own worker and WASM instance. The pinned MicroPython binary
// uses Emscripten's longjmp ABI and WASI file descriptors (see micropython-license.txt).
async function runPython(source, input, write, onReady) {
  const response = await fetch('micropython-1.29.0.wasm');
  if (!response.ok) throw new Error('无法加载 Python 运行环境，请刷新重试。');
  const wasm = await WebAssembly.compile(await response.arrayBuffer());
  const encoder = new TextEncoder();
  const stdin = encoder.encode(input);
  const stdout = new TextDecoder('utf-8', { ignoreBOM: true });
  const stderr = new TextDecoder('utf-8', { ignoreBOM: true });
  let cursor = 0;

  // Allow only stdin, stdout and stderr. read() and readline() share a cursor.
  function transfer(fd, vectors, count, result, reading) {
    if (reading ? fd !== 0 : fd !== 1 && fd !== 2) return 8; // EBADF
    const decoder = fd === 2 ? stderr : stdout;
    let total = 0;
    for (let i = 0; i < count; i++, vectors += 8) {
      const start = view.getUint32(vectors, true);
      const size = view.getUint32(vectors + 4, true);
      if (reading) {
        const chunk = stdin.subarray(cursor, cursor + size);
        bytes.set(chunk, start);
        cursor += chunk.length;
        total += chunk.length;
        if (chunk.length < size) break;
      } else {
        const chunk = bytes.subarray(start, start + size);
        write(decoder.decode(chunk, { stream: true }), fd === 2);
        total += chunk.length;
      }
    }
    view.setUint32(result, total, true);
    return 0;
  }

  const wasi = {
    fd_read: (...args) => transfer(...args, true),
    fd_write: (...args) => transfer(...args, false),
    fd_close: () => 8,
    fd_seek: () => 70, // ESPIPE
    fd_sync: () => 0,
  };

  // Only MicroPython's internal jumps are recoverable. Errors from the output
  // quota or blocked host calls must leave the interpreter immediately.
  const jump = Symbol();
  function invoke(index, ...args) {
    const sp = mp.emscripten_stack_get_current();
    try {
      return mp.__indirect_function_table.get(index)(...args);
    } catch (error) {
      if (error !== jump) throw error;
      mp._emscripten_stack_restore(sp);
      mp.setThrew(1, 0);
    }
  }

  const env = {
    _emscripten_throw_longjmp() {
      throw jump;
    },
    _abort_js() {
      throw new Error('Python 运行中止，请检查内存用量。');
    },
    emscripten_resize_heap: () => 0,
    mp_js_ticks_ms: () => performance.now(),
    mp_js_time_ms: () => Date.now(),
    mp_js_random_u32: () => Math.floor(Math.random() * 2 ** 32),
  };
  // No PyScript JS proxy, filesystem or network is exposed to Python.
  for (const { module, name } of WebAssembly.Module.imports(wasm)) {
    if (module !== 'env' || Object.hasOwn(env, name)) continue;
    if (name.startsWith('invoke_')) env[name] = invoke;
    else if (name.startsWith('__syscall_'))
      env[name] = () => -44; // ENOENT
    else
      env[name] = () => {
        throw new Error('模拟运行不支持调用浏览器接口。');
      };
  }

  const mp = new WebAssembly.Instance(wasm, { env, wasi_snapshot_preview1: wasi }).exports;
  const bytes = new Uint8Array(mp.memory.buffer);
  const view = new DataView(mp.memory.buffer);
  mp.emscripten_stack_init();
  mp.__wasm_call_ctors();
  mp.mp_js_init(2048, 1024 * 1024);
  mp.proxy_c_init();
  const result = mp.malloc(12);

  function execute(code) {
    const data = encoder.encode(code);
    const ptr = mp.malloc(data.length + 1);
    if (!ptr) throw new Error('Python 代码过长。');
    bytes.set(data, ptr);
    bytes[ptr + data.length] = 0;
    mp.mp_js_do_exec(ptr, data.length, result);
    mp.free(ptr);
    // Exception record: kind (-1), UTF-8 byte count, pointer to "type\x04traceback".
    if (view.getInt32(result, true) === -1) {
      const length = view.getUint32(result + 4, true);
      const start = view.getUint32(result + 8, true);
      const message = new TextDecoder().decode(bytes.subarray(start, start + length));
      const traceback = message.slice(message.indexOf('\x04') + 1);
      if (message.startsWith('SystemExit\x04') && /\nSystemExit: (?:0|None)?\n$/.test(traceback)) return;
      // Keep EOF errors tied to the student's input() call, not the helper below.
      write(traceback.replace(/^  File "<stdin>", line \d+, in _read_input\n/m, ''), true);
      throw new Error('Python 运行出错');
    }
  }

  // The terminal input() waits for a carriage return and echoes keystrokes.
  // Install a stream-based equivalent separately to preserve source line numbers.
  execute(`import builtins
def _read_input(prompt=""):
    import sys
    print(prompt, end="")
    line = sys.stdin.readline()
    if not line:
        raise EOFError("EOF when reading a line")
    return line.rstrip("\\r\\n")
builtins.input = _read_input
del _read_input, builtins`);
  onReady();
  execute(source);
  const tail = stdout.decode();
  const errorTail = stderr.decode();
  if (tail) write(tail);
  if (errorTail) write(errorTail, true);
}
