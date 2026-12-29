// A single editor stays mounted while the connection check or a submission is in flight.
(() => {
  'use strict';
  const { getData, save, updateProgress, startingLesson } = Playground;
  const select = document.getElementById('projectSelect');
  const panel = document.getElementById('projectContent');
  const projectKey = 'codeplayground:project';
  const staticSite = document.documentElement.dataset.hosting === 'static';
  const canConnect = !staticSite && ['http:', 'https:'].includes(location.protocol);
  const encoder = new TextEncoder();
  const maxBytes = 64000; // Same UTF-8 source limit as server.py and runner.py.
  const receipts = new Map();
  const resets = new Map();
  let project,
    pending,
    token,
    checking = false;
  let connection = staticSite
    ? '完整判题仅在本地版提供，模拟运行不计入项目进度。'
    : canConnect
      ? '本机判题服务未连接。'
      : '当前为离线模式，可编辑和保存草稿。';

  // Only fixed markup is injected. Drafts, diagnostics and output are always text.
  panel.innerHTML = `
    <div class="project-content">
      <div class="project-description">
        <span class="project-badge"></span>
        <h2></h2>
        <p class="story"></p>
        <strong>任务目标</strong>
        <p class="requirements"></p>
        <div class="input-heading">
          <label for="simInput">示例输入</label>
          <span class="input-tip">可直接修改</span>
          <button id="useExample">恢复示例</button>
        </div>
        <textarea id="simInput" rows="2" maxlength="16000" placeholder="留空表示没有输入"
          spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
        <div class="expected"><strong>预期输出</strong><pre id="simExpected"></pre></div>
        <p class="runtime-hint"></p>
      </div>
      <div class="project-editor">
        <div class="editor-head">
          <label for="projectCode"></label>
          <span id="draftStatus"></span>
        </div>
        <textarea class="editor" id="projectCode" aria-label="编程挑战代码"
          aria-describedby="editorHelp" spellcheck="false" autocapitalize="off" autocomplete="off" wrap="soft"></textarea>
        <div id="editorHelp">
          <span>Tab 缩进 · Esc 后按 Tab 离开</span>
          <span class="code-size"></span>
        </div>
        <div class="editor-controls">
          <button class="primary" id="simulate" aria-keyshortcuts="Control+Enter Meta+Enter"><span aria-hidden="true">▶</span> 模拟运行</button>
          <button class="secondary" id="stopSimulation" hidden><span aria-hidden="true">■</span> 停止运行</button>
          <button class="secondary" id="runTests">完整判题</button>
          <button class="secondary" id="resetCode">恢复初始模板</button>
          <button class="secondary" id="undoReset" hidden>撤销恢复</button>
        </div>
        <div class="simulation">
          <div class="simulation-head"><strong>实际输出</strong><span id="simStatus" role="status"></span></div>
          <pre id="simOutput" aria-label="实际输出"></pre>
          <pre id="simDiagnostics" aria-label="运行提示" hidden></pre>
        </div>
        <div class="judge-connection">
          <span role="status"></span>
          <button id="retryJudge" hidden>重新连接</button>
        </div>
        <details class="judge-help">
          <summary>如何启用完整判题？</summary>
          <p>安装 Python 3.10+，启动支持 Linux 容器的 Docker，在项目根目录依次执行以下命令。</p>
          <pre>docker build -t codeplayground-judge:1 .
python3 server.py</pre>
          <p>Windows 可用 py server.py。打开 http://127.0.0.1:8765/ 后即可判题。</p>
          <p>从离线页面切换到本机服务前，请在<a href="progress.html">进度管理</a>中导出进度，再到本机服务页面导入草稿。</p>
        </details>
        <p class="project-status" role="status"></p>
        <ul class="judge-results"></ul>
      </div>
    </div>`;
  const find = (selector) => panel.querySelector(selector);
  const code = find('.editor');
  const simulator = createSimulator(panel, code);
  const run = find('#runTests');
  const reset = find('#resetCode');
  const undo = find('#undoReset');
  const retry = find('#retryJudge');
  const status = find('.project-status');
  const results = find('.judge-results');
  if (staticSite) {
    run.hidden = true;
    find('.judge-help').innerHTML = `
      <summary>模拟运行和完整判题有什么区别？</summary>
      <p>模拟运行只检查当前输入。使用示例时会自动对比输出，修改输入后可以自行验证其他情况。</p>
      <p>要验证更多用例，可在<a href="progress.html">进度管理</a>中导出进度，到本地版导入草稿，点击“完整判题”。首次通过可获得 50 XP。</p>`;
  }
  code.maxLength = ProgressStore.MAX_DRAFT_UNITS;
  const language = (p) => (p.language === 'python' ? 'Python' : 'C++');
  const complete = (p) => getData().projects.includes(p.id);
  select.replaceChildren(...PROJECTS.map((p) => new Option('', p.id)));

  function showCompletion() {
    document.getElementById('projectProgress').textContent =
      getData().projects.length + ' / ' + PROJECTS.length + ' 项目';
    PROJECTS.forEach((p, i) => {
      select.options[i].text =
        (complete(p) ? '✓ ' : '') + language(p) + ' · ' + STAGES[p.stage].name + ' · ' + p.title;
    });
    const badge = find('.project-badge');
    const reward = staticSite ? ' · 自主练习' : ' · 首次通过 +50 XP';
    badge.textContent = language(project) + (complete(project) ? ' · 已完成' : reward);
    badge.classList.toggle('complete', complete(project));
  }

  // Avoid re-announcing unchanged live regions on each keystroke.
  function announce(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  function showState() {
    const bytes = encoder.encode(code.value).length;
    const size = find('.code-size');
    size.textContent = staticSite
      ? code.value.length + ' / ' + code.maxLength + ' 代码单元'
      : bytes + ' / ' + maxBytes + ' 字节 (UTF-8)';
    size.classList.toggle('over', !staticSite && bytes > maxBytes);
    run.disabled = !token || !!pending || !code.value.trim() || bytes > maxBytes;
    reset.disabled = code.value === project.starter;
    undo.hidden = !resets.has(project.id);
    reset.hidden = !undo.hidden;
    announce(find('.judge-connection span'), checking ? '正在连接本机判题服务…' : connection);
    retry.hidden = !canConnect || checking || !!token;
    find('.judge-help').hidden = checking || !!token;

    const result = receipts.get(project.id);
    const messages = [];
    const current = !pending && result?.source === code.value;
    if (!staticSite && bytes > maxBytes) {
      messages.push('代码超过判题上限，请缩短到 64000 字节以内。');
    } else if (code.value.length === code.maxLength) {
      messages.push('草稿已达到 32000 个 UTF-16 代码单元的上限，请检查代码是否完整。');
    }
    if (pending) {
      messages.push(
        pending.id === project.id
          ? '正在运行已提交的版本…'
          : language(pending) + '「' + pending.title + '」正在运行，请稍候。'
      );
    } else if (result) {
      messages.push(current ? result.message : '代码已更改，请重新提交完整判题。');
    }
    announce(status, messages.join('\n'));
    status.classList.toggle('success', current && result.status === 'pass');
    results.replaceChildren();
    if (!current) return;
    for (const c of result.cases) {
      const li = document.createElement('li');
      li.className = c.passed ? 'pass' : 'fail';
      li.textContent = (c.passed ? '✓ ' : '✗ ') + '用例 ' + c.index + ' · ' + c.message;
      if (c.actual !== undefined) li.textContent += '\n实际输出：' + c.actual;
      if (c.expected !== undefined) li.textContent += '\n预期输出：' + c.expected;
      results.append(li);
    }
  }

  function choose(p) {
    project = p;
    select.value = p.id;
    find('h2').textContent = p.title;
    find('.story').textContent = p.story;
    find('.requirements').textContent = p.requirements;
    find('label[for="projectCode"]').textContent = p.language === 'python' ? 'main.py' : 'main.cpp';
    const draft = getData().drafts[p.id];
    code.value = draft ?? p.starter;
    simulator.selectProject(p);
    find('#draftStatus').textContent = draft === undefined ? '初始模板' : '本地草稿';
    showCompletion();
    showState();
    try {
      localStorage.setItem(projectKey, p.id);
    } catch {
      // A project bookmark is optional. Draft storage has its own warning.
    }
  }

  function saveDraft() {
    simulator.edited();
    Playground.syncProgress();
    if (code.value === project.starter) delete getData().drafts[project.id];
    else getData().drafts[project.id] = code.value;
    const stored = save();
    find('#draftStatus').textContent = !stored
      ? '仅本页暂存'
      : code.value === project.starter
        ? '初始模板'
        : '草稿已保存';
    showState();
  }

  code.oninput = () => {
    resets.delete(project.id);
    saveDraft();
  };
  let allowTab = false;
  code.onblur = () => {
    allowTab = false;
  };
  code.onkeydown = (event) => {
    if (event.isComposing) return;
    if (event.key !== 'Tab') {
      allowTab = event.key === 'Escape';
      return;
    }
    if (allowTab || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
    const { selectionStart: start, selectionEnd: end } = code;
    if (code.value.length - (end - start) + 4 > code.maxLength) return;
    event.preventDefault();
    code.setRangeText('    ', start, end, 'end');
    code.dispatchEvent(new Event('input'));
  };
  reset.onclick = () => {
    resets.set(project.id, code.value);
    code.value = project.starter;
    saveDraft();
    undo.focus();
  };
  undo.onclick = () => {
    code.value = resets.get(project.id);
    resets.delete(project.id);
    saveDraft();
    code.focus();
  };

  async function request(url, options, timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { ...options, signal: controller.signal });
      if (response.status === 403 || response.status === 503) token = null;
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || '判题请求失败');
      return result;
    } finally {
      clearTimeout(timer);
    }
  }

  async function detectJudge() {
    checking = true;
    showState();
    try {
      const info = await request('/api/status', { headers: { Accept: 'application/json' } }, 8000);
      if (info.app !== 'codeplayground' || typeof info.token !== 'string' || !info.token) return;
      token = info.available === true ? info.token : null;
      connection = token ? '本机容器判题已就绪。' : '请启动 Docker 并构建判题镜像，再重新连接。';
    } catch {
      connection = '未连接到本机判题服务，请检查服务是否已启动。';
    } finally {
      checking = false;
      showState();
    }
  }

  run.onclick = async () => {
    if (!canConnect || run.disabled) return;
    const submitted = project;
    const source = code.value;
    pending = submitted;
    showState();
    try {
      const result = await request(
        '/api/judge',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Playground-Token': token },
          body: JSON.stringify({ project_id: submitted.id, code: source }),
        },
        55000
      );
      if (!Array.isArray(result.cases)) throw new Error('判题结果格式错误');
      receipts.set(submitted.id, { ...result, source });
      Playground.syncProgress();
      if (result.status === 'pass' && !complete(submitted)) {
        getData().projects.push(submitted.id);
        save();
        updateProgress();
        showCompletion();
      }
    } catch (error) {
      if (error.name === 'AbortError' || error instanceof TypeError || error instanceof SyntaxError)
        token = null;
      if (!token) {
        connection =
          error.name === 'AbortError'
            ? '判题请求超时，请重新连接。'
            : '判题服务不可用，请检查服务后重新连接。';
        receipts.delete(submitted.id);
      } else {
        receipts.set(submitted.id, { source, message: '无法判题：' + error.message, cases: [] });
      }
    } finally {
      pending = null;
      showState();
    }
  };

  function initialProject() {
    const id = new URLSearchParams(location.search).get('project');
    const linked = PROJECTS.find((p) => p.id === id);
    if (linked) return linked;
    try {
      const last = localStorage.getItem(projectKey);
      const saved = PROJECTS.find((p) => p.id === last);
      if (saved) return saved;
    } catch {
      // Fall back to the current chapter when storage is unavailable.
    }
    const lesson = startingLesson();
    return PROJECTS.find((p) => p.language === lesson.track && p.stage === lesson.stage) || PROJECTS[0];
  }

  select.onchange = () => {
    choose(PROJECTS.find((p) => p.id === select.value));
    const url = new URL(location.href);
    url.searchParams.set('project', project.id);
    try {
      history.replaceState(history.state, '', url);
    } catch {
      // Some browsers restrict URL changes on file:// pages.
    }
  };
  choose(initialProject());
  document.addEventListener('playground:progress', showCompletion);
  if (canConnect) {
    retry.onclick = detectJudge;
    detectJudge();
  }
})();
