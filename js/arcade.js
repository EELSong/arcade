/* EELECTRIC AVENUE ARCADE - hall, cabinets, CRT launch, touch pad. Pure static JS, no dependencies. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const games = window.ARCADE_GAMES;
  const AT = window.ARCADE_ATTRACT;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const floor = $('#floor'), stage = $('#stage'), crt = $('#crt'), tube = $('#tube');
  let frame = null;   // a fresh <iframe> per launch (re-using one pollutes the browser's Back history)
  const store = { get: (k, d) => { try { const v = localStorage.getItem('arcade.' + k); return v === null ? d : v; } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem('arcade.' + k, v); } catch (e) {} } };

  /* ---------- sound (tiny synthesized effects, only after a user gesture) ---------- */
  let actx = null, soundOn = store.get('sound', '1') === '1';
  function ac() { if (!soundOn) return null; try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); return actx; } catch (e) { return null; } }
  function tone(f0, f1, dur, type, vol, delay) {
    const a = ac(); if (!a) return; const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol || .05, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
  }
  const sfx = {
    tick() { tone(660, 520, .05, 'square', .025); },
    coin() { tone(988, 988, .08, 'square', .06); tone(1319, 1319, .35, 'square', .06, .08); },
    power() { tone(70, 220, .5, 'sawtooth', .08); tone(1800, 300, .25, 'sine', .03, .15); },
    off() { tone(400, 40, .3, 'sawtooth', .06); }
  };

  /* ---------- build the hall ---------- */
  const PANELS = {
    asteroids: '<i class="btn" style="--b:#35f0ff;left:20%"></i><i class="btn" style="--b:#35f0ff;left:32%"></i><i class="btn" style="--b:#ffe14a;left:56%"></i><i class="btn" style="--b:#ff3a4a;left:68%"></i><i class="btn" style="--b:#5cff7a;left:80%"></i>',
    twin: '<i class="joy" style="left:22%;--ball:#35a0ff"></i><i class="btn" style="--b:#ff3a4a;left:42%"></i><i class="btn" style="--b:#ffe14a;left:58%"></i><i class="joy" style="left:78%;--ball:#ff3a4a"></i>',
    joy: '<i class="joy" style="left:28%"></i><i class="btn" style="--b:#ffe14a;left:62%"></i><i class="btn" style="--b:#35f0ff;left:76%"></i>',
    joy1: '<i class="joy" style="left:30%;--ball:#ffe14a"></i><i class="btn" style="--b:#ff3a4a;left:68%;width:5.5cqw;height:5.5cqw"></i>',
    rifle: '<i class="knob" style="left:50%"></i><i class="btn" style="--b:#ff3a4a;left:24%"></i><i class="btn" style="--b:#ffe14a;left:76%"></i>',
    spinner: '<i class="knob" style="left:32%"></i><i class="btn" style="--b:#ff4fd8;left:62%"></i><i class="btn" style="--b:#6dff8a;left:76%"></i>'
  };
  function marqueeSVG(g) {
    const n = g.name.length, tl = Math.min(90, n * 9.6), fs = Math.min(14, tl / n / .74);
    const tg = g.tag, ttl = Math.min(84, tg.length * 2.55);
    return '<svg viewBox="0 0 100 25" preserveAspectRatio="none" aria-hidden="true">' +
      '<text class="mtxt" x="50" y="14.5" text-anchor="middle" font-size="' + fs.toFixed(2) + '" textLength="' + tl.toFixed(1) + '" lengthAdjust="spacingAndGlyphs">' + g.name + '</text>' +
      '<text class="mtag" x="50" y="22" text-anchor="middle" font-size="3.1" textLength="' + ttl.toFixed(1) + '" lengthAdjust="spacingAndGlyphs">' + tg + '</text></svg>';
  }
  const cabs = games.map((g, i) => {
    const slot = document.createElement('div'); slot.className = 'slot';
    slot.innerHTML =
      '<button class="cab" style="--c:' + g.color + ';--c2:' + g.color2 + '" data-i="' + i + '" aria-label="Play ' + g.name + ' (' + g.players.toLowerCase() + ')">' +
      '<span class="cone"></span><span class="pool"></span><span class="shadow"></span><span class="num">' + ((i + 1) % 10) + '</span>' +
      '<div class="marquee">' + marqueeSVG(g) + '</div>' +
      '<div class="body art-' + g.art + '">' +
        '<div class="bezel"><div class="screen"><canvas width="' + AT.W + '" height="' + AT.H + '"></canvas></div><span class="shield"></span></div>' +
        '<div class="panel"><div class="top">' + (PANELS[g.panel] || PANELS.joy) + '</div></div>' +
        '<div class="base"><div class="coin"><span class="slotb"></span><span class="slotb"></span></div><div class="plate"><em>' + g.players + '</em></div><span class="kick"></span></div>' +
      '</div></button>';
    floor.appendChild(slot);
    const el = slot.firstChild; return { g, el, ctx: el.querySelector('canvas').getContext('2d'), state: {}, marquee: el.querySelector('.marquee') };
  });

  /* ---------- attract-mode animation loop ---------- */
  let last = 0, t0 = performance.now();
  function frameLoop(now) {
    requestAnimationFrame(frameLoop);
    if (document.body.classList.contains('playing') || document.hidden) return;
    if (now - last < 1000 / 24) return; last = now;
    const t = (now - t0) / 1000;
    for (const c of cabs) { const f = AT.draw[c.g.id]; if (f) { c.ctx.imageSmoothingEnabled = false; c.ctx.save(); try { f(c.ctx, t, c.state); } catch (e) {} c.ctx.restore(); } }
  }
  if (reduced) { for (const c of cabs) AT.draw[c.g.id] && AT.draw[c.g.id](c.ctx, 1.7, c.state); } else requestAnimationFrame(frameLoop);
  // random marquee flicker
  setInterval(() => { if (reduced || document.body.classList.contains('playing')) return; const m = cabs[Math.floor(Math.random() * cabs.length)].marquee; m.classList.remove('flick'); void m.offsetWidth; m.classList.add('flick'); }, 3200);

  /* ---------- selection (hover / focus / keyboard) ---------- */
  let sel = -1;
  function select(i, opts) {
    if (i === sel) return; sel = i;
    cabs.forEach((c, k) => c.el.classList.toggle('is-sel', k === i));
    floor.classList.toggle('has-sel', i >= 0);
    if (i >= 0 && opts && opts.sound) sfx.tick();
  }
  floor.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const b = e.target.closest('.cab'); if (b) select(+b.dataset.i); });
  floor.addEventListener('pointerleave', () => { if (document.activeElement && document.activeElement.classList.contains('cab')) return; select(-1); });
  floor.addEventListener('focusin', e => { const b = e.target.closest('.cab'); if (b) select(+b.dataset.i); });
  floor.addEventListener('focusout', e => { if (!floor.contains(e.relatedTarget)) select(-1); });
  floor.addEventListener('click', e => { const b = e.target.closest('.cab'); if (b) launch(+b.dataset.i); });

  function columns() { const top = cabs[0].el.getBoundingClientRect().top + scrollY; let n = 0; for (const c of cabs) { if (Math.abs(c.el.getBoundingClientRect().top + scrollY - top) < 40) n++; } return Math.max(1, n); }
  function rowsOf() {
    const rects = cabs.map(c => c.el.getBoundingClientRect()), rows = [];
    cabs.forEach((_, i) => {
      const t = rects[i].top; let r = rows.find(r => Math.abs(r.top - t) < 40);
      if (!r) { r = { top: t, idxs: [] }; rows.push(r); }
      r.idxs.push(i);
    });
    rows.sort((a, b) => a.top - b.top); return { rows, rects };
  }
  function nearestInRow(from, dir) {
    const { rows, rects } = rowsOf();
    const ri = rows.findIndex(r => r.idxs.includes(from));
    if (ri < 0) return from;
    const next = rows[(ri + dir + rows.length) % rows.length];
    const x = rects[from].left + rects[from].width / 2;
    let best = next.idxs[0], bd = Infinity;
    for (const i of next.idxs) {
      const d = Math.abs(rects[i].left + rects[i].width / 2 - x);
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  function focusCab(i) { i = (i + cabs.length) % cabs.length; cabs[i].el.focus({ preventScroll: true }); cabs[i].el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }); select(i, { sound: true }); }
  document.addEventListener('keydown', e => {
    if (current >= 0 || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key, cur = sel >= 0 ? sel : (document.activeElement && document.activeElement.dataset && document.activeElement.dataset.i != null ? +document.activeElement.dataset.i : -1);
    if (k === 'ArrowRight') { e.preventDefault(); focusCab(cur < 0 ? 0 : cur + 1); }
    else if (k === 'ArrowLeft') { e.preventDefault(); focusCab(cur < 0 ? cabs.length - 1 : cur - 1); }
    else if (k === 'ArrowDown') { e.preventDefault(); focusCab(cur < 0 ? 0 : nearestInRow(cur, 1)); }
    else if (k === 'ArrowUp') { e.preventDefault(); focusCab(cur < 0 ? 0 : nearestInRow(cur, -1)); }
    else if (k === 'Home') { e.preventDefault(); focusCab(0); } else if (k === 'End') { e.preventDefault(); focusCab(cabs.length - 1); }
    else if (/^[0-9]$/.test(k)) { const i = k === '0' ? 9 : +k - 1; if (i < cabs.length) { e.preventDefault(); focusCab(i); } }
    else if ((k === 'Enter' || k === ' ') && cur >= 0 && document.activeElement !== cabs[cur].el) { e.preventDefault(); launch(cur); }
  });

  /* ---------- launching a game with the CRT power-on ---------- */
  let current = -1, pushed = false, hudTimer = 0, openToken = 0;
  const hud = $('#hud'), toastEl = $('#toast');
  function toast(html, ms) { toastEl.innerHTML = html; toastEl.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => toastEl.classList.remove('show'), ms || 5200); }
  function setRect(r) { crt.style.top = r.top + 'px'; crt.style.left = r.left + 'px'; crt.style.width = r.width + 'px'; crt.style.height = r.height + 'px'; crt.style.borderRadius = (r.height * .09) + 'px / ' + (r.height * .09) + 'px'; }

  function launch(i, opts) {
    if (current >= 0) return; opts = opts || {};
    const c = cabs[i]; if (!c) return; current = i; const token = ++openToken;
    select(i); sfx.coin(); setTimeout(sfx.power, 160);
    if (!opts.fromHistory) { history.pushState({ g: c.g.id }, '', '#' + c.g.id); pushed = true; } else pushed = false;
    document.title = c.g.name + ' · EELECTRIC AVENUE ARCADE';
    // ready the CRT at the cabinet's screen
    const from = opts.noZoom || reduced ? { top: innerHeight / 2, left: innerWidth / 2, width: 0, height: 0 } : c.el.querySelector('.screen').getBoundingClientRect();
    crt.classList.remove('full', 'live', 'slow'); tube.className = 'tube'; setRect(from);
    const boot = $('#boot'); boot.style.display = 'block'; boot.style.animation = 'none'; void boot.offsetWidth; boot.style.animation = '';
    stage.className = 'stage on'; requestAnimationFrame(() => requestAnimationFrame(() => { if (token === openToken) stage.classList.add('dim'); })); c.el.classList.add('powering'); document.body.classList.add('playing');
    let loaded = false, zoomed = false;
    const reveal = () => {
      if (token !== openToken || !loaded || !zoomed) return;
      boot.style.display = 'none'; crt.classList.add('live'); tube.className = 'tube turnon'; stage.classList.add('live-hud'); wakeHud(3800);
      focusGame(); showHelp(c.g); ensureTouchCtrl(c.g);
    };
    dropFrame(); frame = document.createElement('iframe'); frame.id = 'frame'; frame.title = c.g.name; frame.setAttribute('allow', 'gamepad; fullscreen; autoplay');
    tube.insertBefore(frame, tube.firstChild);
    frame.addEventListener('load', () => { if (token !== openToken) return; loaded = true; bindFrame(c.g); reveal(); });
    frame.src = c.g.file;
    setTimeout(() => { if (token === openToken && !loaded) crt.classList.add('slow'); }, 900);
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => {
      if (token !== openToken) return; crt.classList.add('full');
      setTimeout(() => { zoomed = true; c.el.classList.remove('powering'); reveal(); }, reduced ? 20 : 600);
    }, reduced ? 0 : 330)));
    buildTouch(c.g);
  }

  function closeGame(opts) {
    if (current < 0) return; opts = opts || {}; const c = cabs[current]; const token = ++openToken; current = -1;
    stage.classList.remove('live-hud'); sfx.off(); releaseAll();
    const done = () => {
      if (token !== openToken) return; stage.className = 'stage'; crt.classList.remove('full', 'live'); tube.className = 'tube';
      dropFrame(); document.body.classList.remove('playing'); document.title = 'EELECTRIC AVENUE ARCADE'; c.el.classList.remove('powering');
      c.el.focus({ preventScroll: true }); select(cabs.indexOf(c));
    };
    if (reduced) return done();
    tube.className = 'tube turnoff'; setTimeout(() => { crt.classList.remove('live'); stage.classList.remove('dim'); done(); }, 430);
  }
  function requestClose() { if (pushed && history.state && history.state.g) history.back(); else { closeGame(); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} } }
  window.addEventListener('popstate', e => {
    let id = e.state && e.state.g;
    if (!id && location.hash.length > 1 && current < 0) { const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(); const m = games.find(g => g.id.toLowerCase() === h); if (m) id = m.id; }   // typed-in #Game links
    if (!id && current >= 0) closeGame();
    else if (id && current < 0) { const i = games.findIndex(g => g.id === id); if (i >= 0) launch(i, { fromHistory: true, noZoom: true }); }
  });
  $('#btnHome').addEventListener('click', requestClose);

  function dropFrame() { if (frame) { frame.remove(); frame = null; } document.body.classList.remove('touchaim'); const aim = $('#aim'); if (aim) aim.hidden = true; }
  function focusGame() { try { frame.focus(); frame.contentWindow.focus(); } catch (e) {} }
  function bindFrame(g) {
    try {
      const w = frame.contentWindow;
      w.addEventListener('keydown', e => { if (e.isTrusted && (e.key === 'Backspace' || e.code === 'Backquote')) { e.preventDefault(); requestClose(); } });
      w.document.addEventListener('contextmenu', e => e.preventDefault());
      w.document.addEventListener('pointerdown', () => wakeHud(0), { passive: true });
    } catch (e) { /* cross-origin would land here; not an issue when served from one host */ }
  }
  function showHelp(g) { toast('<b>' + g.name + '</b> &nbsp;·&nbsp; ' + g.how + (matchMedia('(pointer:fine)').matches ? '<br>BACKSPACE = back to the hall &nbsp;·&nbsp; M = sound &nbsp;·&nbsp; P = pause' : ''), 6500); }
  function wakeHud(ms) { hud.classList.add('awake'); clearTimeout(hudTimer); if (ms) hudTimer = setTimeout(() => hud.classList.remove('awake'), ms); else hudTimer = setTimeout(() => hud.classList.remove('awake'), 2500); }
  $('#hot').addEventListener('pointerenter', () => wakeHud(2500));
  $('#hot').addEventListener('pointerdown', () => wakeHud(4000));
  document.addEventListener('pointermove', e => { if (current >= 0 && e.clientX < 160 && e.clientY < 80) wakeHud(2500); });

  /* ---------- fullscreen ---------- */
  const fsEl = document.documentElement;
  const canFS = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);
  function toggleFS() { const on = document.fullscreenElement || document.webkitFullscreenElement; try { if (on) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl); } catch (e) {} }
  if (!canFS) { $('#btnFull').style.display = 'none'; $('#btnFull2').style.display = 'none'; }
  $('#btnFull').addEventListener('click', toggleFS); $('#btnFull2').addEventListener('click', toggleFS);
  document.addEventListener('fullscreenchange', () => setTimeout(focusGame, 100));

  const btnSound = $('#btnSound'); btnSound.setAttribute('aria-pressed', soundOn);
  btnSound.addEventListener('click', () => { soundOn = !soundOn; store.set('sound', soundOn ? '1' : '0'); btnSound.setAttribute('aria-pressed', soundOn); sfx.coin(); });

  /* ---------- on-screen controls: send real-looking key events into the game ---------- */
  const KEYS = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', Space: ' ', Enter: 'Enter', KeyP: 'p', KeyG: 'g', KeyX: 'x', KeyZ: 'z', KeyW: 'w', KeyA: 'a', KeyS: 's', KeyD: 'd', KeyE: 'e', KeyH: 'h', KeyI: 'i', KeyJ: 'j', KeyK: 'k', KeyL: 'l', KeyQ: 'q', KeyT: 't', ShiftLeft: 'Shift', ShiftRight: 'Shift', Slash: '/', ControlRight: 'Control' };
  const held = new Set();
  function key(type, code) {
    try { const w = frame && frame.contentWindow; if (!w) return; const ev = new w.KeyboardEvent(type, { code, key: KEYS[code] || code, bubbles: true, cancelable: true }); w.dispatchEvent(ev); } catch (e) {}
  }
  function ensureTouchCtrl(g) {
    if (!g.touchCtrl || !document.body.classList.contains('touchctl')) return;
    try {
      const w = frame && frame.contentWindow; if (!w) return;
      const api = g.touchCtrlApi && w[g.touchCtrlApi];
      const cur = api && api.G && api.G.ctrl;
      if (cur && cur !== g.touchCtrl) tap('KeyT');
    } catch (e) {}
  }
  function press(code) { if (held.has(code)) return; held.add(code); key('keydown', code); }
  function release(code) { if (!held.has(code)) return; held.delete(code); key('keyup', code); }
  function releaseAll() { [...held].forEach(release); }
  function tap(code) { press(code); setTimeout(() => release(code), 90); }

  const isTouch = matchMedia('(pointer: coarse)').matches || /[?&]touch=1/.test(location.search);
  let touchOn = store.get('touch', '1') === '1';
  const btnTouch = $('#btnTouch');
  function applyTouch() { document.body.classList.toggle('touchctl', isTouch && touchOn); btnTouch.setAttribute('aria-pressed', touchOn); }
  if (!isTouch) btnTouch.style.display = 'none';
  btnTouch.addEventListener('click', () => { touchOn = !touchOn; store.set('touch', touchOn ? '1' : '0'); applyTouch(); wakeHud(3000); });
  applyTouch();

  const abtns = $('#abtns');
  function bindHold(el, code) {
    const down = e => { e.preventDefault(); el.setPointerCapture && el.setPointerCapture(e.pointerId); el.classList.add('down'); press(code); };
    const up = e => { e.preventDefault(); el.classList.remove('down'); release(code); };
    el.addEventListener('pointerdown', down); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
  }
  const WASD = { ArrowUp: 'KeyW', ArrowDown: 'KeyS', ArrowLeft: 'KeyA', ArrowRight: 'KeyD' };
  function moveMap() {
    const g = current >= 0 ? cabs[current].g : null;
    return (g && g.touchMove === 'wasd') ? WASD : null;
  }
  function buildTouch(g) {
    const dpad = $('#dpad'); if (dpad) dpad.hidden = g.touchPad === false;
    abtns.innerHTML = '';
    document.body.classList.toggle('owntouch', g.touchPad === false);
    document.body.classList.toggle('hidesysctl', !!g.hideSystemControls);
    const aim = g.touchAim ? $('#aim') : null;
    if (aim) { aim.hidden = false; document.body.classList.add('touchaim'); } else { $('#aim').hidden = true; document.body.classList.remove('touchaim'); }
    (g.touch || (g.touchAim ? [] : [['FIRE', 'Space', 'big']])).slice().reverse().forEach(([label, code, size]) => {
      const b = document.createElement('button'); b.className = 'abtn' + (size ? ' ' + size : ''); b.textContent = label; abtns.appendChild(b); bindHold(b, code);
    });
  }
  document.querySelectorAll('.sbtn').forEach(b => bindHold(b, b.dataset.k));

  // d-pad / aim-stick: drag anywhere on the ring; direction is picked from the finger's offset (8-way)
  function bindStick(pad, nub, mapFn) {
    let pid = null, heldCodes = [];
    function toCodes(want) {
      const map = mapFn() || {};
      return Object.keys(want).filter(k => want[k]).map(k => map[k] || k);
    }
    function move(e) {
      const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = e.clientX - cx, dy = e.clientY - cy; const R = r.width / 2, d = Math.hypot(dx, dy);
      if (d > R * .9) { dx *= R * .9 / d; dy *= R * .9 / d; }
      nub.style.transform = 'translate(' + dx * .55 + 'px,' + dy * .55 + 'px)'; const th = R * .24;
      const want = { ArrowLeft: dx < -th, ArrowRight: dx > th, ArrowUp: dy < -th, ArrowDown: dy > th };
      const next = toCodes(want);
      heldCodes.filter(c => !next.includes(c)).forEach(release);
      next.filter(c => !heldCodes.includes(c)).forEach(press);
      heldCodes = next;
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(k => { const el = pad.querySelector('[data-d=' + k + ']'); if (el) el.classList.toggle('on', want[k]); });
    }
    function end() { pid = null; nub.style.transform = ''; heldCodes.forEach(release); heldCodes = []; ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].forEach(k => { const el = pad.querySelector('[data-d=' + k + ']'); if (el) el.classList.remove('on'); }); }
    pad.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; pad.setPointerCapture(e.pointerId); move(e); });
    pad.addEventListener('pointermove', e => { if (e.pointerId === pid) { e.preventDefault(); move(e); } });
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('lostpointercapture', end);
  }
  bindStick($('#dpad'), $('#stick'), moveMap);
  bindStick($('#aim'), $('#aimstick'), () => null);

  // stop the iPad from scrolling/zooming the page under the game
  stage.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

  /* ---------- deep links: /#Joust opens a game directly ---------- */
  window.__arcade = { launch, close: requestClose, games, cabs };
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash) { const i = games.findIndex(g => g.id.toLowerCase() === hash.toLowerCase()); if (i >= 0) { history.replaceState({ g: games[i].id }, '', '#' + games[i].id); setTimeout(() => { launch(i, { fromHistory: true, noZoom: true }); pushed = true; }, 50); } }
})();
