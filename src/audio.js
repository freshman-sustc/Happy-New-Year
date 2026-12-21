/* 声音：Web Audio 合成音乐、烟花音效并播放普通话倒数 */
{
  let ctx = null, out = null, sfx = null, mus = null, noise = null;
  let muted = false, musicOn = false, startT = 0, evI = 0, timer = 0;
  // 背景音乐模式：box 自带八音盒 / file 本机选的歌 / none 只留烟花声
  let mode = 'box', fileBuf = null, fileSrc = null, fname = '';
  try { muted = localStorage.getItem('ny-muted') === '1'; mode = localStorage.getItem('ny-music') === 'none' ? 'none' : 'box'; } catch (e) {}
  // 只留烟花声时，让页面声音和音乐 App 混在一起播放（浏览器支持时）
  const session = () => { try { if (navigator.audioSession) navigator.audioSession.type = mode === 'none' ? 'ambient' : 'auto'; } catch (e) {} };
  session();
  const rnd = (a, b) => a + Math.random() * (b - a);

  // 现场录音连续播放，欢呼起点对齐零点。静音或切到后台后按实际时间续播。
  let speech = null, bed = null, speaker = null;
  function loadVoice() {
    const unpack = bytes => ctx.decodeAudioData(bytes, b => { speech = b; }, () => {});
    const clip = '__COUNTDOWN_MP3__';
    if (clip.startsWith('__')) {
      fetch('countdown.mp3').then(r => r.arrayBuffer()).then(unpack).catch(() => {});
    } else {
      unpack(Uint8Array.from(atob(clip), c => c.charCodeAt(0)).buffer);
    }
  }
  let voiceZero = null;
  function stopVoice() {
    if (speaker) speaker.stop();
    speaker = null;
    if (bed) {
      bed.gain.cancelScheduledValues(ctx.currentTime);
      bed.gain.setTargetAtTime(1, ctx.currentTime, .04);
    }
  }
  function voice(zeroAt) {
    if (!ok() || !speech || document.hidden) return;
    if (speaker && voiceZero === zeroAt) return;
    const offset = Math.max(0, 10 + (Date.now() - zeroAt) / 1000);
    if (offset >= speech.duration) return;
    stopVoice();
    voiceZero = zeroAt;
    const t = ctx.currentTime, gain = bed.gain;
    speaker = ctx.createBufferSource();
    speaker.buffer = speech;
    speaker.connect(out);
    gain.cancelScheduledValues(t);
    gain.setTargetAtTime(.2, t, .025);
    gain.setTargetAtTime(1, t + Math.max(0, 15.15 - offset), .38);
    speaker.start(t, offset);
  }
  function ensure() {
    if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try { ctx = new AC(); } catch (e) { return false; }
    out = ctx.createGain(); out.gain.value = muted ? 0 : 1;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.knee.value = 10; comp.ratio.value = 5;
    comp.attack.value = 0.003; comp.release.value = 0.25;
    out.connect(comp); comp.connect(ctx.destination);
    bed = ctx.createGain(); bed.connect(out);
    loadVoice();
    sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(bed);
    mus = ctx.createGain(); mus.gain.value = 0.55; mus.connect(bed);
    const len = ctx.sampleRate * 2;
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return true;
  }
  const ok = () => ctx && !muted && ctx.state === 'running';
  function env(g, t, peak, a, dcy) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + dcy);
  }
  function panTo(v) {
    if (!ctx.createStereoPanner) return sfx;
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, v));
    p.connect(sfx);
    return p;
  }
  function burstNoise(t, type, freq, peak, dcy, dest, q) {
    const s = ctx.createBufferSource(); s.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
    const g = ctx.createGain(); env(g, t, peak, 0.002, dcy);
    s.connect(f); f.connect(g); g.connect(dest);
    s.start(t, Math.random() * 1.5); s.stop(t + dcy + 0.05);
  }

  // 烟花爆炸：低频闷响 + 滤波噪声
  function boom(s = 1, pv = 0) {
    if (!ok()) return;
    const t = ctx.currentTime + 0.02, dest = panTo(pv * 0.7), k = Math.min(1.3, s);
    const n = ctx.createBufferSource(); n.buffer = noise;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass';
    f.frequency.setValueAtTime(900 + 1400 * k, t);
    f.frequency.exponentialRampToValueAtTime(120, t + 1.2);
    const g = ctx.createGain(); env(g, t, 0.55 * k, 0.008, 1 + 0.5 * k);
    n.connect(f); f.connect(g); g.connect(dest);
    n.start(t, Math.random() * 0.5); n.stop(t + 2);
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(95, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.45);
    const og = ctx.createGain(); env(og, t, 0.5 * k, 0.006, 0.5);
    o.connect(og); og.connect(dest); o.start(t); o.stop(t + 0.7);
  }
  // 升空哨音
  function whistle(T = 1) {
    if (!ok()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(rnd(500, 700), t);
    o.frequency.exponentialRampToValueAtTime(rnd(1500, 2100), t + T * 0.9);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.03, t + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, t + T * 0.95);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + T);
  }
  // 噼里啪啦
  function crackle(n = 10) {
    if (!ok()) return;
    const t0 = ctx.currentTime;
    for (let i = 0; i < n; i++) burstNoise(t0 + Math.random() * 0.7, 'highpass', rnd(2500, 5500), rnd(0.1, 0.24), 0.05, sfx);
  }
  // 签筒摇晃
  function rattle() {
    if (!ok()) return;
    const t0 = ctx.currentTime;
    for (let i = 0; i < 9; i++) burstNoise(t0 + i * 0.085 + Math.random() * 0.02, 'bandpass', rnd(1800, 2700), 0.35, 0.07, sfx, 3);
  }
  // 倒数滴答
  function tick(hi) {
    if (!ok()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = hi ? 1320 : 880;
    env(g, t, 0.22, 0.004, 0.25);
    o.connect(g); g.connect(sfx); o.start(t); o.stop(t + 0.35);
  }
  // 八音盒单音（带泛音）
  function note(m, t, v, dur, dest) {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    for (const [h, a] of [[1, 1], [2, 0.3], [3.01, 0.12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f * h;
      env(g, t, v * a, 0.004, dur / h);
      o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur / h + 0.1);
    }
  }
  function chime() {
    if (!ok()) return;
    const t = ctx.currentTime;
    [77, 81, 84, 89].forEach((m, i) => note(m, t + i * 0.07, 0.16, 2.4, sfx));
  }

  // 背景音乐：《友谊地久天长》（苏格兰传统民歌，公有领域）八音盒版
  const N = { C4: 60, D4: 62, F4: 65, G4: 67, A4: 69, C5: 72, D5: 74, F2: 41, Bb2: 46, C3: 48, D3: 50, F3: 53, G3: 55, A3: 57 };
  const TUNE = 'C4:1 F4:1.5 F4:.5 F4:1 A4:1 G4:1.5 F4:.5 G4:1 A4:1 F4:1.5 F4:.5 A4:1 C5:1 D5:3 D5:1 ' +
    'C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:.5 G4:.5 F4:1.5 D4:.5 D4:1 C4:1 F4:3 D5:1 ' +
    'C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 D5:1 C5:1.5 A4:.5 A4:1 C5:1 D5:3 D5:1 ' +
    'C5:1.5 A4:.5 A4:1 F4:1 G4:1.5 F4:.5 G4:1 A4:.5 G4:.5 F4:1.5 D4:.5 D4:1 C4:1 F4:3';
  const BASS = 'F2 C3 F2 Bb2 F2 C3 D3 F2 F2 C3 F2 Bb2 F2 C3 D3 F2'.split(' ');
  const FIFTH = { F2: 'C3', C3: 'G3', Bb2: 'F3', D3: 'A3' };
  const EV = [];
  let beat = 0;
  for (const tok of TUNE.split(' ')) { const [n, d] = tok.split(':'); EV.push([beat, N[n], 0.15]); beat += +d; }
  BASS.forEach((r, i) => { const b = 1 + i * 4; EV.push([b, N[r], 0.11]); EV.push([b + 2, N[FIFTH[r]], 0.07]); });
  EV.sort((a, b) => a[0] - b[0]);
  const LOOP = 64, SPB = 60 / 76;

  function schedule() {
    if (!ctx || !musicOn || ctx.state !== 'running') return;
    const ahead = ctx.currentTime + 0.6;
    for (;;) {
      const e = EV[evI % EV.length], when = startT + (Math.floor(evI / EV.length) * LOOP + e[0]) * SPB;
      if (when > ahead) break;
      if (when > ctx.currentTime - 0.05) note(e[1], when, e[2], 1.7, mus);
      evI++;
    }
  }
  function startMusic() {
    if (!ensure()) return;
    if (mode === 'file' && fileBuf) {
      if (fileSrc) return;
      fileSrc = ctx.createBufferSource(); fileSrc.buffer = fileBuf; fileSrc.loop = true;
      fileSrc.connect(mus); fileSrc.start(ctx.currentTime + 0.05);
    } else if (mode === 'box' && !musicOn) {
      musicOn = true; evI = 0; startT = ctx.currentTime + 0.4;
      timer = setInterval(schedule, 150); schedule();
    }
  }
  function stopMusic() {
    if (timer) { clearInterval(timer); timer = 0; }
    musicOn = false;
    if (fileSrc) { try { fileSrc.stop(); } catch (e) {} fileSrc.disconnect(); fileSrc = null; }
  }
  function setMode(m) {
    stopMusic(); mode = m; session();
    try { localStorage.setItem('ny-music', m === 'none' ? 'none' : 'box'); } catch (e) {}
    if (ctx) startMusic();
  }
  // 读取看的人自己设备上的音频文件，只在本机解码播放，不上传
  async function loadFile(f) {
    if (!ensure()) throw new Error('no audio');
    const buf = await f.arrayBuffer();
    fileBuf = await new Promise((res, rej) => ctx.decodeAudioData(buf, res, rej));
    fname = f.name;
    setMode('file');
  }
  function setMuted(m) {
    if (m) stopVoice();
    muted = m;
    try { localStorage.setItem('ny-muted', m ? '1' : '0'); } catch (e) {}
    if (out) out.gain.setTargetAtTime(m ? 0 : 1, ctx.currentTime, 0.05);
  }
  function pause(hidden) {
    if (!ctx) return;
    if (hidden) stopVoice();
    if (hidden) ctx.suspend().catch(() => {}); else ctx.resume().catch(() => {});
  }
  window.Snd = { ensure, voice, boom, whistle, crackle, rattle, tick, chime, startMusic, setMuted, pause, setMode, loadFile, isMuted: () => muted, mode: () => mode, fileName: () => fname };
}
