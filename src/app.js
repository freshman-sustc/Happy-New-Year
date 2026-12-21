/* 流程与互动：信封 → 开场字幕 → 实时倒计时（放烟花 / 许愿 / 抽签）→ 零点时刻 → 终章信笺 */
{
  const $ = id => document.getElementById(id);
  const now = () => Date.now();
  const p2 = n => String(n).padStart(2, '0');
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ANTON = '"Anton", Impact, "Arial Black", sans-serif';
  const HAND = '"Ma Shan Zheng", STKaiti, KaiTi, serif';

  // 字体异步加载：加载不到（比如网络受限）也会用系统字体正常显示
  const fl = document.createElement('link');
  fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Ma+Shan+Zheng&display=swap';
  fl.onload = () => { if (document.fonts) { document.fonts.load('40px Anton', '2027').catch(() => {}); document.fonts.load('40px "Ma Shan Zheng"', '福').catch(() => {}); } };
  document.head.append(fl);
  const fontReady = (f, txt) => Promise.race([document.fonts ? document.fonts.load(f, txt).catch(() => {}) : null, new Promise(r => setTimeout(r, 900))]);

  // 上海时间（Asia/Shanghai，UTC+8）：按上海日历判断新年展示期，再转回绝对时间戳。
  const shanghaiOffset = 8 * 60 * 60 * 1000;
  const shanghaiDate = new Date(now() + shanghaiOffset);
  let arrived = shanghaiDate.getUTCMonth() === 0 && shanghaiDate.getUTCDate() <= 7;
  const Y = shanghaiDate.getUTCFullYear() + (arrived ? 0 : 1);
  const newYear = year => Date.UTC(year, 0, 1) - shanghaiOffset;
  const target = newYear(Y), yStart = newYear(Y - 1), yEnd = newYear(Y + 1);
  document.querySelectorAll('.yr').forEach(e => { e.textContent = Y; });
  document.querySelectorAll('.py').forEach(e => { e.textContent = Y - 1; });

  const st = { opened: false, count: 0, egg: false, played: false };
  let stage = 'cover';
  const T = [];
  const later = (f, ms) => { T.push(setTimeout(f, ms)); };
  const clearLater = () => { T.forEach(clearTimeout); T.length = 0; };
  const show = id => $(id).classList.add('on');
  const hide = id => $(id).classList.remove('on');

  let tt = 0;
  function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 2600); }

  /* ---------- 倒计时 ---------- */
  const el = { dd: $('dd'), hh: $('hh'), mm: $('mm'), ss: $('ss') }, prev = {}, bar = $('bar'), pct = $('pct');
  function setU(k, v) {
    if (prev[k] === v) return;
    prev[k] = v;
    const e = el[k];
    e.textContent = v; e.classList.remove('tk'); void e.offsetWidth; e.classList.add('tk');
  }
  function setArrived() {
    arrived = true;
    $('kick').textContent = `${Y} 年已经到来`;
    $('cd').innerHTML = '<p class="hny">新年快乐</p>';
    document.querySelector('.prog .py').textContent = Y;
    $('goTxt').textContent = '重温跨年';
  }
  function loopCD() {
    const t = now();
    if (!arrived) {
      const r = target - t;
      if (r <= 0) setArrived();
      else {
        const s = Math.floor(r / 1000);
        setU('dd', String(Math.floor(s / 86400)));
        setU('hh', p2(Math.floor(s / 3600) % 24));
        setU('mm', p2(Math.floor(s / 60) % 60));
        setU('ss', p2(s % 60));
        if ((stage === 'main' || stage === 'end') && r <= 10000 && !st.played) midnight(target, true);
      }
    }
    const a = arrived ? target : yStart, b = arrived ? yEnd : target, f = Math.max(0, Math.min(1, (t - a) / (b - a)));
    bar.style.width = (f * 100).toFixed(3) + '%';
    pct.textContent = (f * 100).toFixed(7) + '%';
    requestAnimationFrame(loopCD);
  }

  /* ---------- 信封与开场 ---------- */
  function openEnv() {
    if (stage !== 'cover') return;
    stage = 'opening';
    Snd.ensure(); Snd.startMusic(); paintSnd();
    $('env').classList.add('open'); $('open').disabled = true;
    later(intro, 1800);
  }
  $('open').addEventListener('click', openEnv);
  $('env').addEventListener('click', openEnv);
  $('env').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnv(); } });

  function cap(txt) {
    const c = $('cap');
    c.classList.remove('in');
    later(() => { c.textContent = txt; c.classList.add('in'); }, 320);
  }
  function intro() {
    stage = 'intro';
    $('cover').classList.add('gone'); hide('cover'); show('intro');
    const days = Math.ceil((target - now()) / 864e5), { W, H } = FX.size();
    const lines = arrived
      ? [`${Y} 已经来啦`, '想把这场烟花，补送给你', '点亮夜空，把好运放上天']
      : [days <= 1 ? `今天是 ${Y - 1} 的最后一天` : `${Y - 1} 只剩最后 ${days} 天了`, '这一年，辛苦啦', '所以想提前送你一场烟花', '点亮夜空，等新年一起来'];
    lines.forEach((l, i) => later(() => {
      cap(l);
      if (i === 1) FX.launch(W * 0.5, H * 0.3, { s: 1.1, type: 'peony', cols: ['gold', 'white'] });
      if (i === 2) { FX.launch(W * 0.25, H * 0.28, { s: 0.9, type: 'ring' }); later(() => FX.launch(W * 0.75, H * 0.24, { s: 0.9, type: 'chrys' }), 400); }
      if (i === 3) FX.launch(W * 0.5, H * 0.22, { s: 1.2, type: 'willow' });
    }, i * 2400));
    later(toMain, lines.length * 2400 + 600);
  }
  function toMain() {
    clearLater();
    ['cover', 'intro', 'mid', 'end'].forEach(hide);
    playing = false; playNext();
    show('main'); stage = 'main'; st.opened = true; FX.auto(1);
  }
  $('intro').addEventListener('pointerdown', () => { if (stage === 'intro') toMain(); });

  /* ---------- 点夜空放烟花，长按蓄力 ---------- */
  const ring = $('charge');
  let press = null;
  $('sky').addEventListener('pointerdown', e => {
    if (stage !== 'main' && stage !== 'end') return;
    Snd.ensure(); Snd.startMusic();
    press = { x: e.clientX, y: e.clientY, t: performance.now() };
    ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px';
    requestAnimationFrame(charge);
  });
  function charge() {
    if (!press) return;
    const p = Math.min(1, (performance.now() - press.t) / 1200);
    if (p > 0.18) { ring.style.opacity = 1; ring.style.transform = `translate(-50%,-50%) scale(${0.3 + 0.7 * p})`; }
    requestAnimationFrame(charge);
  }
  addEventListener('pointerup', () => {
    if (!press) return;
    const p = Math.min(1, (performance.now() - press.t) / 1200), { x, y } = press;
    press = null; ring.style.opacity = 0;
    fire(x, y, p);
  });
  addEventListener('pointercancel', () => { press = null; ring.style.opacity = 0; });
  $('sky').addEventListener('contextmenu', e => e.preventDefault());

  function fire(x, y, p) {
    const ty = Math.min(y, innerHeight * 0.62);
    if (p > 0.25) {
      FX.launch(x, ty, { s: 1 + p * 0.9, T: 1, type: p >= 1 ? 'chrys' : undefined });
      if (p >= 1) setTimeout(() => FX.launch(x, Math.max(40, ty - 40), { s: 1.3, type: 'willow', whistle: false }), 420);
    } else FX.launch(x, ty);
    st.count++;
    if (!playing) $('hint').style.opacity = 0;
    updCount();
    const prize = prizes.find(([n]) => n === st.count);
    if (prize) { pending.push(prize); playNext(); }
  }
  const prizes = [
    [5, 'star', '金星点灯'], [10, 'butterfly', '蝶舞流光'],
    [15, 'plum', '梅开五福'], [20, 'fu', '福到万家'], [30, 'galaxy', '星河入梦']
  ];
  const pending = [];
  let playing = false;
  function updCount() {
    const next = prizes.find(([n]) => n > st.count);
    $('count').textContent = next
      ? `已放 ${st.count} 朵 · 再放 ${next[0] - st.count} 朵解锁彩蛋`
      : `已放 ${st.count} 朵 · 五个彩蛋全收集`;
  }
  function playNext() {
    if (playing || !pending.length) return;
    playing = true;
    const [n, kind, name] = pending.shift();
    $('hint').textContent = `第 ${n} 朵 · ${name}`;
    $('hint').style.opacity = 1;
    Snd.chime();
    if (kind === 'fu') {
      st.egg = true;
      const { W, H } = FX.size();
      FX.text('福', { font: HAND, y: .46, size: Math.min(W * .55, H * .34, 300), cols: ['gold', 'red'], hold: 3800 });
    } else FX.pattern(kind);
    later(() => { $('hint').style.opacity = 0; playing = false; playNext(); }, kind === 'fu' ? 4050 : 3450);
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAll();
    if ((e.key === ' ' || e.key === 'Enter') && stage === 'main' && document.activeElement === document.body) {
      e.preventDefault();
      fire(rnd(innerWidth * 0.15, innerWidth * 0.85), rnd(innerHeight * 0.15, innerHeight * 0.45), 0);
    }
  });

  /* ---------- 零点时刻（真实跨年或“提前跨年”彩排） ---------- */
  let mid = null;
  function midnight(zeroAt, real) {
    if (real) st.played = true;
    clearLater();
    if (playing) $('hint').style.opacity = 0;
    playing = false; closeAll();
    hide('main'); hide('end'); show('mid');
    stage = 'mid'; FX.auto(0);
    mid = { zeroAt, last: -1, done: false };
    $('midCap').textContent = '数到 0 的瞬间，点一下屏幕';
    requestAnimationFrame(loopMid);
  }
  function loopMid() {
    if (!mid || mid.done) return;
    const r = mid.zeroAt - now(), n = r > 0 ? Math.min(10, Math.ceil(r / 1000)) : 0;
    if (n !== mid.last) {
      mid.last = n;
      Snd.voice(n);
      const N = $('num'), R = $('ring');
      N.className = ''; void N.offsetWidth;
      if (n > 0) {
        N.textContent = n; N.className = 'pop'; Snd.tick(n <= 3);
        if (n === 3) $('midCap').textContent = '准备……';
      } else {
        N.textContent = '就是现在'; N.className = 'now pop'; Snd.chime();
        $('midCap').textContent = '快，点一下！';
      }
      R.classList.remove('go'); void R.offsetWidth; R.classList.add('go');
    }
    if (r < -3000) { finale(null); return; }
    requestAnimationFrame(loopMid);
  }
  $('mid').addEventListener('pointerdown', () => {
    if (!mid || mid.done) return;
    const d = now() - mid.zeroAt;
    if (d < -1000) { $('midCap').textContent = '还没到，再等等……'; return; }
    finale(d);
  });
  function rate(d) {
    if (d === null) return '新年自己来啦，也是好兆头';
    const s = (Math.abs(d) / 1000).toFixed(2);
    if (d < -120) return `抢跑 ${s} 秒，比新年还着急`;
    if (d <= 150) return `跨年反应 ${s} 秒 · 完美踩点`;
    if (d <= 450) return `跨年反应 ${s} 秒 · 稳稳接住了新年`;
    if (d <= 1200) return `跨年反应 ${s} 秒 · 新年刚好到站`;
    return `跨年反应 ${s} 秒 · 慢慢来，好运不赶路`;
  }
  function finale(d) {
    // 最后一秒允许抢跑，仍在原定零点送出祝福。
    if (mid.last !== 0) setTimeout(() => Snd.voice(0), Math.max(0, mid.zeroAt - now()));
    mid.done = true; mid = null;
    hide('mid'); stage = 'end';
    const E = $('end');
    E.classList.remove('t1', 't2'); show('end');
    $('react').textContent = rate(d);
    FX.finale();
    if (!arrived && now() >= target) setArrived();
    const { W, H } = FX.size();
    later(async () => {
      await fontReady('80px Anton', String(Y));
      FX.text(String(Y), { font: ANTON, y: 0.27, size: Math.min(W * 0.8 / 1.9, H * 0.22, 250), cols: ['gold', 'white'], hold: 3400 });
    }, 450);
    later(() => E.classList.add('t1'), 1500);
    later(() => { E.classList.add('t2'); FX.auto(1.6); }, 5600);
  }
  $('bGo').addEventListener('click', () => { Snd.ensure(); midnight(now() + 10000, false); });
  $('bAgain').addEventListener('click', () => midnight(now() + 10000, false));
  $('bBack').addEventListener('click', toMain);

  /* ---------- 许愿孔明灯 ---------- */
  /* 身份：学生党、研究生、打工人、父母长辈……许愿灵感和新年签都按它来，许愿和抽签两处共用 */
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  let who = 0;
  try { who = Math.min(WHO.length - 1, Math.max(0, parseInt(localStorage.getItem('ny-who'), 10) || 0)); } catch (e) {}
  const whoHTML = WHO.map((g, i) => `<button type="button" class="wc" data-i="${i}" aria-pressed="false">${esc(g.n)}</button>`).join('');
  $('whoW').innerHTML = whoHTML; $('whoL').innerHTML = whoHTML;
  function paintWho() {
    document.querySelectorAll('.wc').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === who)));
    $('lCov').textContent = WHO[who].luck;
    $('wish').placeholder = `比如：${WHO[who].tips[0]}`;
  }
  function setWho(i) {
    if (i === who || !WHO[i]) return;
    who = i;
    try { localStorage.setItem('ny-who', String(i)); } catch (e) {}
    paintWho(); renderTips();
    if ($('flip').classList.contains('show') && !busy) resetFlip();
  }
  for (const id of ['whoW', 'whoL']) $(id).addEventListener('click', e => { const b = e.target.closest('.wc'); if (b) setWho(+b.dataset.i); });
  // 每组 12 条灵感，一次显示 6 条，可以换一批
  function renderTips() {
    const all = WHO[who].tips.slice();
    for (let i = all.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [all[i], all[j]] = [all[j], all[i]]; }
    $('chips').innerHTML = all.slice(0, 6).map(t => `<button type="button" class="chip">${esc(t)}</button>`).join('')
      + (all.length > 6 ? '<button type="button" class="chip more" data-more="1">换一批</button>' : '');
  }
  $('chips').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (!b) return;
    if (b.dataset.more) { renderTips(); return; }
    $('wish').value = b.textContent; $('wish').focus();
  });
  paintWho(); renderTips();
  function openSheet(id) { closeAll(); show(id); show('veil'); }
  function closeAll() { hide('wishS'); hide('luck'); hide('musS'); hide('poster'); hide('veil'); }
  $('veil').addEventListener('click', closeAll);
  $('wishX').addEventListener('click', closeAll);
  $('bWish').addEventListener('click', () => {
    openSheet('wishS');
    if (matchMedia('(pointer: fine)').matches) setTimeout(() => $('wish').focus({ preventScroll: true }), 380);
  });
  $('wishF').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('wish').value.trim() || '新的一年，万事顺意';
    $('wish').value = ''; $('wish').blur(); closeAll();
    lantern(v);
    lastWish = v; wishWho = who; lastKind = 'wish'; paintPP();
  });
  function lantern(text) {
    const L = document.createElement('div'), i = document.createElement('i'), b = document.createElement('b');
    L.className = 'lan'; b.textContent = text; L.append(i, b); $('lan').append(L);
    const W = innerWidth, H = innerHeight, x = W * rnd(0.3, 0.7), dx = rnd(-0.15, 0.15) * W;
    const a = L.animate([
      { transform: `translate(${x}px,${H + 40}px) scale(1)`, opacity: 0 },
      { transform: `translate(${x + dx * 0.3}px,${H * 0.66}px) scale(.95)`, opacity: 1, offset: 0.12 },
      { transform: `translate(${x + dx * 0.65}px,${H * 0.32}px) scale(.68)`, opacity: 1, offset: 0.58 },
      { transform: `translate(${x + dx}px,-80px) scale(.32)`, opacity: 0 }
    ], { duration: 16000, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
    a.onfinish = () => L.remove();
    Snd.chime();
    setTimeout(() => toast('愿望放飞啦，新的一年会听见的'), 900);
  }

  /* ---------- 抽新年签 ---------- */
  let lk = -1, lukWho = 0, busy = false;
  function resetFlip() {
    $('flip').classList.remove('show', 'shake');
    $('luckGo').textContent = '摇一摇'; $('luckGo').classList.add('pri');
    $('luckX').textContent = '先不了'; $('luckP').hidden = true;
  }
  $('bLuck').addEventListener('click', () => { resetFlip(); openSheet('luck'); });
  $('luckGo').addEventListener('click', () => {
    if (busy) return;
    busy = true;
    const F = $('flip'), g = who;
    $('luckP').hidden = true;
    const go = () => {
      F.classList.add('shake'); Snd.rattle();
      setTimeout(() => {
        F.classList.remove('shake');
        const list = WHO[g].list;
        let i;
        do i = Math.random() * list.length | 0; while (g === lukWho && i === lk && list.length > 1);
        lk = i; lukWho = g; lastLuck = list[i]; lastKind = 'luck';
        const [n, t, l, y, j] = list[i];
        $('lNo').textContent = `第 ${p2(i + 1)} 签 · ${t}`;
        $('lName').textContent = n; $('lLine').textContent = l; $('lY').textContent = y; $('lJ').textContent = j;
        F.classList.add('show'); Snd.chime();
        $('luckGo').textContent = '再摇一支'; $('luckGo').classList.remove('pri');
        $('luckX').textContent = '收下好运'; $('luckP').hidden = false;
        paintPP();
        busy = false;
      }, 900);
    };
    if (F.classList.contains('show')) { F.classList.remove('show'); setTimeout(go, 700); } else go();
  });
  $('luckP').addEventListener('click', () => openPoster('luck'));
  $('luckX').addEventListener('click', () => {
    const got = $('flip').classList.contains('show');
    closeAll();
    if (got) { const { W, H } = FX.size(); FX.launch(W / 2, H * 0.3, { s: 1.3, type: 'glitter' }); toast('好运已收下，新年见'); }
  });

  /* ---------- 声音开关 ---------- */
  const SB = $('snd');
  function paintSnd() {
    const m = Snd.isMuted();
    SB.classList.toggle('off', m);
    SB.setAttribute('aria-pressed', String(!m));
    SB.setAttribute('aria-label', m ? '打开声音' : '关闭声音');
  }
  SB.addEventListener('click', () => { Snd.ensure(); Snd.setMuted(!Snd.isMuted()); if (!Snd.isMuted()) Snd.startMusic(); paintSnd(); });
  document.addEventListener('visibilitychange', () => Snd.pause(document.hidden));
  paintSnd();

  /* ---------- 背景音乐：自带八音盒 / 本机选一首 / 只留烟花声 ---------- */
  function paintMus() {
    const m = Snd.mode(), n = Snd.fileName();
    document.querySelectorAll('.opt').forEach(o => o.setAttribute('aria-checked', String(o.dataset.m === m)));
    $('fName').textContent = !n ? '从这台设备里选一首歌' : m === 'file' ? `正在放：${n}（点这里换一首）` : `已选：${n}`;
  }
  $('musB').addEventListener('click', () => { Snd.ensure(); paintMus(); openSheet('musS'); });
  $('musX').addEventListener('click', closeAll);
  $('opts').addEventListener('click', e => {
    const o = e.target.closest('.opt');
    if (!o) return;
    Snd.ensure();
    const m = o.dataset.m;
    if (m === 'file' && (Snd.mode() === 'file' || !Snd.fileName())) { $('musFile').click(); return; }
    Snd.setMode(m); paintMus();
    if (m === 'none') toast('背景音乐已关，烟花声还在');
  });
  $('musFile').addEventListener('change', async () => {
    const inp = $('musFile'), f = inp.files && inp.files[0];
    inp.value = '';
    if (!f) return;
    $('fName').textContent = '正在读取……';
    try { await Snd.loadFile(f); toast('已换成你选的音乐'); }
    catch (err) { toast('这个文件放不了，换个 MP3 或 M4A 试试'); }
    paintMus();
  });

  /* ---------- 分享海报：愿望海报 / 新年签海报，可用本机照片当背景 ---------- */
  let lastWish = '', wishWho = 0, lastLuck = null, lastKind = '', pKind = 'wish', pPhoto = null;
  let pBlob = null, pUrl = '', pDataUrl = '', pStyle = 0, pSeed = 7, pTimer = 0, pGen = 0, dl = null;
  const inWeChat = /MicroMessenger/i.test(navigator.userAgent);
  const standalone = window.top === window.self && !window.claude;
  const TIP = inWeChat ? '长按上方图片，选择「保存图片」或「转发给朋友」'
    : matchMedia('(pointer: coarse)').matches ? '长按图片可以保存或转发' : '右键图片可以另存为';
  try { $('pName').value = localStorage.getItem('ny-name') || ''; } catch (e) {}
  const today = () => { const d = new Date(); return `${d.getFullYear()}.${p2(d.getMonth() + 1)}.${p2(d.getDate())}`; };
  function paintPP() {
    const w = !!lastWish, l = !!lastLuck;
    $('pp').hidden = !(w || l);
    $('pp').textContent = w && l ? '做成分享海报' : w ? '把愿望做成海报' : '把新年签做成海报';
  }
  const asDataURL = blob => new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result)); r.onerror = reject;
    r.readAsDataURL(blob);
  });
  async function renderPoster() {
    const id = ++pGen;
    $('pTip').textContent = '正在生成海报……';
    const o = { kind: pKind, name: $('pName').value.trim(), style: pStyle, seed: pSeed, year: Y, date: today(), photo: pPhoto };
    if (pKind === 'luck' && lastLuck) {
      const [n, lv, line, y, j] = lastLuck;
      o.head = WHO[lukWho].luck; o.luck = { no: lk + 1, n, lv, line, y, j };
    } else {
      o.kind = 'wish'; o.head = WHO[wishWho].wish;
      o.wish = $('pWish').value.trim() || lastWish || '新的一年，万事顺意';
      if (lastLuck) o.luck = { n: lastLuck[0], lv: lastLuck[1], line: lastLuck[2] };
    }
    let blob = null, dataUrl = '';
    try {
      blob = await Poster.make(o);
      // 微信原生长按菜单对 blob: 图片支持不稳定；data: 图片更容易识别为可保存、可转发图片。
      if (blob && inWeChat) dataUrl = await asDataURL(blob);
    } catch (e) {}
    if (id !== pGen) return;
    if (!blob || (inWeChat && !dataUrl)) { $('pTip').textContent = '海报没生成出来，点「换个样式」再试试'; return; }
    pBlob = blob;
    if (pUrl) URL.revokeObjectURL(pUrl);
    pUrl = inWeChat ? '' : URL.createObjectURL(blob);
    pDataUrl = inWeChat ? dataUrl : '';
    $('pImg').src = inWeChat ? pDataUrl : pUrl;
    $('pTip').textContent = TIP;
  }
  function paintKind() {
    $('pKind').hidden = !(lastWish && lastLuck);
    document.querySelectorAll('#pKind button').forEach(b => b.setAttribute('aria-checked', String(b.dataset.k === pKind)));
    $('pWishL').hidden = pKind !== 'wish';
    $('pf').classList.toggle('one', pKind !== 'wish');
    $('pImg').alt = pKind === 'wish' ? '愿望海报' : '新年签海报';
  }
  function paintPhoto() { $('pPhoto').textContent = pPhoto ? '换张照片' : '用照片当背景'; $('pNoPhoto').hidden = !pPhoto; }
  function openPoster(kind) {
    closeAll();
    pKind = kind || lastKind || (lastWish ? 'wish' : 'luck');
    $('pWish').value = lastWish;
    paintKind(); paintPhoto();
    show('poster');
    renderPoster();
  }
  $('pp').addEventListener('click', () => openPoster());
  $('pX').addEventListener('click', () => hide('poster'));
  $('pKind').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || b.dataset.k === pKind) return;
    pKind = b.dataset.k; paintKind(); renderPoster();
  });
  // 照片只在这台设备上读取、合成，不上传
  $('pPhoto').addEventListener('click', () => $('phFile').click());
  $('phFile').addEventListener('change', async () => {
    const inp = $('phFile'), f = inp.files && inp.files[0];
    inp.value = '';
    if (!f) return;
    $('pTip').textContent = '正在读取照片……';
    try { pPhoto = await Poster.photo(f); }
    catch (e) { $('pTip').textContent = TIP; toast('这张照片读不了，换一张 JPG 或 PNG 试试'); return; }
    paintPhoto(); renderPoster();
    toast('照片只在这台设备上合成，不会上传');
  });
  $('pNoPhoto').addEventListener('click', () => { pPhoto = null; paintPhoto(); renderPoster(); });
  $('pStyle').addEventListener('click', () => { pStyle++; pSeed++; renderPoster(); });
  for (const id of ['pWish', 'pName']) $(id).addEventListener('input', () => { clearTimeout(pTimer); pTimer = setTimeout(renderPoster, 350); });
  $('pName').addEventListener('change', () => { try { localStorage.setItem('ny-name', $('pName').value.trim()); } catch (e) {} });
  // 复制图片：微信不提供可靠的图片剪贴板能力，直接隐藏；其他浏览器按支持情况显示
  $('pCopy').hidden = inWeChat || !(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write);
  $('pCopy').addEventListener('click', async () => {
    if (!pBlob) return;
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pBlob })]); toast('海报已复制，可以粘贴到聊天里'); }
    catch (e) { toast('这里复制不了，长按或右键图片保存吧'); }
  });
  // 保存图片：微信里 a[download] 经常静默失效，改用 data: 图片长按保存；其他环境保留直接下载
  $('pSave').hidden = !standalone || inWeChat;
  if (window.claude?.use) window.claude.use('downloads').then(d => { dl = d; if (d) $('pSave').hidden = false; }).catch(() => {});
  $('pSave').addEventListener('click', async () => {
    if (!pBlob) return;
    const name = `${pKind === 'luck' ? '新年签海报' : '新年愿望海报'}-${today()}.png`;
    if (dl) {
      try { await dl.save({ filename: name, data: pBlob }); }
      catch (e) {
        if (e && e.code === 'declined') return;
        if (e && e.code === 'rate_limited') { toast('稍等一下再试'); return; }
        $('pSave').hidden = true; toast('这里存不了，长按或右键图片保存吧');
      }
      return;
    }
    const a = document.createElement('a');
    a.href = pUrl; a.download = name; document.body.append(a); a.click(); a.remove();
  });
  // 分享：微信内使用长按图片转发；其他浏览器只有支持系统文件分享时才显示
  try { $('pShare').hidden = inWeChat || !(standalone && navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.png', { type: 'image/png' })] })); } catch (e) {}
  $('pShare').addEventListener('click', async () => {
    if (!pBlob) return;
    const luck = pKind === 'luck';
    try { await navigator.share({ files: [new File([pBlob], luck ? '新年签海报.png' : '新年愿望海报.png', { type: 'image/png' })], title: luck ? '我的新年签' : '我的新年愿望' }); }
    catch (e) { if (e?.name !== 'AbortError') toast('这里不能转发图片，请长按海报转发'); }
  });

  /* ---------- 启动（页面更新时保留进度） ---------- */
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => ({ opened: st.opened, count: st.count, egg: st.egg, draft: $('wish').value, wish: lastWish, ww: wishWho, lk, lw: lukWho, kind: lastKind, who }));
  function boot(d) {
    d = d || {};
    st.count = d.count | 0; st.egg = !!d.egg;
    if (d.draft) $('wish').value = d.draft;
    if (WHO[d.who]) { who = d.who; paintWho(); renderTips(); }
    if (d.wish) { lastWish = d.wish; wishWho = WHO[d.ww] ? d.ww : 0; }
    const lw = WHO[d.lw] ? d.lw : 0;
    if (d.lk >= 0 && WHO[lw].list[d.lk]) { lk = d.lk; lukWho = lw; lastLuck = WHO[lw].list[lk]; }
    if (d.kind === 'wish' || d.kind === 'luck') lastKind = d.kind;
    paintPP();
    updCount();
    if (arrived) { setArrived(); document.querySelector('.paper > span').innerHTML = '新的一年刚刚开始，<br>补你一场烟花。'; }
    if (d.opened) toMain();
    requestAnimationFrame(loopCD);
  }
  hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
