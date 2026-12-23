'use strict';

const form = byId('reviewer-form');
const input = byId('reviewer-name');
byId('scope').textContent = catalog.length + ' 位人物 · 每位 ' + catalog[0].question_specs.length + ' 道题 · 每人一页';

function preview() {
  input.setCustomValidity('');
  byId('filename-preview').textContent = reviewStore.filename(input.value.trim() || '姓名');
  byId('enter').textContent = '进入第 1 位 →';
  byId('progress-note').textContent = '每页完成后点“保存并下一页”。最后一页完成后统一导出。';
  if (!input.value.trim() || input.value.trim() !== reviewStore.name()) return;
  const pending = reviewStore.firstPending();
  if (pending < 0) {
    byId('enter').textContent = '全部完成 · 返回第 1 位';
    byId('progress-note').textContent = '所有人物已审核，可以导出整体进度。';
  } else if (pending > 0 || reviewStore.read(catalog[0])) {
    byId('enter').textContent = '继续第 ' + (pending + 1) + ' 位 →';
  }
}

function ready() {
  if (!form.reportValidity()) return false;
  try {
    reviewStore.setName(input.value);
    return true;
  } catch (error) {
    input.setCustomValidity(error.message);
    input.reportValidity();
    return false;
  }
}

function refreshGuide() {
  try { preview(); }
  catch (error) { reviewStore.message(error.message, true); }
}

form.onsubmit = event => {
  event.preventDefault();
  if (!ready()) return;
  try { location.href = catalog[Math.max(0, reviewStore.firstPending())].page; }
  catch (error) { reviewStore.message(error.message, true); }
};
input.oninput = refreshGuide;
reviewStore.backups(ready, () => null, refreshGuide);
window.addEventListener('pageshow', () => {
  try { input.value = reviewStore.name(); refreshGuide(); }
  catch { reviewStore.message('请开启浏览器本地存储，以便保存审核。', true); }
});
