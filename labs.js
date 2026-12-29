// Each frame describes the state after one teaching step. No learner code runs here.
(() => {
  'use strict';
  const { startingLesson, label } = Playground;
  const root = document.getElementById('lab');
  root.innerHTML = `
    <div class="lab-heading">
      <div class="lab-title"><span class="eyebrow">INTERACTIVE LAB</span><h1>交互实验</h1></div>
      <div class="lab-languages" role="group" aria-label="实验语言">
        <button data-track="python">Python</button>
        <button data-track="cpp">C++</button>
      </div>
      <label>选择实验
        <select id="labMode">
          <option value="loop">循环累加</option>
          <option value="sort">冒泡排序</option>
          <option value="stack">函数调用栈</option>
          <option value="alias">共享对象与引用</option>
        </select>
      </label>
    </div>
    <p class="muted" id="labDesc"></p>
    <div class="lab-grid">
      <div class="lab-source">
        <div class="lab-caption"><span id="labLanguage"></span><span id="labLine"></span></div>
        <pre id="labCode" aria-label="实验代码" tabindex="0"></pre>
        <div id="labRangeWrap">
          <label for="loopRange">循环次数 <output id="loopCount" for="loopRange"></output></label>
          <input type="range" id="loopRange" min="1" max="8" value="4">
        </div>
      </div>
      <div class="sim">
        <div class="lab-caption"><span id="simTitle"></span><strong id="sum"></strong></div>
        <div class="cells" id="cells"></div>
        <div id="simLog" role="status"></div>
      </div>
    </div>
    <div class="lab-controls">
      <div class="lab-timeline">
        <label for="labProgress">步骤 <output id="labPosition" for="labProgress"></output></label>
        <input type="range" id="labProgress" min="0" value="0" aria-label="实验步骤">
      </div>
      <button class="secondary" id="prevStep">上一步</button>
      <button class="primary" id="step">单步执行</button>
      <button class="secondary" id="resetLab">重置</button>
    </div>`;

  const get = (id) => root.querySelector('#' + id);
  const mode = get('labMode');
  const progress = get('labProgress');
  const range = get('loopRange');
  const cells = get('cells');
  const languages = root.querySelectorAll('.lab-languages button');
  const params = new URLSearchParams(location.search);
  let track = params.get('track');
  if (!Object.hasOwn(label, track)) track = startingLesson().track;
  let frames;
  let step;

  function cell(text, state = '') {
    const item = document.createElement('span');
    item.className = 'cell ' + state;
    item.textContent = text;
    return item;
  }

  function loop() {
    const count = Number(range.value);
    const values = Array.from({ length: count }, (_, i) => i + 1);
    const code =
      track === 'python'
        ? ['total = 0', `for i in range(1, ${count + 1}):`, '    total += i']
        : ['int total = 0;', `for (int i = 1; i <= ${count}; ++i) {`, '    total += i;', '}'];
    let total = 0;
    const states = [0, ...values].map((i) => {
      const before = total;
      total += i;
      return {
        line: i ? 3 : 1,
        summary: '总和 = ' + total,
        note: i
          ? `i = ${i}，把 ${i} 加入总和，${before} + ${i} = ${total}。`
          : '先把 total 设为 0，等待第一次循环。',
        draw: () => values.map((n) => cell(n, n === i ? 'current' : n < i ? 'done' : '')),
      };
    });
    const description =
      track === 'python'
        ? `range(1, ${count + 1}) 不包含 ${count + 1}，所以 i 从 1 取到 ${count}。每一步把 i 加到 total 里。`
        : `条件 i <= ${count} 包含等号，所以 i 从 1 取到 ${count}。每一步把 i 加到 total 里。`;
    return { code, states, description };
  }

  function sort() {
    const a = [5, 2, 4, 1, 3];
    const code =
      track === 'python'
        ? [
            'a = [5, 2, 4, 1, 3]',
            'for end in range(len(a)-1, 0, -1):',
            '    for i in range(end):',
            '        if a[i] > a[i+1]:',
            '            a[i], a[i+1] = a[i+1], a[i]',
          ]
        : [
            'int a[] = {5, 2, 4, 1, 3};',
            'for (int end = 4; end > 0; --end)',
            '    for (int i = 0; i < end; ++i)',
            '        if (a[i] > a[i+1])',
            '            std::swap(a[i], a[i+1]);',
          ];
    const states = [];
    let swaps = 0;
    function snapshot(line, note, pair = []) {
      const values = a.slice();
      states.push({
        line,
        note,
        summary: `交换 ${swaps} 次`,
        draw: () =>
          values.map((value, i) => {
            const bar = cell(value, pair.includes(i) ? 'current' : '');
            bar.style.height = 24 + value * 16 + 'px';
            return bar;
          }),
      });
    }
    snapshot(1, '从左向右比较，每一轮都会把剩余数字中最大的一个移到右端。');
    for (let end = a.length - 1; end > 0; end--) {
      for (let i = 0; i < end; i++) {
        const left = a[i],
          right = a[i + 1];
        const swap = left > right;
        if (swap) {
          [a[i], a[i + 1]] = [right, left];
          swaps++;
        }
        const action = swap ? `${left} > ${right}，交换位置` : `${left} ≤ ${right}，保持顺序`;
        snapshot(swap ? 5 : 4, `第 ${a.length - end} 轮，i = ${i}。${action}。`, [i, i + 1]);
      }
    }
    return {
      code,
      states,
      description: '每步比较两个相邻数字，左边更大就交换。高亮的柱子显示这一步比较后的结果。',
    };
  }

  function stack() {
    const code =
      track === 'python'
        ? ['def total(n):', '    if n == 0: return 0', '    return n + total(n - 1)', 'total(3)']
        : [
            'int total(int n) {',
            '    if (n == 0) return 0;',
            '    return n + total(n - 1);',
            '}',
            'int result = total(3);',
          ];
    const states = [];
    const calls = [];
    function snapshot(line, note, value) {
      const stack = calls.slice();
      const finished = !stack.length && value !== undefined;
      states.push({
        line,
        note,
        summary: finished ? `返回值 = ${value}` : `栈深度 ${stack.length}`,
        draw: () => {
          if (!stack.length) return [cell(finished ? '调用结束，栈已清空' : '空栈', 'empty')];
          return stack.map((n, i) => {
            const top = i === stack.length - 1;
            const result = top && value !== undefined ? ' → ' + value : '';
            return cell(`total(${n})${result}`, top ? 'current' : '');
          });
        },
      });
    }
    snapshot(code.length, '准备调用 total(3)，此时栈中还没有函数。');
    for (let n = 3; n >= 0; --n) {
      calls.push(n);
      if (n === 0) snapshot(2, 'total(0) 到达终止条件，准备返回 0。', 0);
      else snapshot(3, `total(${n}) 入栈，需要先求出 total(${n - 1})。`);
    }
    let value = 0;
    while (calls.length > 1) {
      const n = calls.pop();
      const result = value + n + 1;
      snapshot(3, `total(${n}) 返回 ${value} 并出栈。上一层计算 ${n + 1} + ${value} = ${result}。`, result);
      value = result;
    }
    calls.pop();
    snapshot(code.length, `total(3) 返回 ${value}，最后一个调用帧出栈。`, value);
    return {
      code,
      states,
      description: '递归调用会在栈顶增加一个调用帧。遇到终止条件后，函数从栈顶开始逐层返回。',
    };
  }

  function alias() {
    const code =
      track === 'python' ? ['a = [5]', 'b = a', 'b[0] = 8'] : ['int a = 5;', 'int& b = a;', 'b = 8;'];
    const description =
      track === 'python'
        ? 'a 和 b 可以指向同一个列表。通过 b 修改列表元素，再看看 a 读到什么。'
        : '引用 b 是变量 a 的另一个名字。通过 b 赋值，再看看 a 读到什么。';
    const notes =
      track === 'python'
        ? [
            '创建列表 [5]，把它绑定到名字 a。',
            'b 和 a 指向同一个列表，列表没有被复制。',
            '把 b[0] 改为 8，a[0] 也读到 8。',
          ]
        : [
            '创建整型变量 a，初始值为 5。',
            '声明引用 b，让它成为 a 的别名。',
            '通过 b 写入 8，a 的值也变为 8。',
          ];
    const states = notes.map((note, index) => {
      const value = index === 2 ? 8 : 5;
      const display = track === 'python' ? `[${value}]` : String(value);
      return {
        line: index + 1,
        note,
        summary: 'a = ' + display,
        draw: () => {
          const items = [cell('a', 'name')];
          if (index) items.push(cell('b', 'name'));
          items.push(cell(display, 'current'));
          return items;
        },
      };
    });
    return { code, states, description };
  }

  const experiments = { loop, sort, stack, alias };

  function show(index) {
    step = Math.min(frames.length - 1, Math.max(index, 0));
    const frame = frames[step];
    const last = step === frames.length - 1;
    progress.value = step;
    get('labPosition').textContent = `${step} / ${frames.length - 1}`;
    get('prevStep').disabled = get('resetLab').disabled = step === 0;
    get('step').disabled = last;
    get('labLine').textContent = `第 ${frame.line} 行`;
    for (const [i, line] of Array.from(get('labCode').children).entries()) {
      line.setAttribute('aria-current', String(i + 1 === frame.line));
    }
    get('sum').textContent = frame.summary;
    cells.replaceChildren(...frame.draw());
    get('simLog').textContent = frame.note + (last ? ' 实验结束。' : '');
  }

  function prepare(index) {
    const experiment = experiments[mode.value]();
    frames = experiment.states;
    progress.max = frames.length - 1;
    get('labRangeWrap').hidden = mode.value !== 'loop';
    get('loopCount').value = range.value;
    get('labDesc').textContent = experiment.description;
    for (const button of languages) {
      button.setAttribute('aria-pressed', String(button.dataset.track === track));
    }
    get('labLanguage').textContent = label[track] + ' · 代码片段';
    get('simTitle').textContent = mode.selectedOptions[0].textContent;
    cells.dataset.mode = mode.value;
    const pre = get('labCode');
    pre.replaceChildren();
    experiment.code.forEach((text, i) => {
      const line = document.createElement('span');
      line.textContent = text;
      if (i) pre.append('\n');
      pre.append(line);
    });
    show(index);
  }

  // Keep the experiment shareable without changing the classroom bookmark.
  function selectExperiment(index) {
    prepare(index);
    const url = new URL(location.href);
    url.searchParams.set('mode', mode.value);
    url.searchParams.set('track', track);
    try {
      history.replaceState(history.state, '', url);
    } catch {
      // Some browsers restrict URL changes on file:// pages.
    }
  }

  for (const button of languages) {
    button.onclick = () => {
      track = button.dataset.track;
      selectExperiment(step);
    };
  }
  mode.onchange = () => selectExperiment(0);
  range.oninput = () => prepare(0);
  progress.oninput = () => show(progress.valueAsNumber);
  get('prevStep').onclick = () => show(step - 1);
  get('step').onclick = () => show(step + 1);
  get('resetLab').onclick = () => show(0);
  const initialMode = params.get('mode');
  mode.value = Object.hasOwn(experiments, initialMode) ? initialMode : 'loop';
  prepare(0);
})();
