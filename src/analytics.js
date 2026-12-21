/* 匿名访问统计：只上报随机访客标识和 pageview，不收集表单内容或个人信息。 */
(() => {
  const API_BASE = 'https://happy-new-year-stats.freshman-sustc.workers.dev';
  if (!API_BASE || location.origin !== 'https://freshman-sustc.github.io') return;
  const KEY = 'ny-visitor-id-v1';
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  function uuid() {
    if (window.crypto?.randomUUID) return crypto.randomUUID();
    if (!window.crypto?.getRandomValues) return '';
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    a[6] = a[6] & 15 | 64; a[8] = a[8] & 63 | 128;
    const h = [...a].map(n => n.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  let id = '';
  try { id = localStorage.getItem(KEY) || ''; } catch (e) {}
  // 旧服务只有汇总。保留原有标识，避免迁移后老浏览器首次回访重复加 UV。
  const marker = KEY + '-d1';
  let legacy = UUID.test(id);
  if (legacy) {
    try { legacy = localStorage.getItem(marker) !== id; } catch {}
  }
  if (!UUID.test(id)) {
    id = uuid();
    if (!id) return;
    try { localStorage.setItem(marker, id); localStorage.setItem(KEY, id); } catch (e) {}
  }
  const body = JSON.stringify({ visitor_id: id, event: 'pageview', legacy });
  const url = API_BASE + '/api/analytics/collect';
  // 每次页面加载只提交一次。非凭据的简单请求无需预检。
  fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
    body, keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer'
  }).catch(() => {});
})();
