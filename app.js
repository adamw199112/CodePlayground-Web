(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const {
    getData,
    routes,
    lessons,
    label,
    bookmarks,
    remember,
    done,
    wrong,
    firstOpen,
    resume,
    other,
    startingLesson,
    save,
  } = Playground;
  const data = getData();

  function element(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function advanceBookmark(l) {
    const next = routes[l.track].find((x) => x.index > l.index && !done(x)) || firstOpen(l.track);
    if (review && l.track !== bookmarks.active) {
      remember(next || l, false);
    } else if (!next && firstOpen(other(l.track))) {
      bookmarks[l.track] = l.id;
      const target = resume(other(l.track));
      remember(done(target) ? firstOpen(target.track) : target);
    } else {
      remember(next || l);
    }
  }

  let current = startingLesson();
  let review = false;
  const tracks = [...document.querySelectorAll('.track')];

  function updateProgress() {
    Playground.updateProgress();
    const total = data.done.length;
    $('progressText').textContent = '已完成 ' + total + ' / ' + lessons.length + ' 关';
    $('wrongCount').textContent = data.wrong.length;
    $('wrongBook').disabled = !review && !data.wrong.length;
    $('wrongBook').title = $('wrongBook').disabled ? '暂时没有错题' : '复习两条路线的错题';
    for (const button of tracks) {
      const track = button.dataset.track;
      const count = routes[track].filter(done).length;
      button.setAttribute('aria-pressed', String(current.track === track));
      button.querySelector('.track-end').textContent = count + ' / ' + routes[track].length;
      button.querySelector('.meter span').style.width = (count * 100) / routes[track].length + '%';
    }
  }

  function revealLesson() {
    const node = $('lesson');
    node.focus({ preventScroll: true });
    node.scrollIntoView({ block: 'start' });
  }

  function openLesson(l, { focus = true, reset = false } = {}) {
    if (reset) {
      $('searchLessons').value = '';
      review = false;
    }
    if (!review) remember(l);
    current = l;
    render();
    if (focus) revealLesson();
  }

  function renderMap() {
    const list = $('lessonList');
    const query = $('searchLessons').value.trim().toLowerCase();
    const { track, stage } = current;
    $('wrongBook').setAttribute('aria-pressed', String(review));
    $('stageSelect').value = review ? 'review' : String(stage);
    $('searchLessons').placeholder = review ? '搜索双语错题' : '搜索关卡或代码';
    const candidates = review
      ? lessons.filter(wrong)
      : routes[track].filter((l) => query || l.stage === stage);
    const options = candidates.filter((l) =>
      [l.title, l.code, l.intro, label[l.track], STAGES[l.stage].name].some((text) =>
        text.toLowerCase().includes(query)
      )
    );
    list.replaceChildren(
      ...options.map((l) => {
        const b = element('button', undefined, 'lesson-link');
        b.classList.toggle('active', current === l);
        b.classList.toggle('done', done(l));
        b.setAttribute('aria-current', current === l ? 'step' : 'false');
        const number = done(l) ? '✓' : String(l.index + 1).padStart(2, '0');
        const text = element('span');
        const prefix = review ? label[l.track] + ' · ' : query ? STAGES[l.stage].name + ' · ' : '';
        text.append(
          element('strong', l.title),
          element('small', prefix + l.time + (wrong(l) ? ' · 待复习' : ''))
        );
        b.append(element('span', number, 'number'), text);
        b.onclick = () => openLesson(l);
        return b;
      })
    );
    if (!options.length) {
      const cleared = review && !data.wrong.length;
      list.append(
        element('p', cleared ? '已清空错题，点击错题本回到课程。' : '没有找到匹配的关卡。', 'muted')
      );
    }
    const active = list.querySelector('.active');
    if (active) {
      // Keep the active item visible in the horizontal map without scrolling the whole page.
      list.scrollLeft = active.offsetLeft - list.offsetLeft;
      list.scrollTop = active.offsetTop - list.offsetTop;
    }
  }

  function projectURL(lesson) {
    const project = PROJECTS.find((p) => p.language === lesson.track && p.stage === lesson.stage);
    return 'projects.html?project=' + encodeURIComponent(project.id);
  }

  function render() {
    updateProgress();
    renderMap();
    const l = current;
    $('stageProject').href = projectURL(l);
    const article = $('lesson');
    const heading = label[l.track] + ' · ' + STAGES[l.stage].name + ' · 第 ' + (l.index + 1) + ' 关';
    const analogy = element('div', undefined, 'analogy');
    analogy.append(element('strong', '生活中的类比'), element('p', l.analogy));
    article.replaceChildren(
      element('span', heading, 'eyebrow'),
      element('h2', l.title),
      element('p', l.intro, 'intro'),
      analogy,
      example(l),
      challenge(l)
    );
    if (l.code.trim().includes('\n')) article.append(makePuzzle(l));
  }

  const relatedLabs = {
    'py-03': 'loop',
    'cpp-03': 'loop',
    'py-v2-20': 'stack',
    'cpp-v2-15': 'sort',
    'py-v2-19': 'alias',
    'cpp-05': 'alias',
  };

  function example(l) {
    const wrap = element('div', undefined, 'code-wrap');
    const bar = element('div', undefined, 'code-label');
    bar.append(element('span', l.track === 'python' ? 'mission.py' : 'mission.cpp'));
    if (relatedLabs[l.id]) {
      const link = element('a', '单步观察相关实验 →');
      link.href = 'labs.html?mode=' + relatedLabs[l.id] + '&track=' + l.track;
      bar.append(link);
    }
    const code = element('pre');
    code.tabIndex = 0;
    // Keep all source, including C++ angle brackets, as text. Only color simple tokens.
    const tokens =
      /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\b(?:if|else|elif|for|in|while|return|def|class|import|from|include|int|double|auto|char|bool|const|break|continue|try|catch|except|throw|void|using|namespace|switch|case|public|template|typename|with|as)\b|\b(?:\d+(?:\.\d+)?|True|False|true|false|print|cout)\b/g;
    let start = 0;
    for (const match of l.code.matchAll(tokens)) {
      const value = match[0];
      const cls = /^["']/.test(value)
        ? 'string'
        : /^(\d|True|False|true|false|print|cout)/.test(value)
          ? 'literal'
          : 'keyword';
      code.append(l.code.slice(start, match.index), element('span', value, cls));
      start = match.index + value.length;
    }
    code.append(l.code.slice(start));
    wrap.append(bar, code);
    return wrap;
  }

  function challenge(l) {
    const root = element('section', undefined, 'challenge');
    const choices = element('div', undefined, 'choices');
    choices.setAttribute('role', 'group');
    choices.setAttribute('aria-label', '答案选项');
    const feedback = element(
      'div',
      wrong(l)
        ? '这道题等待复习，答对即可移出错题本。'
        : done(l)
          ? '本关已完成，可以再练一次。'
          : '首次答对 +20 XP，答错不扣分。',
      'feedback'
    );
    feedback.setAttribute('role', 'status');
    const actions = element('div', undefined, 'actions');
    const check = element('button', '检查答案', 'primary');
    const hint = element('button', '提示', 'secondary');
    const next = element('button', undefined, 'secondary next');
    check.disabled = true;
    let selected;

    function updateNext() {
      const last = l.index === routes[l.track].length - 1;
      next.disabled = !done(l) || (review && wrong(l));
      if (review) {
        next.textContent = data.wrong.length ? '下一道错题 →' : '返回课程 →';
        next.onclick = () => {
          const remaining = lessons.filter(wrong);
          const target = remaining.find((x) => lessons.indexOf(x) > lessons.indexOf(l)) || remaining[0];
          $('searchLessons').value = '';
          openLesson(target || startingLesson(), { reset: !target });
        };
      } else if (last) {
        const missing = firstOpen(l.track);
        const target = missing || resume(other(l.track));
        next.textContent = missing ? '继续未完成关卡 →' : '探索另一条路线 →';
        next.onclick = () => openLesson(target, { reset: true });
      } else {
        next.textContent = '下一关 →';
        next.onclick = () => openLesson(routes[l.track][l.index + 1], { reset: true });
      }
    }

    l.choices.forEach((choice, i) => {
      const button = element('button', undefined, 'choice');
      button.append(element('b', String.fromCharCode(65 + i)), element('span', choice));
      button.setAttribute('aria-pressed', 'false');
      button.onclick = () => {
        selected = i;
        check.disabled = false;
        feedback.className = 'feedback';
        feedback.textContent = '选好后，检查答案。';
        [...choices.children].forEach((b, j) => {
          b.className = 'choice' + (i === j ? ' active' : '');
          b.setAttribute('aria-pressed', String(i === j));
        });
      };
      choices.append(button);
    });
    check.onclick = () => {
      Playground.syncProgress();
      const yes = selected === l.answer;
      choices.children[selected].classList.add(yes ? 'correct' : 'wrong');
      feedback.className = 'feedback ' + (yes ? 'success' : 'error');
      check.disabled = true;
      if (yes) {
        const earned = !done(l);
        if (earned) data.done.push(l.id);
        data.wrong = data.wrong.filter((id) => id !== l.id);
        if (!review || (earned && bookmarks[l.track] === l.id)) advanceBookmark(l);
        feedback.textContent = (earned ? '答对了！+20 XP。' : '答对了！') + ' ' + l.explain;
      } else {
        if (!wrong(l)) data.wrong.push(l.id);
        feedback.textContent = '已加入错题本。提示：' + l.hint;
      }
      save();
      updateProgress();
      renderMap();
      updateNext();
    };
    hint.onclick = () => {
      feedback.className = 'feedback';
      feedback.textContent = '提示：' + l.hint;
    };
    updateNext();
    actions.append(check, hint, next);
    const end = routes[l.track][l.index + 1]?.stage !== l.stage;
    if (end && !review) {
      const project = element('a', '挑战本章项目', 'secondary');
      project.href = projectURL(l);
      actions.insertBefore(project, next);
    }
    root.append(element('h3', '预测输出'), element('p', l.question), choices, feedback, actions);
    return root;
  }

  function makePuzzle(l) {
    const root = element('details', undefined, 'puzzle');
    const lines = l.code.split('\n').filter((line) => line.trim());
    const order = lines.map((_, i) => i);
    const chosen = [];
    const bank = element('div', undefined, 'puzzle-bank');
    const output = element('div', undefined, 'puzzle-output');
    const message = element('p', undefined, 'muted');
    message.setAttribute('role', 'status');
    const undo = element('button', '撤销', 'secondary');
    const reset = element('button', '重排', 'secondary');
    const test = element('button', '检查顺序', 'primary');
    const actions = element('div', undefined, 'actions');
    const matches = (ids) => ids.every((i, j) => lines[i] === lines[j]);

    function draw() {
      bank.replaceChildren();
      for (const i of order) {
        if (chosen.includes(i)) continue;
        const b = element('button', lines[i], 'puzzle-piece');
        b.onclick = () => {
          chosen.push(i);
          draw();
          (bank.firstElementChild || test).focus({ preventScroll: true });
        };
        bank.append(b);
      }
      output.textContent = chosen.length ? chosen.map((i) => lines[i]).join('\n') : '等待拼接…';
      undo.disabled = !chosen.length;
      test.disabled = chosen.length !== lines.length;
      message.textContent = '已拼 ' + chosen.length + ' / ' + lines.length + ' 块。';
    }

    reset.onclick = () => {
      chosen.length = 0;
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      if (matches(order)) order.push(order.shift());
      draw();
    };
    undo.onclick = () => {
      chosen.pop();
      draw();
    };
    test.onclick = () => {
      message.textContent = matches(chosen)
        ? '顺序正确！试着解释每一行。'
        : '顺序与示例不同。检查缩进、声明与输出的先后关系。';
    };
    actions.append(undo, reset, test);
    root.append(
      element('summary', '代码拼图 · 加练'),
      element('p', '按示例顺序点击代码块，相同行可互换。', 'muted'),
      bank,
      output,
      actions,
      message
    );
    reset.onclick();
    return root;
  }

  const reviewOption = new Option('双语错题本', 'review');
  reviewOption.disabled = reviewOption.hidden = true;
  $('stageSelect').replaceChildren(
    reviewOption,
    ...STAGES.map((s, i) => new Option('第 ' + (i + 1) + ' 章 · ' + s.name, i))
  );
  $('stageSelect').onchange = (e) => {
    const stage = Number(e.target.value);
    const chapter = routes[current.track].filter((l) => l.stage === stage);
    openLesson(chapter.find((l) => !done(l)) || chapter[0], { reset: true, focus: false });
  };
  $('searchLessons').oninput = renderMap;
  $('wrongBook').onclick = () => {
    if (review) {
      openLesson(startingLesson(), { reset: true, focus: false });
    } else {
      $('searchLessons').value = '';
      review = true;
      openLesson(routes[current.track].find(wrong) || lessons.find(wrong) || current, { focus: false });
    }
  };
  tracks.forEach(
    (b) => (b.onclick = () => openLesson(resume(b.dataset.track), { reset: true, focus: false }))
  );

  if (new URLSearchParams(location.search).get('review') === '1' && data.wrong.length) {
    review = true;
    current = routes[current.track].find(wrong) || lessons.find(wrong);
  }
  document.addEventListener('playground:progress', () => {
    updateProgress();
    renderMap();
  });
  render();
})();
