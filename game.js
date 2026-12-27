(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const engine = QuestEngine;
  const store = QuestStore;
  const levels = QuestLevels;
  const worlds = ['晨光林地', '回声群岛', '迷雾峡谷', '星辉遗迹'];
  const skills = ['顺序执行', '循环', '条件判断', '函数'];
  const commands = {
    F: ['forward', '前进'],
    L: ['left', '左转'],
    R: ['right', '右转'],
    IL: ['left', '没路就左转'],
    IR: ['right', '没路就右转'],
    A: ['', '调用函数 A'],
  };
  const paths = {
    back: 'M20 12H4m7-7-7 7 7 7',
    map: 'm3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2zM9 3v15m6-12v15',
    mute: 'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6',
    sound: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8m3-11q7 7 0 14',
    star: 'M10.7 2.4Q12 -.2 13.3 2.4L16 7.7 22 8.6Q24.2 9 22.5 10.8L18.2 15 19.2 21Q19.6 23.3 17.4 22.2L12 19.4 6.6 22.2Q4.4 23.3 4.8 21L5.8 15 1.5 10.8Q-.2 9 2 8.6L8 7.7Z',
    flag: 'M4 1Q5 1 5 2V3C11 -1 15 9 23 5Q21 12 16 13C11 14 10 11 5 15V22Q4 24 3 22V2Q3 1 4 1Z',
    forward: 'M12 21V3M4 11l8-8 8 8',
    left: 'M20 21v-7a6 6 0 0 0-6-6H4m6-6L4 8l6 6',
    right: 'M4 21v-7a6 6 0 0 1 6-6h10m-6-6 6 6-6 6',
    speed: 'M3 6l7 6-7 6m10-12 7 6-7 6',
    code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
    pad: 'M8 5h8q4 0 5 5l1 6c0 4-3 4-5 2l-2-2H9l-2 2c-2 2-5 2-5-2l1-6q1-5 5-5ZM6 11h4m-2-2v4m7-1h.1m2.5-2.5h.1',
    help: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 4 3q-1 .4-1 2m0 3v.1',
    loop: 'M4 10V9a4 4 0 0 1 4-4h12m-3-3 3 3-3 3m3 6v1a4 4 0 0 1-4 4H4m3-3-3 3 3 3',
    undo: 'M4 9h10a6 6 0 0 1 0 12h-4M9 4 4 9l5 5',
    trash: 'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
    play: 'M5 3v18l16-9Z',
    pause: 'M5 3h5v18H5zM14 3h5v18h-5z',
    step: 'M5 5v14l10-7zm14 0h2v14h-2z',
    reset: 'M3 10a9 9 0 1 1 1 7M3 4v6h6',
    close: 'M5 5l14 14M5 19 19 5',
    bulb: 'M9 21h6M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Z',
    lock: 'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
  };

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  function svg(name) {
    const shape = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    shape.setAttribute('viewBox', '0 0 24 24');
    shape.setAttribute('aria-hidden', 'true');
    const solid = ['star', 'flag', 'play', 'pause', 'step'].includes(name);
    const path = document.createElementNS(shape.namespaceURI, 'path');
    path.setAttribute('d', paths[name]);
    path.setAttribute('fill', solid ? 'currentColor' : 'none');
    path.setAttribute('stroke', solid ? 'none' : 'currentColor');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    shape.setAttribute('stroke-width', '2');
    shape.append(path);
    return shape;
  }
  function button(label, action, cls) {
    const b = el('button', label, cls);
    b.onclick = action;
    return b;
  }
  function starRow(count, big = false) {
    const row = el('span', undefined, big ? 'star-row big-stars' : 'star-row');
    row.setAttribute('aria-label', count + ' 星');
    for (let n = 1; n <= 3; n++) {
      const star = svg('star');
      if (n <= count) star.classList.add('earned');
      row.append(star);
    }
    return row;
  }
  for (const icon of document.querySelectorAll('[data-icon]')) icon.append(svg(icon.dataset.icon));

  const board = createQuestBoard($('board'));
  const dialog = $('popup');
  const content = $('content');
  const palette = [...document.querySelectorAll('[data-add]')];
  const scopes = [...document.querySelectorAll('[data-scope]')];
  let record = store.fresh();
  let blocked = false;
  let level, world, total, pose, program, scope;
  let undo = [];
  let trace = null,
    cursor = 0,
    running = false,
    moving = false,
    generation = 0;

  function warning(text) {
    $('storageNotice').textContent = text;
    $('storageNotice').hidden = !text;
  }
  try {
    const saved = localStorage.getItem(store.key);
    if (saved !== null) record = store.decode(levels, saved);
  } catch {
    blocked = true;
    warning('无法读取存档，已暂停写入。可在关卡地图中导出进度，或导入有效存档恢复保存。');
  }
  // The map may be open in another tab. Preserve its wins without changing
  // the level currently on screen or replacing the user's active draft.
  window.addEventListener('storage', (event) => {
    if (event.key !== store.key || !event.newValue || blocked) return;
    try {
      const other = store.decode(levels, event.newValue);
      const index = record.index;
      const drafts = { ...record.drafts, ...other.drafts };
      if (record.drafts[index]) drafts[index] = record.drafts[index];
      record = { ...store.merge(record, other), index, drafts };
      updateScores();
      if (dialog.open && dialog.dataset.view === 'map') showMap();
    } catch {
      blocked = true;
      warning('其他页面的存档无法读取，已暂停写入。请从关卡地图导出备份。');
    }
  });
  function save() {
    if (blocked) return;
    try {
      localStorage.setItem(store.key, JSON.stringify(record));
      warning('');
    } catch {
      warning('浏览器无法保存进度，请在关卡地图中导出存档。');
    }
  }

  // Short synthesized game effects, created only after the player enables sound.
  let audio;
  function effect(kind) {
    if (!record.sound || !window.AudioContext) return;
    try {
      audio ??= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const [start, end, duration] = {
        tap: [360, 230, 0.055],
        pick: [750, 1540, 0.15],
        error: [195, 72, 0.21],
        win: [505, 1750, 0.33],
      }[kind];
      const tone = audio.createOscillator(),
        gain = audio.createGain(),
        t = audio.currentTime;
      tone.type = kind === 'error' ? 'triangle' : 'sine';
      tone.frequency.setValueAtTime(start, t);
      tone.frequency.exponentialRampToValueAtTime(end, t + duration);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      tone.connect(gain).connect(audio.destination);
      tone.start(t);
      tone.stop(t + duration);
    } catch {
      record.sound = false;
      updateSettings();
    }
  }
  function updateSettings() {
    $('audio').setAttribute('aria-pressed', String(record.sound));
    $('audio').title = record.sound ? '关闭音效' : '开启音效';
    $('audio').replaceChildren(svg(record.sound ? 'sound' : 'mute'));
    $('speed').querySelector('span').textContent = record.speed + '×';
    $('speed').setAttribute('aria-label', '运行速度 ' + record.speed + ' 倍');
  }
  $('audio').onclick = () => {
    record.sound = !record.sound;
    effect('pick');
    updateSettings();
    save();
  };
  $('speed').onclick = () => {
    record.speed = record.speed === 4 ? 1 : record.speed * 2;
    updateSettings();
    save();
  };

  function tell(message, kind = '') {
    $('feedback').textContent = message;
    $('feedback').dataset.kind = kind;
  }
  function intro() {
    if (record.index === 0) return '星芯就在前方！点 3 次「前进」，再点「运行」。';
    if (record.index === 1) return '看绿色箭头。左转和右转只改变朝向，不会前进。';
    if (record.index === 4) return '选次数，点「重复」，加入指令后点「结束循环」。';
    if (record.index === 8) return '前方没路才转弯，有路就保持方向。别忘了加「前进」。';
    if (record.index === 12) return '先点「函数 A」编好动作，再回主程序多次调用它。';
    return [
      '转弯前，先看看机器人正朝着哪边。',
      '把重复的动作放进同一个循环。',
      '让机器人在每一步检查前面有没有路。',
      '找出路线中能重复使用的动作，交给函数 A。',
    ][world];
  }
  function updateScores() {
    $('totalStars').textContent = record.stars.reduce((sum, n) => sum + n, 0);
    $('rating').replaceChildren(starRow(record.stars[record.index] || 0));
    const marks = levels.slice(world * 4, world * 4 + 4).map((_, i) => {
      const index = world * 4 + i;
      return el('span', undefined, index === record.index ? 'current' : record.stars[index] ? 'passed' : '');
    });
    $('path').replaceChildren(...marks);
  }
  function updatePose() {
    $('collected').textContent = pose.collected.length + ' / ' + total;
    $('board').setAttribute(
      'aria-label',
      '机器人在第 ' +
        (pose.y + 1) +
        ' 行第 ' +
        (pose.x + 1) +
        ' 列，朝' +
        '上右下左'[pose.dir] +
        '，已收集 ' +
        pose.collected.length +
        ' / ' +
        total +
        ' 颗星芯'
    );
  }
  function home() {
    generation++;
    running = false;
    moving = false;
    trace = null;
    cursor = 0;
    pose = engine.initial(level);
    board.draw(level, pose, world);
    updatePose();
  }
  function enter(index, initial = false) {
    if (!levels[index] || index > record.stars.length) return;
    dialog.close();
    record.index = index;
    level = levels[index];
    world = Math.floor(index / 4);
    total = level.grid.join('').split('*').length - 1;
    program = record.drafts[index] || store.blank();
    scope = 'main';
    undo = [];
    $('worldName').textContent = worlds[world];
    $('number').textContent = world + 1 + '-' + ((index % 4) + 1);
    $('levelName').textContent = level.name;
    $('objective').replaceChildren('收集', el('b', total + ' 颗星芯'), '，抵达终点', svg('flag'));
    $('terrain').textContent = 'S 起点，* 星芯，G 旗帜，点为道路，# 和 ~ 不可走。\n' + level.grid.join('\n');
    // Do not cover the route with counters if a path enters an upper corner.
    document.querySelector('.viewport').classList.toggle('toolbar', /[.S*G]/.test(level.grid[0]));
    $('times').value = '2';
    $('times').disabled = false;
    document.querySelector('.console').classList.toggle('advanced', world > 0);
    home();
    updateScores();
    updateSettings();
    paintEditor();
    if (store.openLoop(program.fn) || store.openLoop(program.main)) {
      tell('已恢复草稿，请先补完未结束的循环。');
    } else if (engine.cost(program)) {
      tell('已恢复行动序列，可以直接运行或继续修改。');
    } else tell(intro());
    if (!initial) {
      save();
      document.querySelector('h1').focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }

  function slot(op, index, lane) {
    const loop = op.startsWith('['),
      end = op === ']';
    const cls = loop ? 'repeat' : end ? 'repeat loop-end' : op;
    const b = button('', () => remove(index, lane), 'slot ' + cls);
    const name = loop ? '重复 ' + op[1] + ' 次' : end ? '结束循环' : commands[op][1];
    b.title = name + ' · 点击移除';
    b.setAttribute('aria-label', '移除第 ' + (index + 1) + ' 项，' + name);
    if (loop) b.append(svg('loop'), op[1]);
    else if (end) b.textContent = ']';
    else if (op === 'A') b.textContent = 'A';
    else {
      if (op.startsWith('I')) b.append('?');
      b.append(svg(commands[op][0]));
    }
    return b;
  }

  function paintEditor() {
    const spent = engine.cost(program),
      space = level.limit - spent;
    const functions = level.allowed.includes('A');
    const list = program[scope],
      open = store.openLoop(list);
    $('budget').textContent = spent + ' / ' + level.limit + ' 格';
    $('fnLane').hidden = !functions;
    for (const tab of scopes) {
      const lane = tab.dataset.scope;
      tab.hidden = !functions;
      tab.setAttribute('aria-pressed', String(scope === lane));
      $(lane + 'Lane').dataset.active = String(functions && lane === scope);
      const slots = $(lane + 'Slots');
      slots.replaceChildren(...program[lane].map((op, i) => slot(op, i, lane)));
      if (lane === scope) {
        const count = functions ? Math.min(1, space) : space;
        for (let n = 0; n < count; n++) {
          const placeholder = el(
            'span',
            n === 0 ? '+' : String(spent + n + 1),
            'empty' + (n === 0 ? ' first' : '')
          );
          placeholder.setAttribute('aria-hidden', 'true');
          slots.append(placeholder);
        }
      } else if (!program[lane].length) {
        slots.append(el('small', '点击左侧切换'));
      }
    }
    for (const b of palette) {
      b.hidden = !level.allowed.includes(b.dataset.add);
      b.disabled = !space || (scope === 'fn' && b.dataset.add === 'A');
    }
    $('repeat').parentElement.hidden = !level.allowed.includes('[2');
    $('repeat').querySelector('span').textContent = open ? '结束循环' : '重复';
    $('times').hidden = open;
    $('repeat').disabled = open ? list.at(-1).startsWith('[') : space < 2;
    $('undo').disabled = !undo.length;
    $('clear').disabled = !list.length;
    $('showCode').disabled = !spent;
    $('editNote').textContent = open
      ? '加入要重复的指令，再点「结束循环」。'
      : space === 0
        ? '指令格已满。点击已放入的指令可移除。'
        : functions
          ? '两行共用指令格，点击行名切换编辑。'
          : world > 0
            ? '结束循环不占格。点序列中的指令可移除。'
            : '点上方指令添加，点序列中的指令移除。';
    playbackUI();
  }

  // Edits are immutable so that clearing a whole lane or deleting a loop is one undo step.
  function edit(lane, ops) {
    undo.push({ program, scope });
    if (undo.length > 80) undo.shift();
    scope = lane;
    program = { ...program, [scope]: ops };
    changed();
  }
  function changed() {
    home();
    record.drafts[record.index] = program;
    save();
    paintEditor();
    effect('tap');
    if (record.index === 0 && program.main.length === 3 && program.main.every((op) => op === 'F')) {
      tell('路线编好了，点「运行」出发！', 'good');
    } else if (store.openLoop(program[scope])) {
      tell('正在编写循环，结束后才能运行。');
    } else if (!engine.cost(program)) tell(intro());
    else tell('准备好就运行，或点「单步」逐条检查。');
  }
  function add(op) {
    if (running || moving || !level.allowed.includes(op)) return;
    if (op !== ']' && engine.cost(program) >= level.limit) return;
    edit(scope, [...program[scope], op]);
  }
  function remove(index, lane) {
    if (running || moving) return;
    const ops = program[lane].slice();
    const op = ops[index];
    if (op.startsWith('[') || op === ']') {
      // Removing either delimiter unwraps the loop and keeps its contents.
      const start = op === ']' ? ops.slice(0, index).findLastIndex((x) => x.startsWith('[')) : index;
      const close = ops.indexOf(']', start + 1);
      if (close !== -1) ops.splice(close, 1);
      ops.splice(start, 1);
    } else {
      ops.splice(index, 1);
      if (ops[index] === ']' && ops[index - 1]?.startsWith('[')) ops.splice(index - 1, 2);
    }
    edit(lane, ops);
  }
  for (const b of palette) b.onclick = () => add(b.dataset.add);
  $('repeat').onclick = () => add(store.openLoop(program[scope]) ? ']' : '[' + $('times').value);
  $('clear').onclick = () => edit(scope, []);
  $('undo').onclick = () => {
    if (!undo.length) return;
    ({ program, scope } = undo.pop());
    changed();
  };
  for (const tab of scopes)
    tab.onclick = () => {
      scope = tab.dataset.scope;
      paintEditor();
      tell(
        scope === 'fn' ? '在这里编写一段可以多次调用的动作。' : '从主程序开始运行，每次遇到 A 就执行一次函数。'
      );
    };

  function playbackUI() {
    const inProgress = trace && cursor < trace.frames.length;
    const caption = running ? '暂停' : inProgress ? '继续' : '运行';
    $('run').replaceChildren(svg(running ? 'pause' : 'play'), caption);
    $('run').disabled = !program.main.length || (moving && !running);
    $('step').disabled = !program.main.length || running || moving;
    $('reset').disabled = !trace;
    const busy = running || moving;
    for (const b of document.querySelectorAll(
      '.console .slot,.console [data-scope],#palette button,#times,.tools button'
    )) {
      // paintEditor restores the individual availability rules after playback.
      if (busy) b.disabled = true;
    }
    for (const b of document.querySelectorAll('.slot.executing')) b.classList.remove('executing');
    if (trace && cursor) {
      const frame = trace.frames[cursor - 1];
      $(frame.scope + 'Slots').children[frame.pc]?.classList.add('executing');
    }
  }
  function rest() {
    running = false;
    moving = false;
    $('times').disabled = false;
    for (const tab of scopes) tab.disabled = false;
    paintEditor();
  }
  function reset() {
    home();
    rest();
    tell('已回到起点，指令保留。');
  }
  $('reset').onclick = reset;

  async function execute(auto) {
    if (moving || running) return;
    if (!trace || cursor === trace.frames.length) {
      home();
      const result = engine.simulate(level, program);
      if (result.status === 'invalid') {
        tell(result.message, 'error');
        effect('error');
        return;
      }
      trace = result;
      // On short screens the editor may have pushed the maze above the viewport.
      if ($('board').getBoundingClientRect().top < 0) {
        $('board').scrollIntoView({ block: 'start' });
      }
    }
    running = auto;
    const ticket = generation;
    do {
      const frame = trace.frames[cursor++];
      moving = true;
      playbackUI();
      tell(frame.note);
      const delay = (frame.op === 'F' ? 405 : 285) / record.speed;
      const animation = board.move(level, pose, frame, world, delay * 0.76);
      // Keep the execution trace readable even when system preferences disable motion.
      await Promise.all([animation, new Promise((resolve) => setTimeout(resolve, delay))]);
      if (ticket !== generation) return;
      if (frame.collected.length > pose.collected.length) effect('pick');
      pose = frame;
      moving = false;
      updatePose();
      if (cursor === trace.frames.length) {
        rest();
        if (trace.status === 'win') {
          record.stars[record.index] = Math.max(record.stars[record.index] || 0, trace.stars);
          save();
          updateScores();
          effect('win');
          tell(trace.message, 'good');
          win();
        } else {
          effect('error');
          tell(trace.message, 'error');
        }
        return;
      }
    } while (running);
    rest();
  }
  $('run').onclick = () => {
    if (running) {
      running = false;
      playbackUI();
    } else execute(true);
  };
  $('step').onclick = () => execute(false);

  function popup(view, title) {
    // Freeze before the in-flight instruction. A delayed completion must not change a new level.
    if (moving) {
      generation++;
      cursor--;
      board.draw(level, pose, world);
      rest();
      tell('已暂停，点「继续」接着运行。');
    }
    dialog.dataset.view = view;
    $('dialogTitle').textContent = title;
    content.replaceChildren();
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    $('close').focus({ preventScroll: true });
  }
  $('close').onclick = () => dialog.close();
  function actions(...buttons) {
    const row = el('div', undefined, 'buttons');
    row.append(...buttons);
    content.append(row);
  }
  function starsInfo(result) {
    const list = el('ul', undefined, 'results');
    const scores = [
      ['集齐星芯并抵达旗帜', Boolean(result)],
      ['指令不超过 ' + level.par + ' 格', result && engine.cost(program) <= level.par],
      ['执行不超过 ' + level.steps + ' 步', result && result.steps <= level.steps],
    ];
    for (const [name, ok] of scores) {
      const item = el('li');
      const star = svg('star');
      if (!result || ok) star.classList.add('earned');
      item.append(star, name);
      list.append(item);
    }
    content.append(list);
  }
  function win() {
    const last = record.index === levels.length - 1;
    const score = trace.stars;
    popup('win', last ? '远征完成！' : record.index % 4 === 3 ? '新区域已解锁！' : '关卡完成！');
    const banner = el('div', undefined, 'won');
    banner.append(
      starRow(score, true),
      el('h3', last ? '星门已重新点亮' : level.name),
      el('p', '收集 ' + total + ' 颗星芯 · 使用 ' + engine.cost(program) + ' 格 · 执行 ' + trace.steps + ' 步')
    );
    content.append(banner);
    starsInfo(trace);
    if (last) {
      const all = record.stars.reduce((a, b) => a + b, 0);
      content.append(
        el(
          'p',
          all === 48
            ? '全部 16 关都拿到了三星！'
            : '16 关全部完成，已获得 ' + all + ' / 48 星。可从地图回去挑战三星。'
        )
      );
    } else if (record.index % 4 === 3) {
      content.append(el('p', '下一站 · ' + worlds[world + 1] + '　解锁' + skills[world + 1]));
    }
    const next = button(
      last ? '关卡地图' : '下一关 →',
      () => (last ? showMap() : enter(record.index + 1)),
      'primary'
    );
    next.id = 'nextLevel';
    actions(
      button(
        '再挑战',
        () => {
          dialog.close();
          reset();
        },
        'sub'
      ),
      next
    );
    next.focus({ preventScroll: true });
  }

  function showMap() {
    popup('map', '关卡地图');
    worlds.forEach((worldName, w) => {
      const section = el('section', undefined, 'world-row');
      const title = el('h3', worldName);
      title.append(el('span', skills[w]));
      const nodes = el('div', undefined, 'nodes');
      for (let n = 0; n < 4; n++) {
        const i = w * 4 + n;
        const b = button('', () => enter(i), 'node');
        b.disabled = i > record.stars.length;
        b.dataset.index = i;
        if (i === record.index) b.setAttribute('aria-current', 'step');
        b.append(el('b', w + 1 + '-' + (n + 1)), levels[i].name);
        if (b.disabled) {
          const icon = el('i');
          icon.append(svg('lock'));
          b.append(icon);
          b.title = '通过上一关后解锁';
        } else b.append(starRow(record.stars[i] || 0));
        nodes.append(b);
      }
      section.append(title, nodes);
      content.append(section);
    });
    const file = el('input');
    file.type = 'file';
    file.hidden = true;
    file.accept = '.json,application/json';
    const status = el('p', '游戏单独存档，导入会保留更高星级和本机同关指令。');
    status.setAttribute('role', 'status');
    file.onchange = async () => {
      const item = file.files[0];
      if (!item) return;
      try {
        if (item.size > 65536) throw Error('文件过大');
        const data = store.decode(levels, await item.text());
        if (!dialog.open || !file.isConnected) return;
        if (blocked && !confirm('本机存档无法读取，是否用这份存档和本页进度替换原记录？')) return;
        blocked = false;
        record = store.merge(record, data);
        enter(record.index);
        tell('已合并游戏存档。', 'good');
      } catch {
        status.textContent = '导入失败，请选择有效的星芯远征 JSON 存档。';
      } finally {
        file.value = '';
      }
    };
    function download() {
      const a = el('a');
      a.download = 'codeplayground-quest.json';
      a.href = URL.createObjectURL(new Blob([JSON.stringify(record)], { type: 'application/json' }));
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    actions(
      button('导出存档', download, 'sub'),
      button('导入存档', () => file.click(), 'sub')
    );
    content.append(file, status);
  }
  $('map').onclick = showMap;
  $('hint').onclick = () => {
    popup('hint', '路线提示');
    content.append(el('p', level.hint));
    starsInfo(null);
    actions(button('试试看', () => dialog.close(), 'primary'));
  };
  $('goals').onclick = () => {
    popup('goals', '三星目标');
    starsInfo(null);
    content.append(
      el(
        'p',
        '集齐星芯并抵达旗帜就能解锁下一关。每次前进、转向或判断算一步。重复和调用占用指令格，执行时只计算里面的动作。'
      )
    );
  };
  $('help').onclick = () => {
    popup('help', '怎么玩');
    const tips = [
      [
        '到达旗帜',
        '点指令排出路线，再点运行。沿箭头方向前进一格，经过星芯会自动收集。左转或右转只转 90°，不会移动。',
      ],
      [
        '修正路线',
        '点序列中的指令可移除。用单步检查每次动作，回到起点会保留指令。用方向键 ↑、←、→ 也能添加动作。',
      ],
      [
        '重复一组动作',
        '先选次数，再点「重复」。放入动作后点「结束循环」，结束符不占格。移除循环边界会保留里面的动作。',
      ],
      ['根据路况转弯', '「没路就左转」只在前方没有路时左转。有路时不转，之后都需要用「前进」移动。右转同理。'],
      [
        '让动作重复使用',
        '点「函数 A」一行编写动作，再点「主程序」添加「调用 A」。每次调用都会执行整段函数。函数和主程序共用指令格。',
      ],
    ];
    for (const [title, body] of tips.slice(0, world + 2)) content.append(el('h3', title), el('p', body));
    actions(button('继续探险', () => dialog.close(), 'primary'));
  };
  $('showCode').onclick = () => {
    popup('code', '我的程序');
    const error = engine.validate(level, program);
    if (error) {
      content.append(el('p', error));
      return;
    }
    const tabs = el('div', undefined, 'lang');
    const code = el('pre', undefined, 'code-view');
    code.tabIndex = 0;
    function select(lang) {
      code.textContent = engine.toCode(program, lang);
      for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    }
    for (const [lang, name] of [
      ['python', 'Python'],
      ['cpp', 'C++'],
    ]) {
      const b = button(name, () => select(lang));
      b.dataset.lang = lang;
      tabs.append(b);
    }
    const legend = el('div', undefined, 'legend');
    for (const [fn, name] of [
      ['forward', '前进一格'],
      ['turn_left', '左转 90°'],
      ['turn_right', '右转 90°'],
      ['path_ahead', '判断前方是否有路'],
    ])
      legend.append(el('code', fn + '()'), name);
    content.append(
      tabs,
      code,
      el('p', '下列函数由虚拟机器人提供。游戏通关或撞到障碍时会提前停止执行。'),
      legend
    );
    select('python');
  };

  document.addEventListener('keydown', (event) => {
    if (dialog.open || event.target.tagName === 'SELECT' || event.altKey || event.ctrlKey || event.metaKey)
      return;
    const op = { ArrowUp: 'F', ArrowLeft: 'L', ArrowRight: 'R' }[event.key];
    if (op) {
      event.preventDefault();
      if (!event.repeat) add(op);
    }
  });
  // Expose the layout before the first synchronous draw so the canvas can measure it.
  document.querySelector('.playfield').hidden = false;
  enter(record.index, true);
  $('audio').disabled = false;
  $('map').disabled = false;
})();
