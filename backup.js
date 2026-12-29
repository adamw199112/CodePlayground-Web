(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { getData, lessons, exportBackup, importBackup } = Playground;
  const message = $('progressMessage');
  function render() {
    const data = getData();
    $('lessonCount').textContent = data.done.length + ' / ' + lessons.length;
    $('projectCount').textContent = data.projects.length + ' / ' + PROJECTS.length;
    $('reviewCount').textContent = data.wrong.length;
    const drafts = Object.keys(data.drafts);
    $('draftCount').textContent = drafts.length;
    if (data.wrong.length) $('reviewLink').href = 'learn.html?review=1';
    else $('reviewLink').removeAttribute('href');
    if (drafts.length) $('draftLink').href = 'projects.html?project=' + encodeURIComponent(drafts.at(-1));
    else $('draftLink').removeAttribute('href');
  }

  $('exportProgress').onclick = () => {
    try {
      exportBackup();
      message.textContent = '已导出当前浏览器学习进度。';
    } catch (error) {
      message.textContent = '导出失败：' + error.message;
    }
  };
  $('chooseBackup').onclick = () => $('importProgress').click();
  $('importProgress').onchange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      if (file.size > ProgressStore.MAX_BACKUP_BYTES) throw Error('文件过大（上限 3 MiB）');
      const stored = importBackup(await file.text());
      if (stored === undefined) return;
      render();
      message.textContent = stored
        ? '进度已合并，当前草稿优先保留。'
        : '已合并到本页，本机保存失败，请导出备份。';
    } catch (error) {
      message.textContent = '导入失败：' + error.message;
    } finally {
      event.target.value = '';
    }
  };
  document.addEventListener('playground:progress', render);
  render();
})();
