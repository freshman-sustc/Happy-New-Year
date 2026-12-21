const origin = 'https://freshman-sustc.github.io';
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const headers = {
  'access-control-allow-origin': origin, 'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'Content-Type', 'cache-control': 'no-store',
  'cross-origin-resource-policy': 'cross-origin'
};
const reply = (status, data) => Response.json({ok: status === 200, data}, {status, headers});
export default {
  async fetch(req, env) {
    const path = new URL(req.url).pathname;
    const from = req.headers.get('Origin');
    if (from && from !== origin) return reply(403);
    if (req.method === 'OPTIONS') return new Response(null,{status:204,headers});
    try {
      if (path === '/api/analytics/summary' && req.method === 'GET') {
        const row = await env.DB.prepare(`
          SELECT legacy.pv + coalesce(live.pv,0) AS pv,
                 legacy.uv + coalesce(live.uv,0) AS uv,
                 max(legacy.updated_at,coalesce(live.updated_at,'')) AS updated_at
          FROM legacy CROSS JOIN
            (SELECT sum(views) pv, sum(new_uv) uv, max(updated_at) updated_at FROM visitors) live
          WHERE legacy.id=1`).first();
        return row ? reply(200,row) : reply(503);
      }
      if (path !== '/api/analytics/collect' || req.method !== 'POST') return reply(404);
      if (from !== origin) return reply(403);
      if (Number(req.headers.get('content-length')) > 512) return reply(413);
      const reader = req.body?.getReader();
      if (!reader) return reply(400);
      let body = '';
      const decoder = new TextDecoder();
      for (;;) {
        const {done,value} = await reader.read();
        if (done) break;
        if (value.byteLength + body.length > 512) { await reader.cancel(); return reply(413); }
        body += decoder.decode(value);
      }
      let event;
      try { event = JSON.parse(body); } catch { return reply(400); }
      if (event?.event !== 'pageview' || typeof event.visitor_id !== 'string' ||
          !uuid.test(event.visitor_id) || typeof event.legacy !== 'boolean') return reply(400);
      const id = new TextEncoder().encode('new-year:' + event.visitor_id.toLowerCase());
      const hash = await crypto.subtle.digest('SHA-256', id);
      await env.DB.prepare(`INSERT INTO visitors(visitor,views,new_uv,updated_at)
        VALUES(hex(?),1,?,strftime('%Y-%m-%dT%H:%M:%fZ','now'))
        ON CONFLICT(visitor) DO UPDATE SET views=views+1, updated_at=excluded.updated_at`)
        .bind(hash,event.legacy ? 0 : 1).run();
      return reply(200);
    } catch { return reply(503); }
  }
};
