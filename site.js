// Common navigation and the shared classroom record. Keep campaign saves separate.
const Playground = (() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const page = document.body.dataset.page;
  document.querySelector('.topbar').innerHTML = `
    <div class="container bar-content">
      <a class="brand" href="index.html" aria-label="编程游乐场首页"><img src="robot.svg" width="36" height="36" alt=""><span>Code<span>Playground</span></span></a>
      <nav aria-label="主导航">
        <a href="learn.html">学习路线</a>
        <a href="projects.html">项目挑战</a>
        <a href="labs.html">交互实验</a>
        <a href="progress.html">进度管理</a>
        <a href="game.html" class="game-link">游戏闯关</a>
      </nav>
      <div class="score" aria-label="学习经验">
        <svg viewBox="0 0 16 18" width="17" height="19" aria-hidden="true"><path fill="currentColor" d="M7 0h7L9 7h6L4 18l2-8H1Z"/></svg>
        <strong id="xp">0 XP</strong><span id="medal">新手探险家</span>
      </div>
    </div>`;
  const currentLink = document.querySelector('.topbar a[href="' + page + '.html"]');
  currentLink.setAttribute('aria-current', 'page');

  const label = { python: 'Python', cpp: 'C++' };
  const routes = Object.fromEntries(
    Object.entries(LESSONS).map(([track, list]) => [
      track,
      list.map((lesson, index) => ({ ...lesson, track, index })),
    ])
  );
  const lessons = Object.values(routes).flat();
  const byId = new Map(lessons.map((l) => [l.id, l]));
  const codec = ProgressStore.codec(byId, new Set(PROJECTS.map((p) => p.id)));
  const key = 'codeplayground:v2';
  const locationKey = 'codeplayground:position';
  const data = ProgressStore.fresh();
  let blocked = false,
    unsaved = false;

  let lastRecord, lastPosition;
  function storageNotice(message) {
    $('storageNotice').textContent = message;
    $('storageNotice').hidden = !message;
    if (message) {
      // Keep an export available on the current page when leaving would lose an unsaved edit.
      const download = document.createElement('button');
      download.textContent = '导出本页进度';
      download.onclick = exportBackup;
      $('storageNotice').append(' ', download);
    }
  }

  // Different modules can be open in different tabs. Storage events update
  // their counters, and a fresh read before each edit also covers queued events.
  function syncProgress() {
    if (blocked || unsaved) return;
    try {
      const raw = localStorage.getItem(key);
      if (raw === lastRecord) return;
      const record =
        raw === null
          ? codec.normalize({ done: JSON.parse(localStorage.getItem('codeplayground:v1') || '[]') })
          : codec.decode(raw);
      Object.assign(data, record);
      lastRecord = raw;
      updateProgress();
      document.dispatchEvent(new Event('playground:progress'));
    } catch {
      blocked = true;
      storageNotice(
        '未能读取本机进度。为保护原记录，已暂停写入。请先导出本页进度，或前往进度管理导入有效备份。'
      );
    }
  }
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) syncProgress();
  });
  syncProgress();

  function save() {
    if (blocked) return false;
    try {
      const record = codec.encode(data);
      localStorage.setItem(key, record);
      lastRecord = record;
      unsaved = false;
      storageNotice('');
      return true;
    } catch {
      unsaved = true;
      storageNotice('无法写入浏览器存储，本次进度仅保留在当前页面。请在刷新前导出备份。');
      return false;
    }
  }

  // A small, local bookmark per route. Review and search never move it on their own.
  const bookmarks = {};
  try {
    lastPosition = localStorage.getItem(locationKey);
    const saved = JSON.parse(lastPosition);
    for (const track of Object.keys(routes)) {
      if (byId.get(saved?.[track])?.track === track) bookmarks[track] = saved[track];
    }
    if (typeof saved?.active === 'string' && Object.hasOwn(bookmarks, saved.active))
      bookmarks.active = saved.active;
  } catch {
    /* Missing or stale navigation state does not invalidate learner data. */
  }

  function remember(lesson, activate = true) {
    bookmarks[lesson.track] = lesson.id;
    if (activate) bookmarks.active = lesson.track;
    try {
      const position = JSON.stringify(bookmarks);
      localStorage.setItem(locationKey, position);
      lastPosition = position;
    } catch {
      if ($('storageNotice').hidden) storageNotice('浏览器无法保存学习位置，刷新前请导出进度。');
    }
  }

  const done = (l) => data.done.includes(l.id);
  const wrong = (l) => data.wrong.includes(l.id);
  const other = (track) => (track === 'python' ? 'cpp' : 'python');
  const firstOpen = (track) => routes[track].find((l) => !done(l));
  const resume = (track) => byId.get(bookmarks[track]) || firstOpen(track) || routes[track][0];

  function startingLesson() {
    if (bookmarks.active) return resume(bookmarks.active);
    const last = byId.get(data.done.at(-1));
    const track = last?.track || 'python';
    return firstOpen(track) || firstOpen(other(track)) || last;
  }

  function updateProgress() {
    const total = data.done.length;
    $('xp').textContent = total * 20 + data.projects.length * 50 + ' XP';
    $('medal').textContent =
      total === lessons.length ? '双语通关者' : total >= 20 ? '代码探索者' : '新手探险家';
  }

  function exportBackup() {
    syncProgress();
    const blob = new Blob([codec.encode(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'codeplayground-progress.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function importBackup(text) {
    const incoming = codec.decode(text);
    syncProgress();
    if (blocked && !confirm('本机原进度读取失败。要用导入的备份和本页进度替换原记录吗？')) return;
    blocked = false;
    Object.assign(data, codec.merge(data, incoming));
    updateProgress();
    return save();
  }

  // A history traversal can restore a complete document, including its old
  // in-memory record. Reload it only if a different page changed the data.
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || !$('storageNotice').hidden) return;
    try {
      if (localStorage.getItem(key) !== lastRecord || localStorage.getItem(locationKey) !== lastPosition)
        location.reload();
    } catch {
      storageNotice('无法读取浏览器中的记录，请先导出本页进度。');
    }
  });

  return {
    getData: () => data,
    syncProgress,
    save,
    updateProgress,
    exportBackup,
    importBackup,
    label,
    routes,
    lessons,
    done,
    wrong,
    other,
    firstOpen,
    resume,
    startingLesson,
    remember,
    bookmarks,
  };
})();
