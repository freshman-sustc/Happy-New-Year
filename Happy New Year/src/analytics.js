/* 匿名访问统计：只上报随机访客标识和 pageview，不收集表单内容或个人信息。 */
(() => {
  const API_BASE = 'https://4t5xl3ac5227g.kimi.site';
  if (!API_BASE || API_BASE.includes('__ANALYTICS_')) return;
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
  if (!UUID.test(id)) {
    id = uuid();
    if (!id) return;
    try { localStorage.setItem(KEY, id); } catch (e) {}
  }
  const body = JSON.stringify({ visitor_id: id, event: 'pageview' });
  const url = API_BASE + '/api/analytics/collect';
  let sent = false;
  if (navigator.sendBeacon) {
    try { sent = navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=UTF-8' })); } catch (e) {}
  }
  if (!sent && window.fetch) {
    fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body, keepalive: true, credentials: 'omit' }).catch(() => {});
  }
})();
