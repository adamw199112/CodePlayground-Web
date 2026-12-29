(() => {
  'use strict';
  // Continue to accept bookmarks to the old long page.
  function openOldLink() {
    const pages = {
      '#tracks': 'learn.html',
      '#classroom': 'learn.html',
      '#lesson': 'learn.html',
      '#projects': 'projects.html',
      '#lab': 'labs.html',
      '#engineering': 'progress.html',
    };
    if (pages[location.hash]) location.replace(pages[location.hash]);
  }
  openOldLink();
  window.addEventListener('hashchange', openOldLink);

  const { getData, startingLesson, label, lessons, bookmarks } = Playground;
  function render() {
    const data = getData();
    const total = data.done.length;
    const target = startingLesson();
    const fresh = !bookmarks.active && !total && !data.wrong.length;
    const $ = (id) => document.getElementById(id);
    if (!fresh) {
      $('startLabel').textContent = total === lessons.length ? '回顾课程' : '继续学习';
      $('welcome').textContent =
        label[target.track] + ' · 第 ' + (target.index + 1) + ' 关 · ' + target.title;
    }
    $('overall').textContent = '课程进度 ' + Math.round((100 * total) / lessons.length) + '%';
    $('learnInfo').textContent = '已完成 ' + total + ' / ' + lessons.length + ' 关';
    $('projectInfo').textContent = '已通过 ' + data.projects.length + ' / ' + PROJECTS.length + ' 项';
    $('backupInfo').textContent =
      data.wrong.length + ' 道错题 · ' + Object.keys(data.drafts).length + ' 份草稿';
  }
  document.addEventListener('playground:progress', render);
  render();
})();
