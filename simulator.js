'use strict';

// The worker has no access to progress. Only the separate Docker submission
// handler in editor.js can record a passed project.
function createSimulator(panel, code) {
  const find = (selector) => panel.querySelector(selector);
  const input = find('#simInput');
  const restore = find('#useExample');
  const run = find('#simulate');
  const stop = find('#stopSimulation');
  const status = find('#simStatus');
  const output = find('#simOutput');
  const diagnostics = find('#simDiagnostics');
  const available = ['http:', 'https:'].includes(location.protocol) && window.Worker && window.WebAssembly;
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ + Enter' : 'Ctrl + Enter';
  const stdin = (text) => (text && !text.endsWith('\n') ? text + '\n' : text);
  const normalize = (text) => text.trim().replace(/\s+/g, ' ');
  let project, worker, timer;

  function dispose() {
    clearTimeout(timer);
    worker?.terminate();
    worker = null;
  }

  function show(state, message, result) {
    const running = state === 'running';
    const focusStop = running && document.activeElement === run;
    const focusRun = !running && document.activeElement === stop;
    status.dataset.state = state;
    status.textContent = message;
    run.disabled = running || !available || !code.value.trim();
    run.hidden = running;
    stop.hidden = !running;
    if (focusStop) stop.focus({ preventScroll: true });
    if (focusRun) run.focus({ preventScroll: true });
    output.textContent = result ? result.output || '（无输出）' : '';
    diagnostics.textContent = result?.diagnostics || '';
    diagnostics.hidden = !diagnostics.textContent;
    if (result && document.activeElement === run) {
      find('.simulation').scrollIntoView({ block: 'nearest' });
    }
  }

  function edited() {
    // Edits, template restores and project changes cancel an in-flight run.
    if (status.dataset.state === 'running') dispose();
    const sample = stdin(input.value) === project.example.input;
    restore.hidden = sample;
    find('.input-tip').hidden = !sample;
    find('label[for="simInput"]').textContent = sample ? '示例输入' : '自定义输入';
    find('.expected').hidden = !sample;
    show(
      'idle',
      available ? (code.value.trim() ? '等待运行 · ' + shortcut : '请先输入代码') : '模拟运行需要通过网页打开'
    );
  }

  function selectProject(next) {
    if (next.language !== project?.language) dispose();
    project = next;
    input.value = next.example.input.trimEnd();
    find('#simExpected').textContent = next.example.output;
    find('.runtime-hint').textContent = !available
      ? '请使用线上版或启动本机网页服务，并使用支持 WebAssembly 的浏览器。'
      : next.language === 'cpp'
        ? '使用 Clang 编译 C++17，首次运行加载约 27 MB。模拟环境不支持 C++ 异常。'
        : '使用 MicroPython 运行，部分标准库与本机 Python 有差异。';
    edited();
  }

  function fail(message) {
    dispose();
    show('error', message);
  }

  // Deadlines are controlled outside the worker, so a busy loop cannot block them.
  function deadline(ms, message) {
    clearTimeout(timer);
    timer = setTimeout(() => fail(message), ms);
  }

  function receive(event) {
    if (event.target !== worker) return;
    const result = event.data;
    if (result.phase === 'loading') {
      status.textContent = '正在加载 C++ 编译器 · ' + result.percent + '%';
      deadline(120000, '加载超时，请检查网络并重试。');
      return;
    }
    if (result.phase === 'compiling') {
      status.textContent = '正在编译 C++…';
      deadline(45000, '编译超时，请简化代码后重试。');
      return;
    }
    if (result.phase === 'executing') {
      status.textContent = '正在运行…';
      deadline(3000, '运行超时，已停止。请检查循环是否能结束。');
      return;
    }
    clearTimeout(timer);
    if (project.language === 'cpp') {
      timer = setTimeout(dispose, 90000);
    } else {
      dispose();
    }
    if (result.error) show('error', result.error, result);
    else if (stdin(input.value) !== project.example.input) show('done', '自定义输入 · 运行完成', result);
    else if (normalize(result.output) === normalize(project.example.output))
      show('match', '✓ 与示例一致', result);
    else show('mismatch', '与示例不符 · 预期 ' + project.example.output, result);
  }

  function simulate() {
    if (run.disabled) return;
    show('running', '正在准备运行环境…');
    deadline(120000, '加载超时，请检查网络并重试。');
    try {
      if (!worker) {
        worker = new Worker(panel.dataset.worker);
        worker.onmessage = receive;
        worker.onerror = (event) => {
          if (event.target === worker) fail('无法启动运行环境，请刷新页面后重试。');
        };
      }
      worker.postMessage({ language: project.language, source: code.value, input: stdin(input.value) });
    } catch {
      fail('当前浏览器无法启动模拟运行，请更新浏览器或检查网页权限。');
    }
    find('.simulation').scrollIntoView({ block: 'nearest' });
  }

  run.onclick = simulate;
  stop.onclick = () => {
    dispose();
    show('stopped', '已停止运行');
  };
  restore.onclick = () => {
    input.value = project.example.input.trimEnd();
    edited();
    input.focus();
  };
  input.oninput = edited;
  for (const field of [code, input]) {
    field.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter' && !event.isComposing) {
        event.preventDefault();
        simulate();
      }
    });
  }
  return { selectProject, edited };
}
