/* 夜空、城市剪影、烟花与粒子文字 */
{
  const FX = window.FX = {};
  const bg = document.getElementById('bg'), fx = document.getElementById('fx'), fg = document.getElementById('fg');
  const B = bg.getContext('2d'), C = fx.getContext('2d'), G = fg.getContext('2d');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX = RM ? 1200 : 3200;
  const PAL = { gold: '#ffd27a', red: '#ff4d5e', rose: '#ff9cc2', white: '#fff4d8', cyan: '#8fe8ff', violet: '#c9a2ff', jade: '#86ffc8', orange: '#ff9a3c' };
  const MIX = [['gold'], ['red', 'gold'], ['rose', 'white'], ['cyan', 'white'], ['violet', 'rose'], ['jade', 'gold'], ['orange', 'red'], ['white', 'gold'], ['red'], ['gold', 'rose']];
  const TYPES = ['peony', 'peony', 'chrys', 'ring', 'willow', 'glitter', 'cross', 'heart'];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.random() * a.length | 0];
  const rgb = h => { const n = parseInt(h.slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  let W = 0, H = 0, D = 1, sky = null, stars = [], last = performance.now();
  let flash = 0, flashRGB = '255,200,120', idle = 0, autoRate = 0, autoT = 0;
  const parts = [], rockets = [], glyph = [];

  function resize() {
    D = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    for (const cv of [bg, fx, fg]) { cv.width = Math.round(W * D); cv.height = Math.round(H * D); }
    for (const x of [B, C, G]) x.setTransform(D, 0, 0, D, 0, 0);
    drawSky(); G.clearRect(0, 0, W, H); drawCity(G, W, H, Math.min(H, W * 1.5));
    const R = seeded(77), n = Math.round(Math.min(220, W * H / 5200));
    stars = Array.from({ length: n }, () => ({ x: R() * W, y: R() * H * 0.62, r: R() < 0.15 ? 1.7 : 1, a: 0.25 + R() * 0.65, s: 0.6 + R() * 1.6, p: R() * 6.28 }));
  }

  function drawSky() {
    sky = document.createElement('canvas');
    sky.width = Math.round(W * D); sky.height = Math.round(H * D);
    const s = sky.getContext('2d'); s.setTransform(D, 0, 0, D, 0, 0);
    const g = s.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0b0207'); g.addColorStop(0.5, '#22060f'); g.addColorStop(0.82, '#4a0f1d'); g.addColorStop(1, '#6e1a24');
    s.fillStyle = g; s.fillRect(0, 0, W, H);
    const r = s.createRadialGradient(W * 0.5, H * 1.08, 10, W * 0.5, H * 1.08, Math.max(W, H) * 0.75);
    r.addColorStop(0, 'rgba(255,130,70,.32)'); r.addColorStop(1, 'rgba(255,130,70,0)');
    s.fillStyle = r; s.fillRect(0, 0, W, H);
  }

  // 三层城市剪影：远处偏亮、近处最暗；中层有一座塔。s 是尺寸倍数，px 是塔的横向位置（海报复用）
  function drawCity(G, W, H, hs, s = 1, px = W > 600 ? 0.74 : 0.78) {
    const R = seeded(2027);
    const layers = [
      { c: '#3a0c1a', e: '#5c1a2b', h: [0.06, 0.16], w: [26, 74], win: 0.05, wc: '255,190,120' },
      { c: '#200610', e: '#4a1424', h: [0.08, 0.2], w: [20, 60], win: 0.17, wc: '255,205,130', pagoda: true },
      { c: '#0d0206', e: '#2c0b15', h: [0.035, 0.09], w: [34, 96], win: 0.1, wc: '255,215,150' }
    ];
    for (const L of layers) {
      let x = -R() * 40 * s;
      while (x < W) {
        const w = (L.w[0] + R() * (L.w[1] - L.w[0])) * s, h = hs * (L.h[0] + R() * (L.h[1] - L.h[0])), top = H - h, k = R(), d = 12 * s;
        G.fillStyle = L.c; G.beginPath();
        if (k < 0.14) { G.moveTo(x, H); G.lineTo(x, top + w * 0.25); G.lineTo(x + w / 2, top); G.lineTo(x + w, top + w * 0.25); G.lineTo(x + w, H); }
        else if (k < 0.28) { G.moveTo(x, H); G.lineTo(x, top + d); G.lineTo(x + w * 0.2, top + d); G.lineTo(x + w * 0.2, top); G.lineTo(x + w * 0.8, top); G.lineTo(x + w * 0.8, top + d); G.lineTo(x + w, top + d); G.lineTo(x + w, H); }
        else G.rect(x, top, w, h);
        G.fill();
        if (k >= 0.28) { G.fillStyle = L.e; G.fillRect(x, top, w, 1.3 * s); }
        if (k > 0.86 && h > 60 * s) { G.fillStyle = L.c; G.fillRect(x + w / 2 - s, top - 18 * s, 2 * s, 18 * s); G.fillStyle = 'rgba(255,90,90,.9)'; G.fillRect(x + w / 2 - 1.5 * s, top - 21 * s, 3 * s, 3 * s); }
        if (L.win) for (let wy = top + 10 * s; wy < H - 6 * s; wy += 9 * s) for (let wx = x + 5 * s; wx < x + w - 6 * s; wx += 8 * s) if (R() < L.win) { G.fillStyle = `rgba(${L.wc},${0.35 + R() * 0.55})`; G.fillRect(wx, wy, 3 * s, 4 * s); }
        x += w + (R() < 0.3 ? R() * 14 * s : 0);
      }
      if (L.pagoda) pagoda(G, H, W * px, Math.max(44 * s, Math.min(W * 0.085, 88 * s)), hs * 0.3, L, s);
    }
  }
  function pagoda(G, H, cx, w, h, L, s) {
    const tiers = 7, th = h * 0.8 / tiers;
    let y = H - 8 * s, tw = w;
    G.fillStyle = L.c; G.fillRect(cx - w * 0.75, H - 10 * s, w * 1.5, 10 * s);
    for (let i = 0; i < tiers; i++) {
      const bw = tw * 0.6, bh = th * 0.6;
      G.fillStyle = L.c; G.fillRect(cx - bw / 2, y - bh, bw, bh);
      G.fillStyle = 'rgba(255,200,120,.75)'; G.fillRect(cx - 2 * s, y - bh * 0.75, 4 * s, bh * 0.5);
      y -= bh;
      const ew = tw * 0.62, up = th * 0.2, rh = th * 0.4;
      G.fillStyle = L.c; G.beginPath();
      G.moveTo(cx - ew, y - up);
      G.quadraticCurveTo(cx - ew * 0.78, y + s, cx - ew * 0.55, y + s);
      G.lineTo(cx + ew * 0.55, y + s);
      G.quadraticCurveTo(cx + ew * 0.78, y + s, cx + ew, y - up);
      G.lineTo(cx + ew * 0.42, y - rh); G.lineTo(cx - ew * 0.42, y - rh);
      G.closePath(); G.fill();
      G.fillStyle = L.e; G.fillRect(cx - ew * 0.42, y - rh, ew * 0.84, 1.2 * s);
      y -= rh; tw *= 0.87;
    }
    G.fillStyle = L.c; G.fillRect(cx - 1.5 * s, y - h * 0.14, 3 * s, h * 0.14);
    G.beginPath(); G.arc(cx, y - h * 0.06, 4 * s, 0, 6.29); G.fill();
  }

  function add(p) { if (parts.length < MAX) parts.push(p); }
  function spark(x, y, vx, vy, col, o) {
    add(Object.assign({ x, y, vx, vy, life: rnd(55, 85), max: 85, col, s: rnd(1.6, 2.6), g: 0.05, d: 0.965, fl: 0, tr: 0, cr: 0 }, o));
  }

  // 一朵烟花：type 决定形状，s 决定大小
  function burst(x, y, o = {}) {
    const s = o.s || 1, type = o.type || pick(TYPES), cols = (o.cols || pick(MIX)).map(c => PAL[c] || c);
    const q = RM ? 0.5 : 1, sphere = sp => { const u = rnd(-1, 1), t = rnd(0, 6.283), r = Math.sqrt(1 - u * u); return [Math.cos(t) * r * sp, Math.sin(t) * r * sp]; };
    if (type === 'ring') {
      const n = Math.round(64 * Math.sqrt(s) * q), sp = 4.2 * s, rot = rnd(0, 6.28), tilt = rnd(0.35, 1);
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283, vx = Math.cos(a) * sp, vy = Math.sin(a) * sp * tilt;
        spark(x, y, vx * Math.cos(rot) - vy * Math.sin(rot), vx * Math.sin(rot) + vy * Math.cos(rot), cols[i % cols.length], { d: 0.955 });
      }
      for (let i = 0; i < 20 * q; i++) { const [vx, vy] = sphere(1.2 * s); spark(x, y, vx, vy, PAL.white, { life: rnd(30, 50), fl: 1 }); }
    } else if (type === 'willow') {
      for (let i = 0; i < 80 * s * q; i++) { const [vx, vy] = sphere(rnd(3.2, 4.4) * s); spark(x, y, vx, vy, PAL.gold, { life: rnd(120, 170), max: 170, g: 0.022, d: 0.975, tr: 1, s: 1.4 }); }
    } else if (type === 'heart') {
      const n = Math.round(80 * q), k = 0.26 * s, rot = rnd(-0.3, 0.3);
      for (let i = 0; i < n; i++) {
        const t = i / n * 6.283, hx = 16 * Math.sin(t) ** 3, hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        spark(x, y, (hx * Math.cos(rot) - hy * Math.sin(rot)) * k, (hx * Math.sin(rot) + hy * Math.cos(rot)) * k, i % 3 ? PAL.rose : PAL.red, { d: 0.95, g: 0.03 });
      }
    } else if (type === 'cross') {
      for (let i = 0; i < 28 * q; i++) { const [vx, vy] = sphere(rnd(3.6, 4.8) * s); spark(x, y, vx, vy, cols[0], { life: rnd(34, 44), max: 44, cr: 1, s: 2.4 }); }
      setTimeout(() => window.Snd && Snd.crackle(12), 650);
    } else if (type === 'chrys') {
      for (let i = 0; i < 60 * s * q; i++) { const [vx, vy] = sphere(rnd(1.6, 2.2) * s); spark(x, y, vx, vy, cols[cols.length - 1]); }
      for (let i = 0; i < 100 * s * q; i++) { const [vx, vy] = sphere(rnd(4.4, 5.4) * s); spark(x, y, vx, vy, cols[0], { tr: 1, s: 1.6 }); }
    } else if (type === 'glitter') {
      for (let i = 0; i < 110 * s * q; i++) { const [vx, vy] = sphere(rnd(3.8, 5) * s); spark(x, y, vx, vy, i % 2 ? PAL.gold : PAL.white, { fl: 1, life: rnd(70, 100), max: 100 }); }
      setTimeout(() => window.Snd && Snd.crackle(16), 500);
    } else {
      for (let i = 0; i < 110 * s * q; i++) { const [vx, vy] = sphere(rnd(4.2, 5.2) * s); spark(x, y, vx, vy, cols[i % cols.length]); }
    }
    flash = Math.min(1, flash + 0.45 * s); flashRGB = rgb(cols[0]);
    if (window.Snd) Snd.boom(s, x / W * 2 - 1);
  }
  function split(p) {
    const a = rnd(0, 1.57);
    for (let i = 0; i < 4; i++) { const t = a + i * 1.5708; spark(p.x, p.y, Math.cos(t) * 1.8, Math.sin(t) * 1.8, i % 2 ? PAL.white : p.col, { life: rnd(20, 30), max: 30, s: 1.6 }); }
  }

  function stepRockets(k) {
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.t += k / 60;
      const p = Math.min(1, r.t / r.T), e = 1 - (1 - p) * (1 - p), px = r.x, py = r.y;
      r.x = r.x0 + (r.tx - r.x0) * e + Math.sin(r.t * 14 + r.w) * 0.6;
      r.y = r.y0 + (r.ty - r.y0) * e;
      C.globalAlpha = 1; C.strokeStyle = '#ffe2a8'; C.lineWidth = 2.2;
      C.beginPath(); C.moveTo(px, py); C.lineTo(r.x, r.y); C.stroke();
      if (Math.random() < 0.8) add({ x: r.x, y: r.y, vx: rnd(-0.4, 0.4), vy: rnd(0.3, 1.2), life: rnd(18, 32), max: 32, col: '#ffb35c', s: 1.4, g: 0.03, d: 0.96, fl: 0, tr: 0, cr: 0 });
      if (p >= 1) { rockets.splice(i, 1); burst(r.x, r.y, r.o); }
    }
  }
  function stepParts(k) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i], dk = Math.pow(p.d, k), px = p.x, py = p.y;
      p.vx *= dk; p.vy = p.vy * dk + p.g * k;
      p.x += p.vx * k; p.y += p.vy * k; p.life -= k;
      if (p.life <= 0) { if (p.cr) split(p); parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
      let a = Math.min(1, p.life / p.max * 1.6);
      if (p.fl && Math.random() < 0.35) a *= 0.2;
      C.globalAlpha = a;
      if (p.tr) { C.strokeStyle = p.col; C.lineWidth = p.s; C.beginPath(); C.moveTo(px, py); C.lineTo(p.x, p.y); C.stroke(); }
      else { C.fillStyle = p.col; C.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); }
    }
  }
  function stepGlyph(now) {
    for (let i = glyph.length - 1; i >= 0; i--) {
      const g = glyph[i];
      if (now < g.t0) continue;
      if (now >= g.end) {
        add({ x: g.x, y: g.y, vx: rnd(-0.6, 0.6), vy: rnd(-0.5, 0.3), life: rnd(50, 90), max: 90, col: g.col, s: g.s, g: 0.045, d: 0.97, fl: 0, tr: 0, cr: 0 });
        glyph[i] = glyph[glyph.length - 1]; glyph.pop(); continue;
      }
      const p = Math.max(0, Math.min(1, (now - g.t0) / g.dur)), e = 1 - Math.pow(1 - p, 3);
      g.x = g.sx + (g.tx - g.sx) * e;
      g.y = g.sy + (g.ty - g.sy) * e - Math.sin(p * Math.PI) * 30;
      if (!RM && g.kind) {
        const t = (now - g.start) / 1000;
        if (g.kind === 'butterfly') {
          g.x = g.cx + (g.x - g.cx) * (.82 + .18 * Math.cos(t * 6));
          g.y -= 10 * Math.sin(t * 3) * e;
        } else if (g.kind === 'galaxy') {
          const a = t * .85, dx = g.x - g.cx, dy = g.y - g.cy;
          g.x = g.cx + dx * Math.cos(a) - dy * Math.sin(a);
          g.y = g.cy + (dx * Math.sin(a) + dy * Math.cos(a)) * .72;
        }
      }
      C.globalAlpha = p < 1 ? 0.9 : 0.62 + 0.38 * Math.sin(now / 180 + g.ph);
      if (g.kind) C.globalAlpha *= .56;
      C.fillStyle = g.col; C.fillRect(g.x - g.s / 2, g.y - g.s / 2, g.s, g.s);
    }
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000) || 0.016, k = dt * 60, t = now / 1000;
    last = now;
    B.globalAlpha = 1; B.drawImage(sky, 0, 0, W, H);
    B.fillStyle = '#fff1d6';
    for (const s of stars) { B.globalAlpha = s.a * (0.55 + 0.45 * Math.sin(t * s.s + s.p)); B.fillRect(s.x, s.y, s.r, s.r); }
    B.globalAlpha = 1;
    if (flash > 0.01) { B.fillStyle = `rgba(${flashRGB},${Math.min(0.3, flash * 0.26)})`; B.fillRect(0, 0, W, H); flash *= Math.pow(0.03, dt); }
    C.globalAlpha = 1;
    C.globalCompositeOperation = 'destination-out';
    C.fillStyle = `rgba(0,0,0,${1 - Math.pow(0.78, k)})`; C.fillRect(0, 0, W, H);
    C.globalCompositeOperation = 'lighter';
    stepRockets(k); stepParts(k); stepGlyph(now);
    C.globalCompositeOperation = 'source-over';
    if (parts.length || rockets.length || glyph.length) idle = 0;
    else if (++idle === 45) C.clearRect(0, 0, W, H);
    if (autoRate) {
      autoT -= dt;
      if (autoT <= 0) { autoT = rnd(0.7, 1.6) / autoRate; FX.launch(rnd(W * 0.08, W * 0.92), rnd(H * 0.1, H * 0.42), { s: rnd(0.45, 0.75), whistle: false }); }
    }
    requestAnimationFrame(frame);
  }

  FX.launch = (tx, ty, o = {}) => {
    const x0 = Math.max(20, Math.min(W - 20, tx + rnd(-W * 0.06, W * 0.06))), T = o.T || rnd(0.85, 1.15);
    rockets.push({ x: x0, y: H + 8, x0, y0: H + 8, tx, ty, t: 0, T, w: rnd(0, 6), o });
    if (o.whistle !== false && Math.random() < 0.55 && window.Snd) Snd.whistle(T);
  };
  FX.burst = burst;
  FX.city = drawCity;
  FX.auto = r => { autoRate = r; autoT = r ? 0.4 : 0; };
  FX.size = () => ({ W, H });
  // 用粒子拼出文字：先在离屏画布上写字，再取像素点作为目标位置
  FX.text = (str, o = {}) => {
    const fs = Math.round(o.size || Math.min(W * 0.8 / 1.9, H * 0.24, 260)), font = `${fs}px ${o.font || 'sans-serif'}`;
    const off = document.createElement('canvas'), ox = off.getContext('2d');
    ox.font = font;
    const tw = Math.ceil(ox.measureText(str).width) + 24, th = Math.ceil(fs * 1.35);
    off.width = tw; off.height = th;
    ox.font = font; ox.textAlign = 'center'; ox.textBaseline = 'middle'; ox.fillStyle = '#fff';
    ox.fillText(str, tw / 2, th / 2);
    const data = ox.getImageData(0, 0, tw, th).data, gap = o.gap || Math.max(4, Math.round(fs / 34));
    let pts = [];
    for (let y = 0; y < th; y += gap) for (let x = 0; x < tw; x += gap) if (data[(y * tw + x) * 4 + 3] > 140) pts.push([x - tw / 2, y - th / 2]);
    const cap = RM ? 500 : 1300;
    if (pts.length > cap) { const step = pts.length / cap; pts = Array.from({ length: cap }, (_, i) => pts[Math.floor(i * step)]); }
    const cx = W / 2, cy = H * (o.y || 0.3), now = performance.now(), cols = (o.cols || ['gold', 'white']).map(c => PAL[c] || c);
    for (const [px, py] of pts) glyph.push({ sx: cx + rnd(-8, 8), sy: cy + rnd(-8, 8), x: cx, y: cy, tx: cx + px, ty: cy + py, t0: now + rnd(0, 200), dur: rnd(900, 1400), end: now + (o.hold || 3400), col: pick(cols), s: rnd(1.7, 2.5), ph: rnd(0, 6.28) });
    burst(cx, cy, { type: 'peony', s: 1.2, cols: o.cols || ['gold', 'white'] });
  };
  // 彩蛋共享文字烟花的聚散效果，坐标以图案半径为单位。
  FX.pattern = kind => {
    const cx = W / 2, cy = H * .47, radius = Math.min(W * .37, H * .18, 200);
    const start = performance.now(), tau = Math.PI * 2;
    const trace = (n, curve, colors, delay = 0) => {
      const steps = RM ? Math.ceil(n / 2) : n;
      for (let i = 0; i < steps; i++) {
        const u = i / steps, [x, y] = curve(u);
        glyph.push({ kind, cx, cy, start, sx: cx, sy: cy, x: cx, y: cy,
          tx: cx + x * radius, ty: cy + y * radius, t0: start + delay + u * 210,
          dur: RM ? 320 : rnd(730, 910), end: start + 2950 + rnd(0, 280),
          col: PAL[pick(colors)], s: rnd(1.7, 2.8), ph: rnd(0, tau) });
      }
    };
    const polar = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
    if (kind === 'star') {
      const tip = i => polar(tau * i / 10 - Math.PI / 2, i % 2 ? .44 : 1);
      [1, .69].forEach((scale, j) => trace(210, u => {
        const i = Math.floor(u * 10), f = u * 10 - i, a = tip(i), b = tip(i + 1);
        return a.map((v, k) => scale * (v + f * (b[k] - v)));
      }, j ? ['orange', 'gold'] : ['white', 'gold'], j * 220));
      trace(72, u => polar(tau * u, 1.08), ['gold'], 360);
    } else if (kind === 'butterfly') {
      for (const side of [-1, 1]) {
        for (const lower of [false, true]) {
          const wing = a => {
            const r = (1 - Math.cos(a)) / 2, w = .3 * Math.sin(a);
            return lower ? [side * (.55 * r + w), .69 * r - w * .65]
              : [side * (.94 * r + w * .65), -.72 * r + w];
          };
          trace(132, u => wing(tau * u), lower ? ['violet', 'rose'] : ['cyan', 'white']);
          trace(64, u => wing(tau * u).map(v => v * .64), ['gold', 'rose'], 210);
        }
        trace(18, u => [side * .18 * u * u, -.13 - .25 * u], ['gold']);
      }
      trace(30, u => [0, (u - .5) * .52], ['white']);
    } else if (kind === 'plum') {
      for (let i = 0; i < 5; i++) {
        const a = tau * i / 5 - Math.PI / 2;
        trace(100, u => {
          const x = .52 - .48 * Math.cos(tau * u), y = .35 * Math.sin(tau * u);
          return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        }, ['rose', 'red', 'rose'], i * 110);
        for (let j = -1; j <= 1; j++) trace(14, u => polar(a + j * .25, .3 * u), ['gold'], 550);
      }
    } else if (kind === 'galaxy') {
      ['cyan', 'violet', 'rose'].forEach((c, i) => {
        trace(220, u => polar(i * tau / 3 + u * 5, u + rnd(-.04, .04)), [c, c, 'white'], i * 100);
      });
      trace(100, u => polar(tau * u, rnd(.02, .16)), ['gold', 'white']);
    }
  };
  FX.finale = () => {
    const n = W > 700 ? 7 : 5;
    for (let i = 0; i < n; i++) setTimeout(() => FX.launch(W * (0.1 + 0.8 * i / (n - 1)), rnd(H * 0.1, H * 0.3), { s: rnd(1, 1.35), T: 0.9, type: pick(['peony', 'chrys', 'ring', 'willow', 'glitter']), whistle: i % 2 === 0 }), i * 90);
    let c = 0;
    const iv = setInterval(() => { FX.launch(rnd(W * 0.08, W * 0.92), rnd(H * 0.08, H * 0.42), { s: rnd(0.8, 1.3), whistle: c % 3 === 0 }); if (++c > 34) clearInterval(iv); }, 260);
  };

  resize();
  let rt = 0;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
  requestAnimationFrame(frame);
}
