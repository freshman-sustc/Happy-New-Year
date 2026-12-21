/* 分享海报：愿望海报 / 新年签海报。1080×1620 竖版，可用本机照片做背景，导出 PNG */
{
  const PW = 1080, PH = 1620;
  const HAND = '"Ma Shan Zheng", STKaiti, KaiTi, serif';
  const NUM = '"Anton", Impact, "Arial Black", sans-serif';
  const SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif';
  const FW = ['#ffd27a', '#ff5a6a', '#ff9cc2', '#fff4d8', '#ffb35c'];
  const STYLES = [
    { bg: ['#0b0207', '#2a0712', '#6e1a24'], ink: '#fff2e0', gold: '#ffd98a', sub: 'rgba(255,242,224,.72)', night: true, seal: ['#c8162a', '#fff2e0'], tint: '16,3,8' },
    { bg: ['#cf1a2e', '#b3121f', '#8c0c19'], ink: '#fff4dc', gold: '#ffd98a', sub: 'rgba(255,236,200,.88)', night: false, seal: ['#ffe2a0', '#a50f1f'], tint: '128,9,22' }
  ];
  const PUNC = '，,。！!？?、；;：: ';
  const p2 = n => String(n).padStart(2, '0');
  // 行尾是全角标点时，字形只占左半边，往右挪一点让整行看起来居中
  const ctext = (c, l, x, y, fs) => c.fillText(l, '，。！？、；：'.includes(l.slice(-1)) ? x + fs * 0.3 : x, y);
  const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // 按字换行（中文没有空格可断）
  function wrap(c, text, maxW) {
    const lines = [];
    let line = '';
    for (const ch of text) {
      const t = line + ch;
      if (line && c.measureText(t).width > maxW) { lines.push(line); line = ch; } else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  // 中文分词（浏览器支持时），用来找“词与词之间”的断行位置，避免把“每天”拆成两行
  const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
  function bounds(text) {
    if (!SEG) return null;
    const b = []; let n = 0;
    for (const s of SEG.segment(text)) { n += [...s.segment].length; b.push(n); }
    return b;
  }
  // 排成几行：放得下就一行；能在标点处断就在标点处断；否则按字数平均分，断点挪到最近的词边界，
  // 不让行首是标点，也不让最后一行只剩一个字
  function split(c, text, maxW, maxLines) {
    const ch = [...text], W = t => c.measureText(t).width, tw = W(text), tol = maxW * 1.05;
    if (tw <= maxW) return [text];
    const minN = Math.ceil(tw / maxW);
    const segs = []; let cur = '';
    for (const x of ch) { cur += x; if (PUNC.includes(x)) { segs.push(cur); cur = ''; } }
    if (cur) segs.push(cur);
    if (segs.length > 1 && segs.every(sg => W(sg) <= tol)) {
      const out = []; let line = '';
      for (const sg of segs) { if (line && W(line + sg) > tol) { out.push(line); line = sg; } else line += sg; }
      out.push(line);
      if (out.length <= Math.min(maxLines, minN + 1) && out.every(l => [...l].length > 1)) return out;
    }
    const n = Math.min(maxLines, minN), per = ch.length / n, B = bounds(text), cuts = [];
    let prev = 0;
    for (let k = 1; k < n; k++) {
      const t = Math.round(per * k);
      let best = t, d = 3;
      if (B) for (const b of B) if (b > prev + 1 && b < ch.length - 1 && !PUNC.includes(ch[b]) && Math.abs(b - t) < d) { d = Math.abs(b - t); best = b; }
      while (best < ch.length - 1 && PUNC.includes(ch[best])) best++;
      cuts.push(best); prev = best;
    }
    const out = []; let a = 0;
    for (const b of [...cuts, ch.length]) { out.push(ch.slice(a, b).join('')); a = b; }
    return out.every(l => l && W(l) <= tol) ? out : wrap(c, text, maxW).slice(0, maxLines);
  }
  // 愿望字号：按字数先定；略超一行就缩小塞进一行；高度放不下就继续缩小
  function fitWish(c, text, maxW, maxH) {
    const n = [...text].length;
    let fs = n <= 6 ? 128 : n <= 10 ? 108 : n <= 16 ? 92 : 80;
    for (;;) {
      c.font = `${fs}px ${HAND}`;
      const tw = c.measureText(text).width;
      if (tw > maxW && tw < maxW * 1.25) { fs = Math.floor(fs * maxW / tw); c.font = `${fs}px ${HAND}`; }
      const lines = split(c, text, maxW, 3);
      if (fs * (0.52 + 1.28 * lines.length) + 10 <= maxH || fs <= 56) return { fs, lines };
      fs -= 6;
    }
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath(); c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  // 静态烟花：沿放射线排点，越往外越亮，略微下垂
  function burst(c, R, x, y, r, col) {
    c.fillStyle = col;
    const n = 56 + (R() * 30 | 0);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + R() * 0.05, len = r * (0.72 + R() * 0.28);
      for (let j = 1; j <= 5; j++) {
        const d = len * j / 5;
        c.globalAlpha = 0.12 + 0.16 * j;
        c.beginPath();
        c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d + d * d / r * 0.14, j === 5 ? 4.2 : 2.2, 0, 6.283);
        c.fill();
      }
    }
    c.globalAlpha = 1;
  }
  function lantern(c, x, y, s) {
    const gl = c.createRadialGradient(x, y, 10 * s, x, y, 190 * s);
    gl.addColorStop(0, 'rgba(255,170,80,.5)'); gl.addColorStop(1, 'rgba(255,170,80,0)');
    c.fillStyle = gl; c.fillRect(x - 200 * s, y - 200 * s, 400 * s, 400 * s);
    const w = 124 * s, h = 150 * s;
    c.beginPath();
    c.moveTo(x - w * 0.36, y + h * 0.5);
    c.bezierCurveTo(x - w * 0.64, y + h * 0.08, x - w * 0.62, y - h * 0.5, x, y - h * 0.5);
    c.bezierCurveTo(x + w * 0.62, y - h * 0.5, x + w * 0.64, y + h * 0.08, x + w * 0.36, y + h * 0.5);
    c.closePath();
    const bg = c.createRadialGradient(x, y + h * 0.22, 5 * s, x, y, h * 0.78);
    bg.addColorStop(0, '#fff6c8'); bg.addColorStop(0.3, '#ffc256'); bg.addColorStop(0.7, '#f0642a'); bg.addColorStop(1, '#a8261a');
    c.fillStyle = bg; c.fill();
    c.save(); c.clip();
    c.strokeStyle = 'rgba(150,40,20,.3)'; c.lineWidth = 2.4 * s;
    for (const k of [-0.32, 0, 0.32]) { c.beginPath(); c.moveTo(x + k * w * 0.7, y - h * 0.5); c.quadraticCurveTo(x + k * w * 1.3, y, x + k * w * 0.62, y + h * 0.5); c.stroke(); }
    c.restore();
    c.fillStyle = '#7a1a12'; rr(c, x - w * 0.38, y + h * 0.5 - 5 * s, w * 0.76, 10 * s, 4 * s); c.fill();
    const fl = c.createRadialGradient(x, y + h * 0.5 + 6 * s, 1, x, y + h * 0.5 + 6 * s, 20 * s);
    fl.addColorStop(0, '#fffbe0'); fl.addColorStop(1, 'rgba(255,200,80,0)');
    c.fillStyle = fl; c.beginPath(); c.arc(x, y + h * 0.5 + 6 * s, 20 * s, 0, 6.283); c.fill();
  }
  function seal(c, x, y, size, text, bgc, ink) {
    c.save(); c.translate(x, y); c.rotate(-0.08);
    c.fillStyle = bgc; rr(c, -size / 2, -size / 2, size, size, size * 0.12); c.fill();
    c.strokeStyle = ink; c.lineWidth = 3; rr(c, -size / 2 + 9, -size / 2 + 9, size - 18, size - 18, size * 0.08); c.stroke();
    c.fillStyle = ink; c.font = `${Math.round(size * 0.36)}px ${HAND}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text[0], 0, -size * 0.19); c.fillText(text[1], 0, size * 0.2);
    c.restore();
  }

  /* ---------- 背景 ---------- */
  function bgPlain(c, S, R) {
    const g = c.createLinearGradient(0, 0, 0, PH);
    g.addColorStop(0, S.bg[0]); g.addColorStop(0.6, S.bg[1]); g.addColorStop(1, S.bg[2]);
    c.fillStyle = g; c.fillRect(0, 0, PW, PH);
    if (S.night) {
      c.fillStyle = '#fff1d6';
      for (let i = 0; i < 160; i++) { const r = R() < 0.15 ? 2.6 : 1.5; c.globalAlpha = 0.25 + R() * 0.6; c.fillRect(R() * PW, R() * PH * 0.72, r, r); }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';
      for (const [fx, fy] of [[0.18, 0.16], [0.84, 0.11], [0.88, 0.42], [0.12, 0.47]]) {
        burst(c, R, PW * (fx + (R() - 0.5) * 0.06), PH * (fy + (R() - 0.5) * 0.04), 110 + R() * 90, FW[R() * FW.length | 0]);
      }
      c.globalCompositeOperation = 'source-over';
      const hg = c.createRadialGradient(PW / 2, PH * 1.05, 10, PW / 2, PH * 1.05, PW * 0.9);
      hg.addColorStop(0, 'rgba(255,130,70,.35)'); hg.addColorStop(1, 'rgba(255,130,70,0)');
      c.fillStyle = hg; c.fillRect(0, 0, PW, PH);
    } else {
      c.save(); c.globalAlpha = 0.07; c.fillStyle = S.gold; c.font = `980px ${HAND}`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('福', PW / 2, PH * 0.5); c.restore();
      c.fillStyle = S.gold;
      for (let i = 0; i < 90; i++) { c.globalAlpha = 0.15 + R() * 0.45; c.beginPath(); c.arc(R() * PW, R() * PH, 1.5 + R() * 3, 0, 6.283); c.fill(); }
      c.globalAlpha = 1;
      c.strokeStyle = S.gold; c.lineWidth = 4; c.strokeRect(46, 46, PW - 92, PH - 92);
      c.lineWidth = 1.5; c.strokeRect(62, 62, PW - 124, PH - 124);
    }
  }
  // 照片背景：上方压一点暗色托住标题，中间露出照片，下半部渐变成底色托住文字
  function bgPhoto(c, S, img) {
    c.drawImage(img, 0, 0, PW, PH);
    const t = S.tint;
    let g = c.createLinearGradient(0, 0, 0, PH * 0.36);
    g.addColorStop(0, `rgba(${t},.66)`); g.addColorStop(1, `rgba(${t},0)`);
    c.fillStyle = g; c.fillRect(0, 0, PW, PH * 0.36);
    g = c.createLinearGradient(0, PH * 0.4, 0, PH);
    g.addColorStop(0, `rgba(${t},0)`); g.addColorStop(0.36, `rgba(${t},.84)`); g.addColorStop(1, `rgba(${t},.94)`);
    c.fillStyle = g; c.fillRect(0, PH * 0.4, PW, PH * 0.6);
  }

  /* ---------- 内容 ---------- */
  function wishBody(c, S, o, L) {
    const lk = o.luck;
    c.font = `36px ${SANS}`;
    const ll = lk ? split(c, lk.line, 820, 2) : [];
    const lukH = lk ? 96 + ll.length * 52 : 0;
    const { fs, lines } = fitWish(c, o.wish, 860, L.by[1] - 70 - lukH - L.wish);
    c.font = `${fs}px ${HAND}`; c.fillStyle = S.ink;
    let y = L.wish + fs * 0.8;
    c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 16;
    for (const l of lines) { ctext(c, l, PW / 2, y, fs); y += fs * 1.28; }
    c.restore();
    y += 10 - fs * 0.28;
    if (lk) {
      y += 40;
      c.fillStyle = S.gold; c.font = `40px ${SANS}`;
      c.fillText(`新年签 · ${lk.n}（${lk.lv}）`, PW / 2, y); y += 56;
      c.fillStyle = S.sub; c.font = `36px ${SANS}`;
      for (const l of ll) { ctext(c, l, PW / 2, y, 36); y += 52; }
    }
    return y;
  }
  // 宜 / 忌：放得下就并排，放不下就上下两行
  function yj(c, cx, y, s, a, b) {
    const r = 26 * s, gap = 14 * s, mid = 60 * s;
    c.font = `${34 * s}px ${SANS}`;
    const ia = r * 2 + gap + c.measureText(a).width, ib = r * 2 + gap + c.measureText(b).width;
    const one = ia + mid + ib <= 640 * s, x0 = cx - (ia + mid + ib) / 2;
    const pos = one ? [[x0, y], [x0 + ia + mid, y]] : [[cx - ia / 2, y - 36 * s], [cx - ib / 2, y + 36 * s]];
    c.textBaseline = 'middle';
    [[a, '宜', '#b3162a'], [b, '忌', '#4d0f1a']].forEach(([t, k, col], i) => {
      const [x, yy] = pos[i];
      c.fillStyle = col; c.beginPath(); c.arc(x + r, yy, r, 0, 6.283); c.fill();
      c.fillStyle = '#fff6e6'; c.font = `${28 * s}px ${SANS}`; c.textAlign = 'center'; c.fillText(k, x + r, yy + s);
      c.fillStyle = '#4d0f1a'; c.font = `${34 * s}px ${SANS}`; c.textAlign = 'left'; c.fillText(t, x + r * 2 + gap, yy + s);
    });
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  }
  // 签纸：和抽签时翻开的那张一样
  const CH = 690;
  function card(c, cx, top, s, L) {
    const w = 760 * s, h = CH * s, x = cx - w / 2;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 60 * s; c.shadowOffsetY = 20 * s;
    c.fillStyle = '#fff6e6'; rr(c, x, top, w, h, 36 * s); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(179,22,42,.38)'; c.lineWidth = 2.5 * s;
    rr(c, x + 20 * s, top + 20 * s, w - 40 * s, h - 40 * s, 24 * s); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';
    c.fillStyle = '#b3162a'; c.font = `${38 * s}px ${SANS}`;
    c.fillText(`第 ${p2(L.no)} 签 · ${L.lv}`, cx, top + 104 * s);
    let fs = 150 * s;
    c.font = `${fs}px ${HAND}`;
    const nw = c.measureText(L.n).width, maxN = w - 140 * s;
    if (nw > maxN) { fs *= maxN / nw; c.font = `${fs}px ${HAND}`; }
    c.fillText(L.n, cx, top + 290 * s);
    // 签名下方一道细线和菱形
    const oy = top + 348 * s;
    c.strokeStyle = 'rgba(179,22,42,.45)'; c.lineWidth = 2 * s;
    c.beginPath(); c.moveTo(cx - 150 * s, oy); c.lineTo(cx - 22 * s, oy); c.moveTo(cx + 22 * s, oy); c.lineTo(cx + 150 * s, oy); c.stroke();
    c.fillStyle = 'rgba(179,22,42,.6)';
    c.beginPath(); c.moveTo(cx, oy - 9 * s); c.lineTo(cx + 9 * s, oy); c.lineTo(cx, oy + 9 * s); c.lineTo(cx - 9 * s, oy); c.closePath(); c.fill();
    // 签文放在细线和宜忌之间的正中
    c.fillStyle = '#4d0f1a'; c.font = `${44 * s}px ${SANS}`;
    const ls = split(c, L.line, w - 160 * s, 3);
    let y = top + 470 * s - (ls.length - 1) * 33 * s;
    for (const l of ls) { ctext(c, l, cx, y, 44 * s); y += 66 * s; }
    yj(c, cx, top + h - 92 * s, s, L.y, L.j);
  }
  function sign(c, S, o, by, sealTxt, verb) {
    c.textAlign = 'right';
    if (o.name) { c.fillStyle = S.ink; c.font = `60px ${HAND}`; c.fillText(`—— ${o.name}`, PW - 230, by); }
    c.fillStyle = S.sub; c.font = `32px ${SANS}`;
    c.fillText(`${o.date} ${verb}`, PW - 230, o.name ? by + 56 : by);
    seal(c, PW - 150, by - 14, 118, sealTxt, S.seal[0], S.seal[1]);
    c.textAlign = 'center';
  }

  // o: { kind:'wish'|'luck', head, wish, name, luck:{no,n,lv,line,y,j}, style, seed, year, date, photo }
  async function make(o) {
    const isL = o.kind === 'luck', lk = o.luck;
    const fonts = document.fonts ? Promise.all([
      document.fonts.load(`100px ${HAND}`, (o.wish || '') + (o.name || '') + (lk ? lk.n : '') + '如愿好运签'),
      document.fonts.load(`100px ${NUM}`, String(o.year))
    ]).catch(() => {}) : null;
    await Promise.race([fonts, new Promise(r => setTimeout(r, 1500))]);
    const cv = document.createElement('canvas');
    cv.width = PW; cv.height = PH;
    const c = cv.getContext('2d'), S = STYLES[o.style % STYLES.length], R = seeded(o.seed | 0), P = !!o.photo;
    // 有照片时标题收紧、内容下移，把画面中段留给照片
    const L = P ? { head: 124, year: 352, ys: 220, wish: 900, by: [1380, 1460], card: 816, cs: 0.8 }
                : { head: 160, year: 440, ys: 260, wish: 790, by: [1240, 1350], card: 560, cs: 1 };
    if (P) bgPhoto(c, S, o.photo); else bgPlain(c, S, R);
    c.textAlign = 'center'; c.textBaseline = 'alphabetic';

    c.save();
    if (P) { c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; }
    c.fillStyle = P ? 'rgba(255,242,224,.92)' : S.sub; c.font = `40px ${SANS}`;
    c.fillText(o.head, PW / 2, L.head);
    c.restore();
    c.save();
    if (P) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30; c.shadowOffsetY = 4; }
    else { c.shadowColor = 'rgba(255,170,70,.6)'; c.shadowBlur = 40; }
    c.fillStyle = S.gold; c.font = `${L.ys}px ${NUM}`;
    c.fillText(String(o.year), PW / 2, L.year);
    c.restore();

    let by;
    if (isL) {
      card(c, PW / 2, L.card, L.cs, lk);
      by = L.card + CH * L.cs + 100;
    } else {
      if (!P) lantern(c, PW / 2, 605, 1);
      by = Math.min(Math.max(wishBody(c, S, o, L) + 70, L.by[0]), L.by[1]);
    }
    sign(c, S, o, by, isL ? '好运' : '如愿', isL ? '抽签' : '许下');

    if (S.night && !P && window.FX && FX.city) FX.city(c, PW, PH, 780, 2.4, 0.16);
    c.textAlign = 'center'; c.fillStyle = S.night || P ? 'rgba(255,242,224,.6)' : S.sub; c.font = `28px ${SANS}`;
    c.fillText('送你一场跨年烟花', PW / 2, S.night || P ? PH - 44 : PH - 96);

    return new Promise(res => cv.toBlob(b => res(b), 'image/png'));
  }

  // 读本机照片：按海报比例裁好（竖图略偏上裁，人像的脸多在上半部），照片不离开这台设备
  async function photo(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      const w = img.naturalWidth, h = img.naturalHeight;
      if (!w || !h) throw new Error('empty');
      const k = Math.max(PW / w, PH / h), sw = PW / k, sh = PH / k;
      const cv = document.createElement('canvas');
      cv.width = PW; cv.height = PH;
      const c = cv.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(img, (w - sw) / 2, (h - sh) * 0.4, sw, sh, 0, 0, PW, PH);
      return cv;
    } finally { URL.revokeObjectURL(url); }
  }

  window.Poster = { make, photo, styles: STYLES.length };
}
