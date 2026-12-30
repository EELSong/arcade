/* Attract-mode animations drawn live on each cabinet's little CRT (160x120, pixelated). */
(function () {
  const W = 160, H = 120, TAU = Math.PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function px(c, col, x, y, w, h) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); }
  function glow(c, col, b) { c.shadowColor = col; c.shadowBlur = b; }
  function noGlow(c) { c.shadowBlur = 0; }
  function poly(c, pts, close = true) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (close) c.closePath(); }
  function label(c, t, txt, col) {                  // blinking caption near the bottom
    if (Math.floor(t * 1.6) % 2) return;
    c.font = 'bold 8px "Courier New", monospace'; c.textAlign = 'center'; c.fillStyle = '#000'; c.fillText(txt, W / 2 + 1, H - 5);
    c.fillStyle = col || '#fff'; c.fillText(txt, W / 2, H - 6);
  }

  const A = {};

  /* ---------- ASTEROIDS ---------- */
  A.Asteroids = (c, t, s) => {
    if (!s.rocks) {
      s.rocks = Array.from({ length: 6 }, () => {
        const n = 9, r = rnd(9, 18), pts = Array.from({ length: n }, (_, i) => { const a = i / n * TAU, rr = r * rnd(.7, 1.15); return [Math.cos(a) * rr, Math.sin(a) * rr]; });
        return { x: rnd(0, W), y: rnd(0, H), vx: rnd(-.25, .25) || .1, vy: rnd(-.25, .25) || .1, rot: 0, vr: rnd(-.01, .01), pts };
      });
      s.shots = []; s.last = 0;
    }
    c.fillStyle = '#02030a'; c.fillRect(0, 0, W, H);
    glow(c, '#9ff', 4); c.strokeStyle = '#e8ffff'; c.lineWidth = 1;
    for (const r of s.rocks) {
      r.x = (r.x + r.vx + W) % W; r.y = (r.y + r.vy + H) % H; r.rot += r.vr;
      c.save(); c.translate(r.x, r.y); c.rotate(r.rot); poly(c, r.pts); c.stroke(); c.restore();
    }
    const ang = -Math.PI / 2 + Math.sin(t * .8) * 1.4, sx = W / 2, sy = H / 2 + 6;
    if (t - s.last > .55) { s.last = t; s.shots.push({ x: sx, y: sy, a: ang, l: 0 }); }
    s.shots = s.shots.filter(b => b.l < 60);
    for (const b of s.shots) { b.l++; b.x += Math.cos(b.a) * 2.2; b.y += Math.sin(b.a) * 2.2; c.fillStyle = '#fff'; c.fillRect(b.x, b.y, 2, 2); }
    c.save(); c.translate(sx, sy); c.rotate(ang + Math.PI / 2); poly(c, [[0, -7], [5, 6], [0, 3], [-5, 6]]); c.stroke();
    if (Math.sin(t * 20) > 0) { poly(c, [[-2, 4], [0, 9], [2, 4]], false); c.stroke(); } c.restore();
    noGlow(c); c.font = 'bold 8px "Courier New", monospace'; c.fillStyle = '#e8ffff'; c.textAlign = 'left'; c.fillText('00', 6, 12);
    label(c, t, 'PUSH START', '#e8ffff');
  };

  /* ---------- BIPLANES ---------- */
  function biplane(c, x, y, ang, body, wing, flip) {
    c.save(); c.translate(x, y); c.rotate(ang); if (flip) c.scale(-1, 1);
    px(c, wing, -9, -5, 15, 2); px(c, wing, -9, 2, 15, 2); px(c, '#222', -6, -3, 1, 5); px(c, '#222', 2, -3, 1, 5);
    px(c, body, -10, -1, 18, 3); px(c, body, -12, -3, 3, 3); px(c, '#ddd', 8, -2, 1, 5);
    c.restore();
  }
  A.Biplanes = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3b2a73'); g.addColorStop(.55, '#d9708f'); g.addColorStop(1, '#ffb47a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#5b3d86'; poly(c, [[0, 92], [30, 62], [58, 86], [92, 56], [130, 84], [160, 66], [160, 120], [0, 120]]); c.fill();
    c.fillStyle = '#fff4'; for (let i = 0; i < 4; i++) { const cx = ((i * 70 - t * 6) % 230 + 230) % 230 - 35, cy = 20 + (i * 23) % 46; c.beginPath(); c.ellipse(cx, cy, 20, 6, 0, 0, TAU); c.ellipse(cx + 10, cy - 4, 12, 6, 0, 0, TAU); c.fill(); }
    px(c, '#2f6b3a', 0, 100, W, 20); px(c, '#4c3a2a', 0, 98, W, 2);
    for (let i = 0; i < 8; i++) px(c, '#eee', (i * 24 - t * 20 % 24 + 24) % 168 - 4, 108, 10, 2);
    const a = t * .9, x1 = W / 2 + Math.cos(a) * 52, y1 = 48 + Math.sin(a * 2) * 18, d1 = Math.sin(a * 2 + 0) > 0;
    const b = a - .75, x2 = W / 2 + Math.cos(b) * 52, y2 = 48 + Math.sin(b * 2) * 18;
    const dir = (x, y, a0) => Math.atan2(Math.cos(a0 * 2) * 36, -Math.sin(a0) * 52);
    const an1 = dir(x1, y1, a), an2 = dir(x2, y2, b);
    biplane(c, x2, y2, an2, '#4f8a43', '#35682f', false);
    biplane(c, x1, y1, an1, '#e1b373', '#c2874a', false);
    if (Math.floor(t * 3) % 2) { c.fillStyle = '#fff'; c.fillRect(x1 + Math.cos(an1) * 14, y1 + Math.sin(an1) * 14, 2, 2); c.fillRect(x1 + Math.cos(an1) * 22, y1 + Math.sin(an1) * 22, 2, 2); }
    label(c, t, 'PRESS START', '#fff');
  };

  /* ---------- BOSCONIAN ---------- */
  A.Bosconian = (c, t, s) => {
    if (!s.st) s.st = Array.from({ length: 50 }, () => ({ x: rnd(0, 128), y: rnd(0, H), z: rnd(.3, 1.2) }));
    c.fillStyle = '#04030f'; c.fillRect(0, 0, W, H);
    for (const q of s.st) { q.y += q.z * 1.1; if (q.y > H) { q.y = 0; q.x = rnd(0, 128); } px(c, q.z > .9 ? '#fff' : '#7a7fc0', q.x, q.y, 1, 1); }
    const bx = 56 + Math.sin(t * .5) * 14, by = ((t * 9) % 190) - 40;
    glow(c, '#ff4fd8', 6); c.strokeStyle = '#ff7be8'; c.lineWidth = 1;
    for (let r = 20; r >= 8; r -= 6) { poly(c, Array.from({ length: 6 }, (_, i) => [bx + Math.cos(i / 6 * TAU + t * .4) * r, by + Math.sin(i / 6 * TAU + t * .4) * r])); c.stroke(); }
    c.fillStyle = '#ffd0f5'; c.fillRect(bx - 2, by - 2, 4, 4); noGlow(c);
    for (let i = 0; i < 3; i++) { const ex = (i * 47 + t * 25) % 150 - 10, ey = 22 + i * 18 + Math.sin(t * 2 + i) * 6; c.fillStyle = '#ffe14a'; c.fillRect(ex, ey, 4, 3); c.fillRect(ex - 1, ey + 1, 6, 1); }
    const sx = 62 + Math.sin(t * .9) * 18, sy = 88;
    glow(c, '#9bf', 4); c.fillStyle = '#e8f0ff'; poly(c, [[sx, sy - 7], [sx + 5, sy + 5], [sx, sy + 2], [sx - 5, sy + 5]]); c.fill(); noGlow(c);
    if (Math.floor(t * 6) % 2) { px(c, '#fff', sx, sy - 14, 1, 4); px(c, '#fff', sx, sy + 8, 1, 3); }
    px(c, '#0a1a14', 128, 0, 32, H); px(c, '#27f06a', 128, 0, 1, H);
    px(c, '#10281b', 131, 28, 26, 40); c.strokeStyle = '#27f06a'; c.strokeRect(131.5, 28.5, 25, 39);
    px(c, '#27f06a', 131 + ((bx / 128) * 24), 28 + Math.min(38, Math.max(0, (by + 40) / 190 * 38)), 2, 2); px(c, '#fff', 143, 52, 2, 2);
    c.font = 'bold 7px "Courier New", monospace'; c.fillStyle = '#ff6'; c.textAlign = 'center'; c.fillText('1UP', 144, 12); c.fillStyle = '#fff'; c.fillText('0', 144, 21);
    label(c, t, 'BLAST OFF', '#fff'); 
  };

  /* ---------- CARNIVAL ---------- */
  A.Carnival = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#140a2e'); g.addColorStop(1, '#2a0f45'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 20; i++) px(c, i % 2 ? '#ff4fd8' : '#ffd34a', 4 + i * 8, 6, 3, 3);
    const rows = [[30, 1, '#ffd34a'], [54, -1, '#ff9a3d'], [78, 1, '#ffe98a']];
    rows.forEach(([y, d, col], r) => {
      px(c, '#3a1d63', 0, y + 9, W, 2);
      for (let i = 0; i < 8; i++) {
        const x = ((i * 26 + d * t * (14 + r * 5)) % 208 + 208) % 208 - 24, bob = Math.sin(t * 5 + i) * 1.5;
        c.fillStyle = col; c.beginPath(); c.ellipse(x, y + bob, 7, 6, 0, 0, TAU); c.fill();
        px(c, '#222', x + d * 2, y - 2 + bob, 2, 2); px(c, '#ff6a3d', x + d * 7, y + bob, 4, 2);
        px(c, '#a8741f', x - 4, y + 5 + bob, 8, 1);
      }
    });
    const gx = 80 + Math.sin(t * .8) * 52; px(c, '#ddd', gx - 5, 100, 10, 5); px(c, '#ff4fd8', gx - 1, 94, 2, 7);
    const bt = (t * 1.3) % 1; px(c, '#fff', gx, 94 - bt * 70, 2, 3);
    if (bt < .08) { c.strokeStyle = '#fff'; c.strokeRect(gx - 5, 94 - 70 - 3, 10, 10); }
    for (let i = 0; i < 24; i++) px(c, '#ffd34a', 8 + i * 6, 112, 3, 2);
    label(c, t, 'STEP RIGHT UP', '#fff');
  };

  /* ---------- RIVET RAMPAGE ---------- */
  A.DonkeyKong = (c, t, s) => {
    c.fillStyle = '#050510'; c.fillRect(0, 0, W, H);
    const G = [[14, 100, 154, 94], [6, 76, 146, 82], [14, 60, 154, 54], [6, 36, 146, 42], [10, 19, 100, 19]]; // x0,y0,x1,y1
    const gy = (i, x) => { const g = G[i]; return g[1] + (g[3] - g[1]) * (x - g[0]) / (g[2] - g[0]); };
    c.strokeStyle = '#5dfcff'; c.lineWidth = 1;
    [[44, 0, 1], [120, 1, 2], [34, 2, 3], [110, 3, 4]].forEach(([x, a, b]) => { for (let y = gy(b, x); y < gy(a, x); y += 3) { px(c, '#27c7ff', x, y, 1, 1); } px(c, '#27c7ff', x - 3, gy(b, x), 1, gy(a, x) - gy(b, x)); px(c, '#27c7ff', x + 3, gy(b, x), 1, gy(a, x) - gy(b, x)); });
    G.forEach((g, i) => { c.strokeStyle = '#e03a4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(g[0], g[1]); c.lineTo(g[2], g[3]); c.stroke(); c.strokeStyle = '#ff9aa4'; c.lineWidth = 1; c.beginPath(); c.moveTo(g[0], g[1] - 2); c.lineTo(g[2], g[3] - 2); c.stroke(); });
    px(c, '#8a4bd1', 12, 6, 14, 12); px(c, '#b57cf5', 14, 3, 10, 6); px(c, '#fff', 16, 5, 2, 2); px(c, '#fff', 21, 5, 2, 2);
    px(c, '#ff7ad0', 92, 8, 5, 8); px(c, '#fff', 93, 4, 3, 3);
    for (let k = 0; k < 3; k++) {              // barrels zig-zagging down
      const L = 150, u = ((t * 34 + k * 110) % (L * 4));
      const seg = Math.min(3, Math.floor(u / L)), f = (u % L) / L; const g = G[seg + 1 - 1];
      const dirR = seg % 2 === 0; const gi = seg + 1; const gg = G[gi];
      const x = dirR ? gg[0] + (gg[2] - gg[0]) * f : gg[2] - (gg[2] - gg[0]) * f; const y = gy(gi, x) - 4;
      c.fillStyle = '#d8842f'; c.beginPath(); c.arc(x, y, 3.2, 0, TAU); c.fill(); px(c, '#6b3a10', x - 3, y, 6, 1);
    }
    const jx = 20 + ((t * 18) % 120), jy = gy(0, jx) - 6 - Math.max(0, Math.sin(t * 3) > .93 ? 6 : 0);
    px(c, '#ff3a3a', jx - 2, jy, 4, 3); px(c, '#3a6bff', jx - 2, jy + 3, 4, 3); px(c, '#ffd0a0', jx - 1, jy - 2, 3, 2);
    label(c, t, 'PRESS ENTER', '#ffe14a');
  };

  /* ---------- GALAXIAN ---------- */
  A.Galaxian = (c, t, s) => {
    if (!s.st) s.st = Array.from({ length: 36 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.2, .8) }));
    c.fillStyle = '#02020c'; c.fillRect(0, 0, W, H);
    for (const q of s.st) { q.y += q.z; if (q.y > H) q.y = 0; px(c, '#667', q.x, q.y, 1, 1); }
    const cols = ['#ff4f6d', '#c77dff', '#4fa8ff', '#4fa8ff'], ox = Math.sin(t * .9) * 12;
    const alien = (x, y, col, wing) => { px(c, col, x, y, 8, 4); px(c, col, x + 2, y - 2, 4, 2); px(c, col, x - 1, y + (wing ? 0 : 2), 2, 3); px(c, col, x + 7, y + (wing ? 0 : 2), 2, 3); px(c, '#fff', x + 2, y + 1, 1, 1); px(c, '#fff', x + 5, y + 1, 1, 1); };
    for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - (r === 0 ? 4 : 0); i++) {
      const x = 28 + ox + i * 12 + (r === 0 ? 24 : 0), y = 16 + r * 11 + Math.sin(t * 3 + i) * 1;
      if (r === 0 && i === 2 && ((t % 5) < 2.4)) continue;
      if (r === 1 && i === 4) { const u = (t % 5) / 2.4; if (u < 1) { const dx = Math.sin(u * 7) * 28, dy = u * 96; alien(x + dx, y + dy, '#c77dff', Math.floor(t * 8) % 2); continue; } }
      alien(x, y, cols[r], Math.floor(t * 2 + i) % 2);
    }
    const sx = 80 + Math.sin(t * 1.1) * 50; px(c, '#e8f0ff', sx - 1, 98, 3, 8); px(c, '#4fa8ff', sx - 5, 104, 11, 3); px(c, '#ff4f6d', sx - 5, 107, 2, 2); px(c, '#ff4f6d', sx + 4, 107, 2, 2);
    const b = (t * 1.6) % 1; px(c, '#ffe14a', sx, 96 - b * 70, 1, 4);
    label(c, t, 'PUSH START', '#ffe14a');
  };

  /* ---------- JOUST ---------- */
  function ostrich(c, x, y, face, col, rider, flap) {
    c.save(); c.translate(x, y); c.scale(face, 1);
    px(c, col, -5, -3, 10, 5); px(c, col, 4, -9, 2, 7); px(c, col, 3, -10, 5, 2); px(c, '#ffd34a', 8, -9, 3, 1);
    px(c, '#ffd34a', -2, 2, 1, 5); px(c, '#ffd34a', 2, 2, 1, 5);
    px(c, col, -9, flap ? -8 : -1, 5, 3);
    px(c, rider, -2, -9, 4, 6); px(c, '#ddd', 4, -12, 8, 1);
    c.restore();
  }
  A.Joust = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0b33'); g.addColorStop(1, '#3a1233'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    [[8, 40, 40], [100, 34, 50], [50, 68, 56], [0, 92, 30], [124, 90, 36]].forEach(([x, y, w]) => { px(c, '#a85a2a', x, y, w, 4); px(c, '#ffa05a', x, y, w, 1); px(c, '#6b3418', x + 3, y + 4, w - 6, 3); });
    for (let x = 0; x < W; x++) { const y = 108 + Math.sin(x * .15 + t * 3) * 2; px(c, '#ff5a1a', x, y, 1, 12); px(c, '#ffd34a', x, y, 1, 1); }
    const k1x = 70 + Math.cos(t * .9) * 55, k1y = 52 + Math.sin(t * 1.8) * 12, f1 = Math.sin(t * .9) > 0 ? -1 : 1;
    const k2x = 70 + Math.cos(t * .9 + 2.6) * 55, k2y = 52 + Math.sin(t * 1.8 + 3) * 12, f2 = Math.sin(t * .9 + 2.6) > 0 ? -1 : 1;
    ostrich(c, k1x, k1y, f1, '#ffc23d', '#ff3a3a', Math.floor(t * 6) % 2);
    ostrich(c, k2x, k2y, f2, '#3dbf5a', '#e03aff', Math.floor(t * 6 + 1) % 2);
    px(c, '#fff', 74, 87, 3, 4); 
    label(c, t, 'PRESS START', '#ffd0a0');
  };

  /* ---------- LIGHT CYCLES ---------- */
  A.LightCycles = (c, t, s) => {
    const N = 20, M = 15, cs = 8;
    if (!s.sim) {
      s.sim = { acc: 0, seed: 7, cy: [{ x: 3, y: 4, d: 0, col: '#3df5ff', tr: [] }, { x: 16, y: 10, d: 2, col: '#ff9a1f', tr: [] }] };
    }
    const D = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    const step = () => {
      const S = s.sim;
      for (const q of S.cy) {
        q.tr.push([q.x, q.y]); if (q.tr.length > 34) q.tr.shift();
        S.seed = (S.seed * 1103515245 + 12345) & 0x7fffffff;
        if ((S.seed >> 8) % 6 === 0) q.d = (q.d + ((S.seed >> 4) % 2 ? 1 : 3)) % 4;
        for (let k = 0; k < 4; k++) { const nx = q.x + D[q.d][0], ny = q.y + D[q.d][1]; if (nx < 0 || ny < 0 || nx >= N || ny >= M) q.d = (q.d + 1) % 4; else break; }
        q.x += D[q.d][0]; q.y += D[q.d][1];
      }
    };
    s.sim.acc += 1 / 24 * 9; while (s.sim.acc >= 1) { s.sim.acc--; step(); }
    c.fillStyle = '#021016'; c.fillRect(0, 0, W, H);
    c.strokeStyle = '#0c4a5a'; c.lineWidth = 1; c.beginPath(); for (let x = 0; x <= N; x++) { c.moveTo(x * cs + .5, 0); c.lineTo(x * cs + .5, M * cs); } for (let y = 0; y <= M; y++) { c.moveTo(0, y * cs + .5); c.lineTo(W, y * cs + .5); } c.stroke();
    for (const q of s.sim.cy) {
      glow(c, q.col, 6); c.fillStyle = q.col;
      q.tr.forEach((p, i) => { c.globalAlpha = .35 + i / q.tr.length * .65; c.fillRect(p[0] * cs + 3, p[1] * cs + 3, 3, 3); });
      c.globalAlpha = 1; c.fillStyle = '#fff'; c.fillRect(q.x * cs + 2, q.y * cs + 2, 5, 5); noGlow(c);
    }
    label(c, t, 'PRESS ENTER', '#3df5ff');
  };

  /* ---------- STAR CASTLE ---------- */
  A.StarCastle = (c, t, s) => {
    c.fillStyle = '#03030f'; c.fillRect(0, 0, W, H);
    if (!s.st) s.st = Array.from({ length: 30 }, () => [rnd(0, W), rnd(0, H)]); s.st.forEach(p => px(c, '#445', p[0], p[1], 1, 1));
    const cx = 80, cy = 58;
    const ring = (r, col, spin, segs) => { glow(c, col, 5); c.strokeStyle = col; c.lineWidth = 2.5; for (let i = 0; i < segs; i++) { if (i === Math.floor(((t * .5) % 1) * segs) && r === 30) continue; const a0 = spin + i / segs * TAU, a1 = a0 + TAU / segs * .8; c.beginPath(); c.arc(cx, cy, r, a0, a1); c.stroke(); } noGlow(c); };
    ring(38, '#ff4f4f', t * .6, 12); ring(30, '#ffd34a', -t * .8, 12); ring(22, '#4f8aff', t * 1.0, 12);
    glow(c, '#ff9a3d', 6); c.fillStyle = '#ffb25a'; c.beginPath(); c.arc(cx, cy, 5, 0, TAU); c.fill(); noGlow(c);
    const aa = -t * .5 + 1; const sx = cx + Math.cos(aa) * 52, sy = cy + Math.sin(aa) * 44;
    c.save(); c.translate(sx, sy); c.rotate(aa + Math.PI); glow(c, '#9bf', 4); c.strokeStyle = '#e8f0ff'; poly(c, [[7, 0], [-5, 5], [-2, 0], [-5, -5]]); c.stroke(); c.restore(); noGlow(c);
    const b = (t * 1.2) % 1; px(c, '#fff', sx + (cx - sx) * b, sy + (cy - sy) * b, 2, 2);
    const m = (t * 40) % 100; px(c, '#f55', cx + Math.cos(t) * (60 - m * .5), cy + Math.sin(t) * (60 - m * .5), 2, 2);
    label(c, t, 'PUSH START', '#9bf');
  };

  /* ---------- WARLORDS ---------- */
  A.Warlords = (c, t, s) => {
    if (!s.ball) s.ball = { x: 80, y: 60, vx: 1.25, vy: .85 };
    c.fillStyle = '#080a12'; c.fillRect(0, 0, W, H);
    const C = [['#ffd84a', 0, 0, 1, 1], ['#6dff8a', W, 0, -1, 1], ['#4fd8ff', 0, H, 1, -1], ['#ff4fd8', W, H, -1, -1]];
    C.forEach(([col, ox, oy, sx, sy], i) => {
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {          // 3x3 brick keep with a king inside
        const bx = ox + sx * (3 + a * 9) - (sx < 0 ? 8 : 0), by = oy + sy * (3 + b * 9) - (sy < 0 ? 8 : 0);
        if (a === 1 && b === 1) { px(c, '#fff', bx + 2, by + 2, 4, 4); continue; }
        px(c, col, bx, by, 8, 8); px(c, 'rgba(0,0,0,.35)', bx, by + 7, 8, 1); px(c, 'rgba(255,255,255,.35)', bx, by, 8, 1);
      }
      const ph = (Math.sin(t * (.9 + i * .17) + i * 1.7) * .5 + .5) * (Math.PI / 2 - .5) + .25;       // shield sweeps around the corner
      const r = 40, ang = Math.atan2(sy, sx) - Math.PI / 4 + ph;
      const cx = ox + Math.cos(ang) * r * 1, cy = oy + Math.sin(ang) * r * 1;
      c.save(); c.translate(cx, cy); c.rotate(ang + Math.PI / 2); glow(c, col, 5); px(c, col, -7, -2, 14, 4); px(c, '#fff', -7, -2, 14, 1); c.restore(); noGlow(c);
    });
    const b = s.ball; b.x += b.vx; b.y += b.vy; if (b.x < 44 || b.x > W - 44) b.vx *= -1; if (b.y < 36 || b.y > H - 36) b.vy *= -1;
    glow(c, '#fff', 6); px(c, '#fff', b.x - 2, b.y - 2, 4, 4); noGlow(c);
    label(c, t, 'PRESS START', '#fff');
  };


  /* ---------- PAC-MAN ---------- */
  function ghost(c, x, y, col, dir) {
    const w = 11, h = 11;
    c.fillStyle = col; c.beginPath();
    c.arc(x, y - 1, 5.5, Math.PI, 0); c.lineTo(x + 5.5, y + 5);
    for (let i = 3; i >= 0; i--) c.lineTo(x - 5.5 + i * 2.75 + (i % 2 ? 1.4 : 0), y + (i % 2 ? 2.5 : 5.5));
    c.closePath(); c.fill();
    const ex = dir === 1 ? 1.4 : dir === 3 ? -1.4 : 0, ey = dir === 2 ? 1.2 : dir === 0 ? -1.2 : 0;
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 2.2, y - 2, 2.1, 0, TAU); c.arc(x + 2.4, y - 2, 2.1, 0, TAU); c.fill();
    c.fillStyle = '#1a3cff'; c.beginPath(); c.arc(x - 2.2 + ex, y - 2 + ey, 1, 0, TAU); c.arc(x + 2.4 + ex, y - 2 + ey, 1, 0, TAU); c.fill();
  }
  A.PacMan = (c, t, s) => {
    c.fillStyle = '#000008'; c.fillRect(0, 0, W, H);
    const blue = '#3d5bff';
    const wall = (x, y, w, h) => { c.strokeStyle = blue; c.lineWidth = 2; c.strokeRect(x + .5, y + .5, w, h); };
    wall(3, 6, 154, 100); wall(7, 10, 146, 92);
    wall(28, 26, 28, 14); wall(104, 26, 28, 14);
    wall(28, 72, 28, 14); wall(104, 72, 28, 14);
    wall(68, 26, 24, 8); wall(68, 78, 24, 8);
    wall(60, 48, 40, 16);                     // ghost house
    glow(c, blue, 4); c.strokeStyle = '#7a8cff'; c.lineWidth = 1; c.strokeRect(70.5, 48.5, 19, 2); noGlow(c);
    // looping rectangle path through the corridors
    const pts = [[18, 20], [142, 20], [142, 100], [18, 100]];
    const segs = [];
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a, b, len });
    }
    const perim = segs.reduce((n, s) => n + s.len, 0);
    const along = (d) => {
      let u = ((d % perim) + perim) % perim;
      for (const s of segs) {
        if (u <= s.len) { const k = u / s.len; return { x: s.a[0] + (s.b[0] - s.a[0]) * k, y: s.a[1] + (s.b[1] - s.a[1]) * k, ang: Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) }; }
        u -= s.len;
      }
      return { x: pts[0][0], y: pts[0][1], ang: 0 };
    };
    const speed = 32, d0 = t * speed, pac = along(d0), blinky = along(d0 - 36), pinky = along(d0 - 58);
    // pellets along the track (eaten just behind Pac-Man, respawn after a full lap)
    const nDots = 36;
    for (let i = 0; i < nDots; i++) {
      const dd = (i / nDots) * perim, eaten = ((d0 - dd) % perim + perim) % perim < 14;
      if (eaten) continue;
      const p = along(dd);
      const power = i % 9 === 0;
      if (power) { if (Math.floor(t * 6) % 2) { glow(c, '#ffd', 4); c.fillStyle = '#ffd8a0'; c.beginPath(); c.arc(p.x, p.y, 3.2, 0, TAU); c.fill(); noGlow(c); } }
      else { c.fillStyle = '#ffd8a0'; c.fillRect(p.x - 1, p.y - 1, 2, 2); }
    }
    ghost(c, pinky.x, pinky.y, '#ff87c3', Math.round(((pinky.ang / TAU) + 1) * 4) % 4);
    ghost(c, blinky.x, blinky.y, '#ff3a3a', Math.round(((blinky.ang / TAU) + 1) * 4) % 4);
    // Pac-Man: chomping pie
    const chomp = (Math.sin(t * 18) * 0.5 + 0.5) * 0.55 + 0.08;
    glow(c, '#ffe14a', 6); c.fillStyle = '#ffe14a'; c.beginPath();
    c.moveTo(pac.x, pac.y); c.arc(pac.x, pac.y, 6.2, pac.ang + chomp, pac.ang + TAU - chomp); c.closePath(); c.fill(); noGlow(c);
    // cherry in the ghost house
    px(c, '#ff2a2a', 76, 56, 4, 4); px(c, '#ff2a2a', 81, 58, 4, 4); px(c, '#3d8a2a', 78, 54, 1, 3); px(c, '#3d8a2a', 82, 55, 1, 3);
    c.font = 'bold 8px "Courier New", monospace'; c.fillStyle = '#ffe14a'; c.textAlign = 'left'; c.fillText('00', 6, 12);
    label(c, t, 'PUSH START', '#ffe14a');
  };


  /* ---------- STAR SWARM ---------- */
  function bug(c, x, y, col, wing, kind) {
    if (kind === 'boss') {
      px(c, col, x - 6, y - 2, 12, 6); px(c, '#7dffd8', x - 3, y - 4, 6, 3); px(c, '#fff', x - 3, y, 2, 2); px(c, '#fff', x + 1, y, 2, 2);
      px(c, col, x - 8, y + (wing ? -1 : 1), 3, 4); px(c, col, x + 5, y + (wing ? -1 : 1), 3, 4);
    } else if (kind === 'fly') {
      px(c, col, x - 4, y - 2, 8, 5); px(c, '#fff', x - 2, y - 1, 1, 1); px(c, '#fff', x + 1, y - 1, 1, 1);
      px(c, col, x - 7, y + (wing ? -2 : 1), 3, 3); px(c, col, x + 4, y + (wing ? -2 : 1), 3, 3);
    } else {
      px(c, col, x - 4, y - 1, 8, 4); px(c, '#fff', x - 2, y, 1, 1); px(c, '#fff', x + 1, y, 1, 1);
      px(c, col, x - 6, y + (wing ? -2 : 1), 3, 3); px(c, col, x + 3, y + (wing ? -2 : 1), 3, 3);
    }
  }
  A.StarSwarm = (c, t, s) => {
    if (!s.st) s.st = Array.from({ length: 36 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.2, .8) }));
    c.fillStyle = '#070018'; c.fillRect(0, 0, W, H);
    for (const q of s.st) { q.y += q.z * .4; if (q.y > H) q.y = 0; px(c, q.z > .6 ? '#fff' : '#667', q.x, q.y, 1, 1); }
    const ox = Math.sin(t * .9) * 10, wing = Math.floor(t * 6) % 2;
    const kinds = ['boss', 'boss', 'fly', 'fly', 'bee', 'bee'];
    const cols = ['#5dfcff', '#5dfcff', '#ff4fd8', '#ff4fd8', '#ffe14a', '#ffe14a'];
    for (let r = 0; r < 6; r++) for (let i = 0; i < (r < 2 ? 4 : 8); i++) {
      const x = (r < 2 ? 52 : 28) + ox + i * 13, y = 14 + r * 10 + Math.sin(t * 3 + i) * 1;
      if (r === 2 && i === 3 && ((t % 5) < 2.6)) {
        const u = (t % 5) / 2.6, dx = Math.sin(u * 7) * 26, dy = u * 86;
        bug(c, x + dx, y + dy, cols[r], wing, kinds[r]); continue;
      }
      bug(c, x, y, cols[r], wing, kinds[r]);
    }
    const sx = 80 + Math.sin(t * 1.15) * 48;
    px(c, '#e8f0ff', sx - 2, 102, 4, 7); px(c, '#5dfcff', sx - 6, 107, 12, 3); px(c, '#ff4fd8', sx - 6, 110, 2, 2); px(c, '#ff4fd8', sx + 4, 110, 2, 2);
    const b = (t * 1.8) % 1; px(c, '#ffe14a', sx - 3, 100 - b * 72, 1, 4); px(c, '#ffe14a', sx + 2, 100 - b * 72, 1, 4);
    label(c, t, 'PUSH START', '#ff4fd8');
  };

  /* ---------- GALAGA ---------- */
  A.Galaga = (c, t, s) => {
    if (!s.st) s.st = Array.from({ length: 32 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.2, .8) }));
    c.fillStyle = '#050018'; c.fillRect(0, 0, W, H);
    for (const q of s.st) { q.y += q.z * .35; if (q.y > H) q.y = 0; px(c, '#556', q.x, q.y, 1, 1); }
    const ox = Math.sin(t * .85) * 9, wing = Math.floor(t * 6) % 2;
    const kinds = ['boss', 'fly', 'fly', 'bee', 'bee'];
    const cols = ['#3dff7a', '#ff4ad8', '#ff4ad8', '#ffe14a', '#ffe14a'];
    for (let r = 0; r < 5; r++) for (let i = 0; i < (r === 0 ? 4 : 8); i++) {
      const x = (r === 0 ? 52 : 28) + ox + i * 13, y = 16 + r * 11 + Math.sin(t * 3 + i) * 1;
      if (r === 0 && i === 1 && ((t % 6) < 2.8)) {
        const u = (t % 6) / 2.8, dy = u * 70, beam = u > .35 && u < .85;
        if (beam) { c.strokeStyle = 'rgba(255,225,80,.45)'; c.beginPath(); c.moveTo(x, y + dy + 6); c.lineTo(80, 104); c.stroke(); }
        bug(c, x, y + dy, cols[r], wing, 'boss'); continue;
      }
      bug(c, x, y, cols[r], wing, kinds[r]);
    }
    const sx = 80 + Math.sin(t * 1.05) * 50;
    px(c, '#fff', sx - 2, 102, 4, 7); px(c, '#ff4ad8', sx - 6, 107, 12, 3);
    const b = (t * 1.7) % 1; px(c, '#ffe14a', sx - 1, 100 - b * 70, 2, 5);
    label(c, t, 'PUSH START', '#ffe14a');
  };

  /* ---------- NEON NIBBLER ---------- */
  A.NeonNibbler = (c, t, s) => {
    c.fillStyle = '#080014'; c.fillRect(0, 0, W, H);
    const pink = '#ff4fd8';
    const wall = (x, y, w, h) => { c.strokeStyle = pink; c.lineWidth = 2; glow(c, pink, 4); c.strokeRect(x + .5, y + .5, w, h); noGlow(c); };
    wall(3, 8, 154, 96); wall(7, 12, 146, 88);
    wall(28, 28, 28, 14); wall(104, 28, 28, 14);
    wall(28, 70, 28, 14); wall(104, 70, 28, 14);
    wall(68, 28, 24, 8); wall(68, 76, 24, 8);
    wall(58, 48, 44, 16);
    c.fillStyle = pink; c.fillRect(70, 48, 20, 2);
    const pts = [[18, 22], [142, 22], [142, 98], [18, 98]];
    const segs = [];
    for (let i = 0; i < 4; i++) {
      const a = pts[i], b = pts[(i + 1) % 4], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      segs.push({ a, b, len });
    }
    const perim = segs.reduce((n, s) => n + s.len, 0);
    const along = (d) => {
      let u = ((d % perim) + perim) % perim;
      for (const sg of segs) {
        if (u <= sg.len) { const k = u / sg.len; return { x: sg.a[0] + (sg.b[0] - sg.a[0]) * k, y: sg.a[1] + (sg.b[1] - sg.a[1]) * k, ang: Math.atan2(sg.b[1] - sg.a[1], sg.b[0] - sg.a[0]) }; }
        u -= sg.len;
      }
      return { x: pts[0][0], y: pts[0][1], ang: 0 };
    };
    const speed = 30, d0 = t * speed, nova = along(d0);
    const nDots = 32;
    for (let i = 0; i < nDots; i++) {
      const dd = (i / nDots) * perim, eaten = ((d0 - dd) % perim + perim) % perim < 12;
      if (eaten) continue;
      const p = along(dd);
      if (i % 8 === 0) { if (Math.floor(t * 6) % 2) { glow(c, '#4ff0c8', 4); c.fillStyle = '#4ff0c8'; c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fill(); noGlow(c); } }
      else { c.fillStyle = '#ffe0f5'; c.fillRect(p.x - 1, p.y - 1, 2, 2); }
    }
    const gcols = ['#ff5a5a', '#ff87c3', '#5dfcff', '#ffe14a'];
    for (let i = 0; i < 4; i++) {
      const g = along(d0 - 22 - i * 16);
      ghost(c, g.x, g.y, gcols[i], Math.round(((g.ang / TAU) + 1) * 4) % 4);
    }
    const chomp = (Math.sin(t * 18) * 0.5 + 0.5) * 0.5 + 0.1;
    glow(c, '#4ff0c8', 6); c.fillStyle = '#4ff0c8'; c.beginPath();
    c.moveTo(nova.x, nova.y); c.arc(nova.x, nova.y, 6.2, nova.ang + chomp, nova.ang + TAU - chomp); c.closePath(); c.fill();
    // little star sparkle on Nova
    px(c, '#fff', nova.x - 1, nova.y - 1, 2, 2); noGlow(c);
    c.font = 'bold 8px "Courier New", monospace'; c.fillStyle = '#4ff0c8'; c.textAlign = 'left'; c.fillText('00', 6, 12);
    label(c, t, 'PUSH START', '#4ff0c8');
  };

  /* ---------- TEMPEST ---------- */
  A.Tempest = (c, t, s) => {
    c.fillStyle = '#02010c'; c.fillRect(0, 0, W, H);
    if (!s.st) s.st = Array.from({ length: 24 }, () => ({ x: rnd(0, W), y: rnd(0, H) }));
    s.st.forEach(p => px(c, '#334', p[0] ?? p.x, p[1] ?? p.y, 1, 1));
    const CX = 80, CY = 50, SEGS = 16;
    const rings = [10, 20, 32, 46];
    const squish = 0.72;
    glow(c, '#4d8aff', 5); c.strokeStyle = '#6ea8ff'; c.lineWidth = 1;
    for (let i = 0; i < SEGS; i++) {
      const a = i / SEGS * TAU - Math.PI / 2;
      c.beginPath();
      c.moveTo(CX + Math.cos(a) * rings[0], CY + Math.sin(a) * rings[0] * squish);
      c.lineTo(CX + Math.cos(a) * rings[3], CY + Math.sin(a) * rings[3] * squish);
      c.stroke();
    }
    rings.forEach((r, ri) => {
      c.strokeStyle = ri === 3 ? '#9ec4ff' : '#4d8aff';
      c.beginPath();
      for (let i = 0; i <= SEGS; i++) {
        const a = i / SEGS * TAU - Math.PI / 2;
        const x = CX + Math.cos(a) * r, y = CY + Math.sin(a) * r * squish;
        i ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.stroke();
    });
    noGlow(c);
    // flippers climbing lanes
    for (let k = 0; k < 3; k++) {
      const lane = (Math.floor(t * .4 + k * 5) % SEGS);
      const d = ((t * 28 + k * 40) % 100) / 100;
      const r = rings[0] + (rings[3] - rings[0]) * d;
      const a = (lane + .5) / SEGS * TAU - Math.PI / 2, a0 = a - .1, a1 = a + .1;
      glow(c, '#ff4a4a', 4); c.strokeStyle = '#ff6a6a'; c.lineWidth = 1.5;
      c.beginPath();
      c.moveTo(CX + Math.cos(a0) * (r - 4), CY + Math.sin(a0) * (r - 4) * squish);
      c.lineTo(CX + Math.cos(a) * (r + 3), CY + Math.sin(a) * (r + 3) * squish);
      c.lineTo(CX + Math.cos(a1) * (r - 4), CY + Math.sin(a1) * (r - 4) * squish);
      c.stroke(); noGlow(c);
    }
    // player claw on the near rim
    const pl = (Math.sin(t * 1.1) * 0.5 + 0.5) * (SEGS - 1);
    const a = (pl + .5) / SEGS * TAU - Math.PI / 2, r = rings[3];
    const px0 = CX + Math.cos(a - .16) * r, py0 = CY + Math.sin(a - .16) * r * squish;
    const px1 = CX + Math.cos(a + .16) * r, py1 = CY + Math.sin(a + .16) * r * squish;
    const px2 = CX + Math.cos(a) * (r + 8), py2 = CY + Math.sin(a) * (r + 8) * squish;
    glow(c, '#ffe14a', 6); c.strokeStyle = '#ffe14a'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(px0, py0); c.lineTo(px2, py2); c.lineTo(px1, py1); c.stroke(); noGlow(c);
    // shot inward
    const sh = (t * 1.6) % 1, sr = r - sh * (r - rings[0]);
    px(c, '#fff', CX + Math.cos(a) * sr - 1, CY + Math.sin(a) * sr * squish - 1, 2, 2);
    label(c, t, 'PUSH START', '#ffe14a');
  };


  /* ---------- CIRCUIT RIOT ---------- */
  A.CircuitRiot = (c, t, s) => {
    c.fillStyle = '#050010'; c.fillRect(0, 0, W, H);
    glow(c, '#ff2bd6', 6); c.strokeStyle = '#ff2bd6'; c.lineWidth = 2; c.strokeRect(6.5, 10.5, 147, 99); noGlow(c);
    c.strokeStyle = '#ffd23a'; c.lineWidth = 1; c.strokeRect(9.5, 13.5, 141, 93);
    if (!s.bots) s.bots = Array.from({ length: 7 }, (_, i) => ({ a: i / 7 * TAU, r: 28 + (i % 3) * 10, sp: .6 + i * .08, typ: i % 3 }));
    const px0 = 80 + Math.sin(t * 1.3) * 18, py0 = 60 + Math.cos(t * 1.1) * 12;
    for (const b of s.bots) {
      b.a += b.sp * 0.03;
      const x = 80 + Math.cos(b.a) * b.r, y = 62 + Math.sin(b.a) * b.r * .75;
      const col = b.typ === 0 ? '#ff3b6b' : b.typ === 1 ? '#5dfcff' : '#ffd23a';
      glow(c, col, 3); c.fillStyle = col;
      if (b.typ === 2) { c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 4, y); c.lineTo(x, y + 5); c.lineTo(x - 4, y); c.closePath(); c.fill(); }
      else { c.fillRect(x - 3, y - 3, 6, 6); }
      noGlow(c);
    }
    // humans
    for (let i = 0; i < 3; i++) { const hx = 28 + i * 52 + Math.sin(t * 2 + i) * 4, hy = 96; px(c, '#ffe14a', hx, hy - 4, 2, 2); px(c, '#7dff9a', hx - 1, hy - 2, 4, 5); }
    // player
    glow(c, '#5dfcff', 5); px(c, '#e8f0ff', px0 - 2, py0 - 5, 4, 4); px(c, '#5dfcff', px0 - 3, py0 - 1, 6, 7); noGlow(c);
    const ang = t * 2.4, bx = px0 + Math.cos(ang) * 28, by = py0 + Math.sin(ang) * 28;
    px(c, '#fff', bx - 1, by - 1, 3, 2);
    label(c, t, 'PUSH START', '#ffd23a');
  };

  /* ---------- NOVA RANGER ---------- */
  A.NovaRanger = (c, t, s) => {
    if (!s.st) s.st = Array.from({ length: 40 }, () => ({ x: rnd(0, W), y: rnd(0, 88), z: rnd(.3, 1.4) }));
    c.fillStyle = '#02040c'; c.fillRect(0, 0, W, H);
    for (const q of s.st) { q.x -= q.z * 1.1; if (q.x < 0) { q.x = W; q.y = rnd(0, 88); } px(c, q.z > 1 ? '#fff' : '#4a6', q.x, q.y, 1, 1); }
    // scanner
    px(c, '#143', 8, 4, 144, 10); px(c, '#2ef2ff', 8, 4, 144, 1); px(c, '#2ef2ff', 8, 13, 144, 1);
    const scanX = 16 + ((t * 18) % 128); px(c, '#ff4fd8', scanX, 6, 2, 6);
    // ground
    c.fillStyle = '#0a2a18';
    c.beginPath(); c.moveTo(0, 110);
    for (let x = 0; x <= W; x += 8) c.lineTo(x, 98 + Math.sin(x * .08 + t) * 4 + Math.sin(x * .03) * 6);
    c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.strokeStyle = '#2eff9a'; c.lineWidth = 1; c.beginPath();
    for (let x = 0; x <= W; x += 8) { const y = 98 + Math.sin(x * .08 + t) * 4 + Math.sin(x * .03) * 6; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    // landers
    for (let i = 0; i < 4; i++) {
      const x = (i * 50 + t * 22) % (W + 20) - 10, y = 40 + Math.sin(t * 2 + i) * 10;
      glow(c, '#ff4fd8', 3); px(c, '#ff4fd8', x, y, 5, 3); px(c, '#ffe14a', x + 1, y + 3, 3, 2); noGlow(c);
    }
    const sy = 58 + Math.sin(t * 1.6) * 16, sx = 40 + Math.sin(t * .7) * 8;
    glow(c, '#2ef2ff', 5); c.fillStyle = '#2ef2ff';
    c.beginPath(); c.moveTo(sx + 10, sy); c.lineTo(sx - 6, sy - 5); c.lineTo(sx - 3, sy); c.lineTo(sx - 6, sy + 5); c.closePath(); c.fill();
    if (Math.floor(t * 12) % 2) { c.fillStyle = '#ffe14a'; c.fillRect(sx - 11, sy - 2, 5, 4); }
    noGlow(c);
    const shot = (t * 2) % 1; px(c, '#fff', sx + 12 + shot * 50, sy - 1, 4, 2);
    label(c, t, 'PUSH START', '#2ef2ff');
  };

  /* ---------- RIPPLE HOP ---------- */
  A.RippleHop = (c, t, s) => {
    c.fillStyle = '#0a0820'; c.fillRect(0, 0, W, H);
    // home bays
    px(c, '#16301a', 0, 6, W, 16);
    for (let i = 0; i < 5; i++) { px(c, '#0b4', 10 + i * 30, 8, 22, 12); if (i < 3 || Math.floor(t) % 4 === i) { glow(c, '#7dff4a', 3); c.fillStyle = '#7dff4a'; c.beginPath(); c.arc(21 + i * 30, 14, 4, 0, TAU); c.fill(); noGlow(c); } }
    // river
    px(c, '#1230a0', 0, 24, W, 36);
    for (let i = 0; i < 8; i++) { const x = ((i * 36 + t * 20) % (W + 30)) - 20, y = 28 + (i % 2) * 16; px(c, '#8a4a18', x, y, 22, 8); px(c, '#c47a30', x, y, 22, 2); }
    // median
    px(c, '#2a2050', 0, 60, W, 8);
    // road
    px(c, '#1a1a28', 0, 68, W, 32);
    for (let i = 0; i < 6; i++) { const dir = i % 2 ? 1 : -1, x = ((i * 40 + t * (18 + i) * dir + W * 4) % (W + 24)) - 12, y = 70 + (i % 3) * 10; const col = ['#ff4fd8', '#ffe14a', '#5dfcff'][i % 3]; px(c, col, x, y, 14, 7); px(c, '#222', x + 2, y + 1, 2, 2); px(c, '#222', x + 9, y + 1, 2, 2); }
    // start
    px(c, '#16301a', 0, 100, W, 20);
    const hop = (t * 1.1) % 6, row = Math.min(5, Math.floor(hop)), frac = hop % 1;
    const fy = 104 - row * 16 - (frac < .4 ? Math.sin(frac / .4 * Math.PI) * 8 : 0), fx = 80 + Math.sin(t * .5) * 20;
    glow(c, '#7dff4a', 5); c.fillStyle = '#7dff4a'; c.beginPath(); c.ellipse(fx, fy, 6, 5, 0, 0, TAU); c.fill();
    px(c, '#d7ff8a', fx - 2, fy - 2, 2, 2); px(c, '#d7ff8a', fx + 1, fy - 2, 2, 2); noGlow(c);
    label(c, t, 'PUSH START', '#7dff4a');
  };

  /* ---------- SKYFALL SHIELD ---------- */
  A.SkyfallShield = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120428'); g.addColorStop(1, '#1a0a30'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (!s.st) s.st = Array.from({ length: 20 }, () => ({ x: rnd(0, W), y: rnd(0, 70) }));
    s.st.forEach(q => px(c, '#667', q.x, q.y, 1, 1));
    // ground + cities
    px(c, '#3a2060', 0, 100, W, 20);
    const cities = [12, 32, 52, 92, 114, 136];
    cities.forEach((x, i) => {
      const h = 10 + (i % 3) * 5, col = '#ff9ee8';
      px(c, col, x, 100 - h, 12, h); px(c, '#7fe9ff', x + 2, 100 - h + 2, 2, 2); px(c, '#7fe9ff', x + 7, 100 - h + 5, 2, 2);
    });
    // bases
    [8, 74, 140].forEach((x, i) => { glow(c, '#7fe9ff', 4); px(c, '#7fe9ff', x, 96, 14, 8); px(c, '#fff', x + 5, 92, 4, 5); noGlow(c); });
    // incoming missiles
    if (!s.ms) s.ms = Array.from({ length: 5 }, (_, i) => ({ x0: rnd(10, 150), y0: 0, x1: cities[i % 6] + 6, y1: 100, u: rnd(0, 1) }));
    for (const m of s.ms) {
      m.u += 0.004 + (m.x0 % 7) * 0.0004; if (m.u > 1) { m.u = 0; m.x0 = rnd(8, 152); m.x1 = cities[Math.floor(rnd(0, 6))] + 6; }
      const x = m.x0 + (m.x1 - m.x0) * m.u, y = m.y0 + (m.y1 - m.y0) * m.u;
      c.strokeStyle = 'rgba(255,158,232,.55)'; c.beginPath(); c.moveTo(m.x0, 4); c.lineTo(x, y); c.stroke();
      px(c, '#fff', x - 1, y - 1, 2, 2);
    }
    // one defensive blast
    const bx = 74 + 7, by = 70, br = 8 + (t * 18) % 22;
    c.strokeStyle = 'rgba(127,233,255,' + (1 - br / 30) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, br, 0, TAU); c.stroke();
    label(c, t, 'PUSH START', '#ff9ee8');
  };


  /* ---------- SPORE RUSH ---------- */
  A.SporeRush = (c, t, s) => {
    c.fillStyle = '#0b0420'; c.fillRect(0, 0, W, H);
    if (!s.caps) s.caps = Array.from({ length: 28 }, () => ({ x: rnd(6, W - 6), y: rnd(16, 96), col: Math.random() < .5 ? '#ff4fd8' : '#3dff7a', r: rnd(2.5, 5) }));
    for (const m of s.caps) {
      c.fillStyle = '#8a6a40'; c.fillRect(m.x - 1, m.y, 2, 5);
      glow(c, m.col, 4); c.fillStyle = m.col; c.beginPath(); c.ellipse(m.x, m.y, m.r, m.r * .7, 0, 0, TAU); c.fill(); noGlow(c);
    }
    const segs = 10, base = t * 1.4;
    for (let i = segs; i >= 0; i--) {
      const x = 20 + (base * 18 + i * 9) % (W + 30) - 10, y = 36 + Math.sin(base + i * .45) * 16;
      const col = i === 0 ? '#ffe23d' : '#38e8ff';
      glow(c, col, 3); c.fillStyle = col; c.beginPath(); c.arc(x, y, i === 0 ? 5 : 3.5, 0, TAU); c.fill(); noGlow(c);
    }
    const px0 = 80 + Math.sin(t * 1.8) * 36, py0 = 104;
    glow(c, '#ff4fd8', 5); px(c, '#ff4fd8', px0 - 5, py0 - 3, 10, 6); px(c, '#fff', px0 - 1, py0 - 2, 2, 2); noGlow(c);
    const shotY = py0 - 8 - ((t * 80) % 70);
    px(c, '#fff', px0 - 1, shotY, 2, 5);
    label(c, t, 'PUSH START', '#ff4fd8');
  };

  /* ---------- IRON HORIZON ---------- */
  A.IronHorizon = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02050c'); g.addColorStop(1, '#041018'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // stars
    if (!s.st) s.st = Array.from({ length: 18 }, () => ({ x: rnd(0, W), y: rnd(0, 50) }));
    s.st.forEach(q => px(c, '#8ab', q.x, q.y, 1, 1));
    const hor = 62;
    c.strokeStyle = '#35e8ff'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, hor); c.lineTo(W, hor); c.stroke();
    glow(c, '#35e8ff', 3);
    c.beginPath();
    const peaks = [[0, hor], [18, 48], [36, 56], [58, 34], [80, 52], [102, 28], [124, 50], [142, 40], [160, hor]];
    poly(c, peaks, false); c.strokeStyle = '#35e8ff'; c.stroke(); noGlow(c);
    // tank
    const tx = 80 + Math.sin(t * .7) * 10, ty = 86, ang = Math.sin(t * .5) * .4;
    glow(c, '#7dff4a', 4); c.strokeStyle = '#7dff4a'; c.lineWidth = 1.4;
    c.strokeRect(tx - 10, ty - 5, 20, 10);
    c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.cos(ang - Math.PI / 2) * 16, ty + Math.sin(ang - Math.PI / 2) * 10); c.stroke();
    noGlow(c);
    // radar blip
    px(c, '#ff3d6e', 12 + (t * 20) % 30, 14, 2, 2);
    c.strokeStyle = '#ff3d6e'; c.strokeRect(8, 8, 28, 16);
    label(c, t, 'PUSH START', '#ff3d6e');
  };

  /* ---------- GLOOM RAIDERS ---------- */
  A.GloomRaiders = (c, t, s) => {
    c.fillStyle = '#0a0210'; c.fillRect(0, 0, W, H);
    // brick corridor
    c.fillStyle = '#1a0a16'; c.fillRect(0, 0, 22, H); c.fillRect(W - 22, 0, 22, H);
    c.strokeStyle = '#3a1828';
    for (let y = 0; y < H; y += 10) { c.strokeRect(0, y, 22, 10); c.strokeRect(W - 22, y, 22, 10); }
    // floor tiles
    for (let y = 20; y < 110; y += 14) for (let x = 26; x < 134; x += 14) { c.strokeStyle = 'rgba(255,61,216,.15)'; c.strokeRect(x, y, 13, 13); }
    const heroes = [
      { col: '#ff3b4e', x: 48, y: 70 },
      { col: '#3d8bff', x: 70, y: 78 },
      { col: '#ffd23d', x: 92, y: 68 },
      { col: '#3dff8b', x: 114, y: 80 }
    ];
    for (const h of heroes) {
      const bob = Math.sin(t * 4 + h.x) * 2;
      glow(c, h.col, 5); px(c, h.col, h.x - 3, h.y - 10 + bob, 6, 6); px(c, h.col, h.x - 4, h.y - 4 + bob, 8, 10); noGlow(c);
    }
    // wisp
    const wx = 80 + Math.cos(t * 1.2) * 40, wy = 40 + Math.sin(t * 1.6) * 12;
    glow(c, '#c9a0ff', 8); c.fillStyle = '#e8d6ff'; c.beginPath(); c.arc(wx, wy, 4, 0, TAU); c.fill(); noGlow(c);
    // shot
    px(c, '#fff', 70 + ((t * 40) % 50), 74, 3, 2);
    label(c, t, 'PUSH START', '#ff3dd8');
  };

  /* ---------- SKIDFIRE ---------- */
  A.Skidfire = (c, t, s) => {
    c.fillStyle = '#070b14'; c.fillRect(0, 0, W, H);
    // track ribbon
    c.save();
    c.translate(80, 58); c.rotate(-0.25);
    c.fillStyle = '#1a2430'; c.fillRect(-90, -16, 200, 32);
    c.strokeStyle = '#20e0ff'; c.lineWidth = 2; c.strokeRect(-90, -16, 200, 32);
    c.setLineDash([8, 8]); c.strokeStyle = '#ffd21f'; c.lineWidth = 1; c.beginPath(); c.moveTo(-90, 0); c.lineTo(110, 0); c.stroke(); c.setLineDash([]);
    // car
    const cx = -20 + Math.sin(t * 2.2) * 50, cy = Math.sin(t * 4) * 4;
    glow(c, '#ff2e88', 6); c.fillStyle = '#ff2e88';
    c.beginPath(); c.roundRect(cx - 10, cy - 5, 20, 10, 2); c.fill();
    px(c, '#20e0ff', cx - 7, cy - 3, 3, 2); px(c, '#20e0ff', cx + 4, cy - 3, 3, 2); noGlow(c);
    c.restore();
    // palm / neon posts
    for (let i = 0; i < 4; i++) { const x = 18 + i * 42; px(c, '#20e0ff', x, 18, 2, 14); px(c, '#ff2e88', x - 3, 16, 8, 3); }
    label(c, t, 'PUSH START', '#20e0ff');
  };

  /* ---------- BLOCKFALL ---------- */
  A.Blockfall = (c, t, s) => {
    c.fillStyle = '#02030a'; c.fillRect(0, 0, W, H);
    const COLS = 10, ROWS = 16, BW = 8, BH = 6, ox = 40, oy = 8;
    const pal = ['#ff3b55', '#3d6bff', '#ff9a2e', '#ffe23d', '#ff4fd8', '#38e8ff', '#3dff7a'];
    if (!s.grid) {
      s.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
      for (let y = 10; y < ROWS; y++) for (let x = 0; x < COLS; x++) if (Math.random() < 0.55 + (y - 10) * 0.08) s.grid[y][x] = 1 + (x + y) % 7;
      s.grid[11][4] = s.grid[12][3] = s.grid[12][4] = s.grid[12][5] = 0; // a little well
    }
    // well
    c.strokeStyle = '#38e8ff'; c.lineWidth = 1; c.strokeRect(ox - 1.5, oy - 1.5, COLS * BW + 3, ROWS * BH + 3);
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const v = s.grid[y][x]; if (!v) continue;
      px(c, pal[v - 1], ox + x * BW + 1, oy + y * BH + 1, BW - 2, BH - 2);
    }
    // falling T piece
    const fy = ((t * 22) % 70);
    const fx = 4;
    const cells = [[0, 0], [-1, 0], [1, 0], [0, 1]];
    glow(c, '#38e8ff', 6);
    for (const [dx, dy] of cells) px(c, '#38e8ff', ox + (fx + dx) * BW + 1, oy + fy + dy * BH + 1, BW - 2, BH - 2);
    noGlow(c);
    // next box
    px(c, '#101018', 126, 16, 28, 28); c.strokeStyle = '#ff4fd8'; c.strokeRect(126.5, 16.5, 27, 27);
    px(c, '#ff4fd8', 134, 24, 6, 6); px(c, '#ff4fd8', 140, 24, 6, 6); px(c, '#ff4fd8', 134, 30, 6, 6); px(c, '#ff4fd8', 140, 30, 6, 6);
    label(c, t, 'PUSH START', '#38e8ff');
  };

  /* ---------- MIDNIGHT RUN ---------- */
  A.MidnightRun = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#02040c'); g.addColorStop(.48, '#3a1560'); g.addColorStop(.5, '#1a2a4a'); g.addColorStop(1, '#0a1018');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // stars
    if (!s.st) s.st = Array.from({ length: 28 }, () => ({ x: rnd(0, W), y: rnd(0, 54), z: rnd(.2, 1) }));
    for (const q of s.st) px(c, q.z > .7 ? '#fff' : '#8ab', q.x, q.y, 1, 1);
    const hz = 58;
    // road trapezoid
    c.fillStyle = '#0a1018'; poly(c, [[54, hz], [106, hz], [150, H], [10, H]]); c.fill();
    glow(c, '#3ee7ff', 4); c.strokeStyle = '#3ee7ff'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(54, hz); c.lineTo(10, H); c.moveTo(106, hz); c.lineTo(150, H); c.stroke(); noGlow(c);
    // center dashes
    c.strokeStyle = '#ffe46a'; c.lineWidth = 1; c.setLineDash([6, 8]); c.lineDashOffset = -((t * 60) % 14);
    c.beginPath(); c.moveTo(80, hz + 2); c.lineTo(80, H); c.stroke(); c.setLineDash([]);
    // glowing posts receding
    for (let i = 0; i < 8; i++) {
      const d = ((i / 8) + (t * 0.35) % 1) % 1;
      const y = hz + d * d * (H - hz);
      const w = 26 + d * 60;
      const hgt = 3 + d * 16;
      glow(c, i % 2 ? '#c86bff' : '#9cf6ff', 5);
      px(c, '#9cf6ff', 80 - w, y - hgt, 2, hgt);
      px(c, '#fff', 80 - w, y - hgt - 2, 3, 3);
      px(c, '#c86bff', 80 + w, y - hgt, 2, hgt);
      px(c, '#fff', 80 + w - 1, y - hgt - 2, 3, 3);
      noGlow(c);
    }
    // hood
    c.fillStyle = '#0b0d14'; poly(c, [[0, 104], [30, 96], [130, 96], [160, 104], [160, 120], [0, 120]]); c.fill();
    c.strokeStyle = '#3ee7ff'; c.lineWidth = 1; c.beginPath(); c.moveTo(30, 96); c.lineTo(130, 96); c.stroke();
    // wheel
    const wx = 80 + Math.sin(t * 1.4) * 8;
    c.strokeStyle = '#ff4ad2'; c.beginPath(); c.arc(wx, 112, 8, 0, TAU); c.stroke();
    px(c, '#3ee7ff', wx - 1, 108, 2, 8);
    label(c, t, 'PUSH START', '#3ee7ff');
  };

  /* ---------- BURROW BLITZ ---------- */
  A.BurrowBlitz = (c, t, s) => {
    const layers = ['#3a0a50', '#1a2048', '#05301f', '#4a2a10'];
    for (let i = 0; i < 4; i++) { px(c, layers[i], 0, 8 + i * 26, W, 28); }
    px(c, '#05041a', 0, 0, W, 10);
    // dug tunnels
    const tun = (x0, y0, x1, y1) => { c.strokeStyle = '#1a1020'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    tun(20, 20, 70, 20); tun(70, 20, 70, 55); tun(70, 55, 120, 55); tun(40, 55, 40, 90); tun(40, 90, 110, 90);
    // dirt flecks
    c.fillStyle = '#0006'; for (let i = 0; i < 20; i++) px(c, '#0005', (i * 37) % W, 16 + (i * 19) % 100, 2, 2);
    // glomp enemy
    const gx = 108 + Math.sin(t * 2) * 4, gy = 54;
    glow(c, '#ff5ad2', 6); c.fillStyle = '#ff5ad2'; c.beginPath(); c.arc(gx, gy, 7, 0, TAU); c.fill();
    px(c, '#fff', gx - 3, gy - 2, 2, 2); px(c, '#fff', gx + 1, gy - 2, 2, 2); noGlow(c);
    // cinderling
    const cx0 = 40 + Math.sin(t * 1.3) * 3, cy0 = 88;
    glow(c, '#ff8a3c', 5); px(c, '#ff8a3c', cx0 - 5, cy0 - 4, 10, 8); px(c, '#ffd24a', cx0 - 1, cy0 - 1, 2, 2); noGlow(c);
    if (Math.floor(t * 6) % 2) { glow(c, '#ff8a3c', 6); px(c, '#ffe45a', cx0 + 6, cy0 - 1, 8, 2); noGlow(c); }
    // boro the mole
    const mx = 70 + ((t * 18) % 50) - 10, my = 20;
    glow(c, '#7affea', 5); px(c, '#7affea', mx - 4, my - 5, 8, 7); px(c, '#ffe45a', mx - 2, my - 8, 5, 3);
    px(c, '#fff', mx - 2, my - 3, 2, 2); px(c, '#fff', mx + 1, my - 3, 2, 2); noGlow(c);
    // hose / pump
    if (Math.sin(t * 6) > 0) { c.strokeStyle = '#7affb4'; c.lineWidth = 2; c.beginPath(); c.moveTo(mx + 5, my); c.lineTo(gx - 8, gy); c.stroke(); }
    label(c, t, 'PUSH START', '#7affea');
  };

  /* ---------- NEON INVASION ---------- */
  A.NeonInvasion = (c, t, s) => {
    c.fillStyle = '#040812'; c.fillRect(0, 0, W, H);
    if (!s.st) s.st = Array.from({ length: 30 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.2, .8) }));
    for (const q of s.st) { q.y += q.z * .4; if (q.y > H) q.y = 0; px(c, '#445', q.x, q.y, 1, 1); }
    const inv = (x, y, col, typ, fl) => {
      glow(c, col, 3); c.fillStyle = col;
      if (typ === 0) { px(c, col, x - 4, y - 2, 8, 3); px(c, col, x - 2, y - 4, 4, 2); px(c, col, x - 5, y + 1, 2, 2); px(c, col, x + 3, y + 1, 2, 2); }
      else if (typ === 1) { px(c, col, x - 5, y - 2, 10, 4); px(c, col, x - 3, y - 4, 2, 2); px(c, col, x + 1, y - 4, 2, 2); px(c, col, x - 4, y + 2, 2, fl ? 3 : 1); px(c, col, x + 2, y + 2, 2, fl ? 3 : 1); }
      else { px(c, col, x - 6, y - 1, 12, 3); px(c, col, x - 3, y - 4, 6, 3); px(c, col, x - 5, y + 2, 3, 2); px(c, col, x + 2, y + 2, 3, 2); }
      px(c, '#041018', x - 2, y - 1, 1, 1); px(c, '#041018', x + 1, y - 1, 1, 1);
      noGlow(c);
    };
    const cols = ['#ff4fd8', '#7dffea', '#ffe23d'];
    const ox = Math.sin(t * .7) * 10, fl = Math.floor(t * 4) % 2;
    for (let r = 0; r < 4; r++) for (let i = 0; i < 8; i++) {
      if (r === 2 && i === 5 && ((t * 0.55) % 5) < 2.2) continue;
      inv(22 + ox + i * 16, 22 + r * 13 + Math.sin(t * 2 + i) * 1, cols[r % 3], r % 3, fl);
    }
    // diving alien
    const u = (t * 0.55) % 5;
    if (u < 2.2) {
      const dx = Math.sin(u * 6) * 22, dy = u * 40;
      inv(22 + ox + 5 * 16 + dx, 22 + 2 * 13 + dy, '#ff4fd8', 0, fl);
    }
    // saucer
    const sx = ((t * 28) % 200) - 20;
    glow(c, '#ffd23d', 6); px(c, '#ffd23d', sx - 7, 8, 14, 3); px(c, '#ffe23d', sx - 4, 6, 8, 2); noGlow(c);
    // bunkers
    for (let i = 0; i < 3; i++) { const bx = 30 + i * 48; px(c, '#3dff7a', bx, 86, 16, 8); px(c, '#040812', bx + 5, 90, 6, 4); }
    // cannon
    const cx = 80 + Math.sin(t * 1.15) * 48;
    glow(c, '#7dffea', 5); px(c, '#7dffea', cx - 6, 102, 12, 5); px(c, '#7dffea', cx - 1, 98, 2, 5); noGlow(c);
    const sh = (t * 1.8) % 1; px(c, '#fff', cx, 96 - sh * 72, 1, 5);
    label(c, t, 'PUSH START', '#7dffea');
  };

  /* ---------- FROSTFIRE ---------- */
  A.Frostfire = (c, t, s) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#061018'); g.addColorStop(.45, '#0a2040'); g.addColorStop(1, '#1a0e14');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // aurora
    glow(c, '#3dff9e', 8);
    c.strokeStyle = '#3dff9e'; c.lineWidth = 2; c.globalAlpha = 0.45;
    c.beginPath(); c.moveTo(0, 22 + Math.sin(t) * 4);
    for (let x = 0; x <= W; x += 8) c.lineTo(x, 22 + Math.sin(t * 1.2 + x * 0.08) * 7);
    c.stroke(); c.globalAlpha = 1; noGlow(c);
    // snow
    if (!s.fl) s.fl = Array.from({ length: 24 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.4, 1.2) }));
    for (const f of s.fl) { f.y += f.z * 0.8; f.x += Math.sin(t + f.y) * 0.2; if (f.y > H) { f.y = 0; f.x = rnd(0, W); } px(c, '#e8f8ff', f.x, f.y, 1, 1); }
    // icy path
    c.strokeStyle = '#9fd8ff'; c.lineWidth = 8; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-4, 48); c.lineTo(50, 48); c.lineTo(50, 78); c.lineTo(140, 78); c.stroke();
    c.strokeStyle = '#3dd8ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-4, 48); c.lineTo(50, 48); c.lineTo(50, 78); c.lineTo(140, 78); c.stroke();
    // frost towers
    const towers = [[28, 40], [62, 70], [100, 70]];
    for (const [tx, ty] of towers) {
      glow(c, '#3dd8ff', 6); px(c, '#7fe8ff', tx - 3, ty - 10, 6, 10); px(c, '#bff4ff', tx - 2, ty - 14, 4, 4);
      c.strokeStyle = '#3dd8ff'; c.beginPath(); c.arc(tx, ty - 6, 7, 0, TAU); c.stroke(); noGlow(c);
    }
    // scorchlings on the path
    for (let i = 0; i < 4; i++) {
      const u = ((t * 22 + i * 36) % 200);
      let x, y;
      if (u < 54) { x = u; y = 48; } else if (u < 84) { x = 50; y = 48 + (u - 54); } else { x = 50 + (u - 84); y = 78; }
      glow(c, '#ff6a1a', 4); c.fillStyle = '#ff7a1a'; c.beginPath(); c.arc(x, y, 3.5, 0, TAU); c.fill();
      px(c, '#ffd23d', x - 1, y - 1, 2, 2); noGlow(c);
    }
    // sleigh flyover
    const sx = ((t * 40) % 200) - 20, sy = 18 + Math.sin(t * 3) * 3;
    glow(c, '#ffd23d', 6); px(c, '#ffd23d', sx, sy, 12, 4); px(c, '#fff', sx + 10, sy - 2, 3, 3);
    px(c, '#ff4a6e', sx + 2, sy - 5, 2, 5); noGlow(c);
    // ice palace / goal
    glow(c, '#bff4ff', 6); px(c, '#9fd8ff', 138, 62, 16, 22); px(c, '#e8f8ff', 142, 56, 8, 8); px(c, '#3dd8ff', 144, 50, 4, 8); noGlow(c);
    label(c, t, 'PUSH START', '#3dd8ff');
  };

  /* ---------- ELF STRIKE ---------- */
  A.ElfStrike = (c, t, s) => {
    c.fillStyle = '#071018'; c.fillRect(0, 0, W, H);
    // candy-cane gutters
    for (let y = 0; y < H; y += 8) {
      px(c, (Math.floor(y / 8 + t * 3) % 2) ? '#ff2d55' : '#fff', 18, y, 8, 6);
      px(c, (Math.floor(y / 8 + t * 3) % 2) ? '#fff' : '#ff2d55', 134, y, 8, 6);
    }
    // icy lane
    const lane = c.createLinearGradient(0, 0, 0, H);
    lane.addColorStop(0, '#0b2a3a'); lane.addColorStop(1, '#123848');
    c.fillStyle = lane; c.fillRect(28, 0, 104, H);
    c.strokeStyle = '#38f0ff'; c.globalAlpha = 0.55; c.lineWidth = 1;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(40 + i * 20, 0); c.lineTo(40 + i * 20, H); c.stroke(); }
    c.globalAlpha = 1;
    // snow
    if (!s.fl) s.fl = Array.from({ length: 18 }, () => ({ x: rnd(28, 132), y: rnd(0, H), z: rnd(.3, 1) }));
    for (const f of s.fl) { f.y += f.z; if (f.y > H) { f.y = 0; f.x = rnd(28, 132); } px(c, '#e8f8ff', f.x, f.y, 1, 1); }

    const cycle = t % 5.2;
    // elf pins in a triangle at the far end
    const pins = [[80, 18], [72, 26], [88, 26], [64, 34], [80, 34], [96, 34]];
    const hit = cycle > 2.6;
    const scatter = hit ? Math.min(1, (cycle - 2.6) / 0.7) : 0;
    pins.forEach((p0, i) => {
      const dir = (i % 2 ? 1 : -1);
      const x = p0[0] + dir * scatter * (10 + i * 3);
      const y = p0[1] - scatter * (4 + (i % 3) * 3) + scatter * scatter * 10;
      c.save(); c.translate(x, y); c.rotate(scatter * dir * 1.4);
      glow(c, '#22c55e', 4);
      px(c, '#f8fafc', -2, -6, 4, 7);          // body
      px(c, '#22c55e', -3, -1, 6, 4);          // elf suit
      px(c, '#ff2d55', -3, -8, 6, 3);          // hat
      px(c, '#fde047', 1, -9, 2, 2);           // pom
      px(c, '#111', -1, -4, 1, 1); px(c, '#111', 1, -4, 1, 1);
      noGlow(c); c.restore();
    });

    // glowing ball rolling up the lane
    let by, bx;
    if (cycle < 2.6) {
      const u = cycle / 2.6;
      by = 108 - u * 82;
      bx = 80 + Math.sin(u * 6) * 10 * (1 - u);
    } else {
      by = 26; bx = 80;
    }
    if (cycle < 3.4) {
      glow(c, '#38f0ff', 8);
      c.fillStyle = '#1b1b28'; c.beginPath(); c.arc(bx, by, 6, 0, TAU); c.fill();
      c.strokeStyle = '#38f0ff'; c.lineWidth = 1.5; c.stroke();
      px(c, '#fde047', bx - 2, by - 1, 2, 2); px(c, '#fde047', bx + 1, by + 1, 2, 2);
      noGlow(c);
    }

    // STRIKE! flash
    if (hit && cycle < 4.4 && Math.floor(t * 8) % 2 === 0) {
      glow(c, '#fde047', 10);
      c.font = 'bold 16px "Courier New", monospace'; c.textAlign = 'center';
      c.fillStyle = '#fde047'; c.fillText('STRIKE!', 80, 62);
      noGlow(c);
    }
    // santa at the foul line
    px(c, '#ff2d55', 74, 104, 12, 8); px(c, '#fff', 76, 100, 8, 5); px(c, '#fde047', 79, 98, 2, 2);
    label(c, t, 'PUSH START', '#38f0ff');
  };

  /* ---------- STARLANCE ---------- */
  A.Starlance = (c, t, s) => {
    c.fillStyle = '#000208'; c.fillRect(0, 0, W, H);
    if (!s.st) s.st = Array.from({ length: 40 }, () => ({ x: rnd(0, W), y: rnd(0, H), z: rnd(.2, 1) }));
    for (const q of s.st) {
      q.x += (q.x - 80) * 0.012 * q.z; q.y += (q.y - 52) * 0.012 * q.z;
      if (q.x < 0 || q.x > W || q.y < 0 || q.y > H) { q.x = 80 + rnd(-30, 30); q.y = 52 + rnd(-22, 22); }
      px(c, q.z > .7 ? '#bfe6ff' : '#5f7fa8', q.x, q.y, 1, 1);
    }
    // wireframe moon
    const mx = 122, my = 30, mr = 20;
    glow(c, '#7fd8ff', 5); c.strokeStyle = '#7fd8ff'; c.lineWidth = 1;
    c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.stroke();
    for (const k of [-.6, -.2, .2, .6]) { c.beginPath(); c.ellipse(mx, my + k * mr, mr * Math.sqrt(1 - k * k), mr * .22, 0, 0, TAU); c.stroke(); }
    for (const k of [-.5, 0, .5]) { c.beginPath(); c.ellipse(mx + k * mr, my, mr * .22, mr * Math.sqrt(1 - k * k), 0, 0, TAU); c.stroke(); }
    noGlow(c);
    px(c, '#ffffff', mx - 6, my - 4, 3, 3);
    // approaching razorwing fighter
    const u = (t * .45) % 1, sc = .3 + u * 1.6;
    const fx = 52 + Math.sin(t * .9) * 14 + u * 10, fy = 40 + Math.cos(t * .7) * 8;
    glow(c, '#59ff8a', 5); c.strokeStyle = '#59ff8a'; c.lineWidth = 1;
    c.save(); c.translate(fx, fy); c.scale(sc, sc);
    poly(c, [[0, -8], [4, 4], [14, 9], [8, -1], [3, 1], [0, 5], [-3, 1], [-8, -1], [-14, 9], [-4, 4]]); c.stroke();
    c.restore(); noGlow(c);
    // fireball toward viewer
    const fu = (t * .8) % 1, fbx = fx + (80 - fx) * fu, fby = fy + (100 - fy) * fu;
    glow(c, '#ff8a2a', 6); c.fillStyle = '#ffd34a'; c.beginPath(); c.arc(fbx, fby, 1 + fu * 3, 0, TAU); c.fill(); noGlow(c);
    // cockpit frame + crosshair
    glow(c, '#3ff8ff', 4); c.strokeStyle = '#3ff8ff'; c.lineWidth = 1;
    c.beginPath(); c.moveTo(0, 92); c.lineTo(22, 80); c.moveTo(W, 92); c.lineTo(W - 22, 80); c.stroke();
    const cx = 80 + Math.sin(t * 1.3) * 18, cy = 56 + Math.cos(t * 1.1) * 10;
    c.beginPath(); c.moveTo(cx - 7, cy); c.lineTo(cx - 2, cy); c.moveTo(cx + 2, cy); c.lineTo(cx + 7, cy);
    c.moveTo(cx, cy - 7); c.lineTo(cx, cy - 2); c.moveTo(cx, cy + 2); c.lineTo(cx, cy + 7); c.stroke();
    if (Math.floor(t * 5) % 2) { px(c, '#ff4fd8', 30, 112, 2, 2); px(c, '#ff4fd8', W - 32, 112, 2, 2);
      c.strokeStyle = '#ff4fd8'; c.beginPath(); c.moveTo(31, 112); c.lineTo(cx, cy); c.moveTo(W - 31, 112); c.lineTo(cx, cy); c.stroke(); }
    // shields
    for (let i = 0; i < 6; i++) px(c, i < 5 ? '#3ff8ff' : '#1a3a55', 62 + i * 6, 5, 4, 3);
    noGlow(c);
    label(c, t, 'PUSH START', '#3ff8ff');
  };

  /* ---------- pinball helpers ---------- */
  function pinField(c, top, bot, edge) {          // tapered playfield outline
    c.beginPath(); c.moveTo(34, 4); c.lineTo(126, 4); c.lineTo(130, 70); c.lineTo(112, 100); c.lineTo(48, 100); c.lineTo(30, 70); c.closePath();
    c.fillStyle = top; c.fill(); c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke();
  }
  function flippers(c, t, col, lOn, rOn) {
    glow(c, col, 4); c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
    const la = lOn ? -0.45 : 0.5, ra = rOn ? Math.PI + 0.45 : Math.PI - 0.5;
    c.beginPath(); c.moveTo(54, 94); c.lineTo(54 + Math.cos(la) * 16, 94 + Math.sin(la) * 16); c.stroke();
    c.beginPath(); c.moveTo(106, 94); c.lineTo(106 + Math.cos(ra) * 16, 94 + Math.sin(ra) * 16); c.stroke();
    noGlow(c);
  }

  /* ---------- KRAKEN DEEP ---------- */
  A.KrakenDeep = (c, t, s) => {
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#031a2e'); bg.addColorStop(1, '#010610');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    if (!s.bub) s.bub = Array.from({ length: 16 }, () => ({ x: rnd(0, W), y: rnd(0, H), r: rnd(.6, 1.6), v: rnd(.15, .45) }));
    for (const b of s.bub) { b.y -= b.v; if (b.y < 0) { b.y = H; b.x = rnd(0, W); } c.strokeStyle = 'rgba(120,255,240,.35)'; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); }
    pinField(c, '#05243a', '#0a4a5e', '#2ef2e0');
    // kraken at the top of the table
    const kx = 80, ky = 22 + Math.sin(t * 1.5) * 1.5;
    glow(c, '#d86bff', 6); c.fillStyle = '#a23fd6';
    c.beginPath(); c.ellipse(kx, ky, 11, 9, 0, 0, TAU); c.fill();
    c.strokeStyle = '#d86bff'; c.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const x0 = kx - 10 + i * 4; c.beginPath(); c.moveTo(x0, ky + 6); c.quadraticCurveTo(x0 + Math.sin(t * 3 + i) * 4, ky + 12, x0 + Math.cos(t * 2 + i) * 5, ky + 16); c.stroke(); }
    px(c, '#7fffe8', kx - 5, ky - 2, 3, 3); px(c, '#7fffe8', kx + 2, ky - 2, 3, 3);
    noGlow(c);
    // bumpers
    const bump = [[58, 48], [102, 48], [80, 60]];
    const cyc = t % 4.8;
    bump.forEach((b, i) => {
      const lit = Math.abs(cyc - (1.2 + i * .55)) < .18;
      glow(c, lit ? '#fff' : '#2ef2e0', lit ? 10 : 4); c.strokeStyle = lit ? '#ffffff' : '#2ef2e0'; c.lineWidth = 2;
      c.beginPath(); c.arc(b[0], b[1], 5, 0, TAU); c.stroke(); c.fillStyle = lit ? '#bffff6' : '#0b3a4a'; c.fill(); noGlow(c);
    });
    // ball path: plunge up the right lane, bounce bumpers, fall to flippers, flip back up
    let bx, by, lOn = false, rOn = false;
    if (cyc < 0.9) { const u = cyc / .9; bx = 122; by = 96 - u * 84; }
    else if (cyc < 1.2) { const u = (cyc - .9) / .3; bx = 122 - u * 20; by = 12 + u * 30; }
    else if (cyc < 1.75) { const u = (cyc - 1.2) / .55; bx = 102 - u * 44; by = 42 + Math.sin(u * Math.PI) * -6 + u * 6; }
    else if (cyc < 2.3) { const u = (cyc - 1.75) / .55; bx = 58 + u * 22; by = 48 + u * 12; }
    else if (cyc < 3.3) { const u = (cyc - 2.3) / 1; bx = 80 - u * 18; by = 60 + u * 32; }
    else if (cyc < 3.5) { bx = 62; by = 92; lOn = true; }
    else { const u = Math.min(1, (cyc - 3.5) / 1.1); bx = 62 + u * 30; by = 92 - Math.sin(u * Math.PI) * 50; lOn = u < .15; }
    flippers(c, t, '#ff7ad9', lOn, rOn);
    glow(c, '#eaffff', 7); c.fillStyle = '#f4ffff'; c.beginPath(); c.arc(bx, by, 2.6, 0, TAU); c.fill(); noGlow(c);
    // plunger
    px(c, '#2ef2e0', 120, 98, 5, 2);
    label(c, t, 'PUSH START', '#2ef2e0');
  };

  /* ---------- ERIC LEONARD ORCHESTRA ---------- */
  A.EricLeonardOrchestra = (c, t, s) => {
    c.fillStyle = '#0b0726'; c.fillRect(0, 0, W, H);
    // logo brush stripes
    c.save(); c.globalAlpha = .55;
    c.fillStyle = '#1f8fd1'; c.beginPath(); c.moveTo(96, 0); c.lineTo(130, 0); c.lineTo(40, H); c.lineTo(6, H); c.closePath(); c.fill();
    c.fillStyle = '#f2efe2'; c.beginPath(); c.moveTo(132, 0); c.lineTo(146, 0); c.lineTo(56, H); c.lineTo(42, H); c.closePath(); c.fill();
    c.fillStyle = '#8e3fc4'; c.beginPath(); c.moveTo(148, 0); c.lineTo(W, 0); c.lineTo(W, 40); c.lineTo(70, H); c.lineTo(58, H); c.closePath(); c.fill();
    c.restore();
    if (!s.stars) s.stars = Array.from({ length: 22 }, () => ({ x: rnd(0, W), y: rnd(0, H), p: rnd(0, TAU) }));
    for (const q of s.stars) { const a = .4 + .6 * Math.abs(Math.sin(t * 2 + q.p)); c.globalAlpha = a; px(c, '#fff', q.x, q.y, 1, 1); } c.globalAlpha = 1;
    pinField(c, 'rgba(14,10,50,.92)', 'rgba(30,18,70,.92)', '#3aa0ff');
    // saucer badge
    const sx = 80, sy = 26;
    glow(c, '#ffd23f', 5); c.strokeStyle = '#f2efe2'; c.lineWidth = 1.5; c.beginPath(); c.arc(sx, sy, 15, 0, TAU); c.stroke();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(sx, sy - 1, 8, Math.PI, TAU); c.fill();
    c.fillStyle = '#c9d6ea'; c.beginPath(); c.ellipse(sx, sy + 1, 14, 3.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#2b4f8a'; c.beginPath(); c.ellipse(sx, sy + 2.5, 9, 2.2, 0, 0, TAU); c.fill();
    c.fillStyle = '#1a2f66'; c.beginPath(); c.arc(sx, sy - 3, 4, Math.PI, TAU); c.fill();
    noGlow(c);
    // musical notes drifting up
    for (let i = 0; i < 3; i++) {
      const u = ((t * .35) + i / 3) % 1, nx = 44 + i * 36 + Math.sin(u * 6 + i) * 4, ny = 92 - u * 50;
      c.globalAlpha = 1 - u * .6; glow(c, '#ffd23f', 4); c.fillStyle = '#ffd23f';
      c.beginPath(); c.ellipse(nx, ny, 2, 1.5, -.3, 0, TAU); c.fill(); px(c, '#ffd23f', nx + 1.5, ny - 7, 1, 7); noGlow(c);
    }
    c.globalAlpha = 1;
    // targets
    for (let i = 0; i < 4; i++) { const lit = Math.floor(t * 3) % 4 === i; px(c, lit ? '#ffd23f' : '#6b5aa8', 56 + i * 13, 50, 8, 3); }
    const cyc = t % 4.6;
    let bx, by, lOn = false, rOn = false;
    if (cyc < 0.9) { const u = cyc / .9; bx = 122; by = 96 - u * 84; }
    else if (cyc < 1.4) { const u = (cyc - .9) / .5; bx = 122 - u * 36; by = 12 + u * 34; }
    else if (cyc < 2.2) { const u = (cyc - 1.4) / .8; bx = 86 - u * 24; by = 46 + u * 44; }
    else if (cyc < 2.45) { bx = 62; by = 90; lOn = true; }
    else if (cyc < 3.4) { const u = (cyc - 2.45) / .95; bx = 62 + u * 40; by = 90 - Math.sin(u * Math.PI) * 40; lOn = u < .15; }
    else if (cyc < 3.65) { bx = 102; by = 90; rOn = true; }
    else { const u = Math.min(1, (cyc - 3.65) / .95); bx = 102 - u * 30; by = 90 - Math.sin(u * Math.PI) * 46; rOn = u < .15; }
    flippers(c, t, '#ffd23f', lOn, rOn);
    glow(c, '#fff', 7); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(bx, by, 2.6, 0, TAU); c.fill(); noGlow(c);
    px(c, '#3aa0ff', 120, 98, 5, 2);
    label(c, t, 'PUSH START', '#ffd23f');
  };

  /* ---------- HAUNTED DRIVE-IN ---------- */
  A.HauntedDriveIn = (c, t, s) => {
    const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#120a26'); sky.addColorStop(1, '#05030a');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    if (!s.st) s.st = Array.from({ length: 18 }, () => ({ x: rnd(0, W), y: rnd(0, 50), p: rnd(0, TAU) }));
    for (const q of s.st) { c.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 1.7 + q.p)); px(c, '#fff', q.x, q.y, 1, 1); } c.globalAlpha = 1;
    pinField(c, '#160f2a', '#22143a', '#ff3b3b');
    // marquee bulbs around the top of the table
    for (let i = 0; i < 12; i++) { const on = (Math.floor(t * 6) + i) % 3 === 0; px(c, on ? '#ffe9a8' : '#5a4a30', 38 + i * 7.6, 7, 2, 2); }
    // drive-in screen with a flying saucer and beam
    px(c, '#d8d2c0', 50, 14, 60, 26); px(c, '#0d1a2a', 52, 16, 56, 22);
    const ux = 80 + Math.sin(t * .8) * 12, uy = 24 + Math.sin(t * 2.1) * 1.5;
    c.fillStyle = 'rgba(125,255,106,.25)'; c.beginPath(); c.moveTo(ux - 3, uy + 2); c.lineTo(ux + 3, uy + 2); c.lineTo(ux + 9, 38); c.lineTo(ux - 9, 38); c.closePath(); c.fill();
    glow(c, '#7dff6a', 5); c.fillStyle = '#9aa7b8'; c.beginPath(); c.ellipse(ux, uy + 1, 9, 2.6, 0, 0, TAU); c.fill();
    c.fillStyle = '#7dff6a'; c.beginPath(); c.arc(ux, uy - 1, 3.5, Math.PI, TAU); c.fill(); noGlow(c);
    // swamp creature on the left, giant robot on the right
    const bob = Math.sin(t * 2) * 1;
    px(c, '#3f9a3a', 40, 48 + bob, 9, 12); px(c, '#5fc454', 42, 44 + bob, 6, 5); px(c, '#ff3b3b', 43, 46 + bob, 1, 1); px(c, '#ff3b3b', 46, 46 + bob, 1, 1);
    px(c, '#8a8f9c', 112, 46 - bob, 10, 14); px(c, '#aab0bd', 114, 41 - bob, 6, 5); px(c, '#ff3b3b', 115, 43 - bob, 1, 1); px(c, '#ff3b3b', 118, 43 - bob, 1, 1);
    px(c, '#6d7280', 108, 49 - bob, 4, 2); px(c, '#6d7280', 122, 49 - bob, 4, 2);
    // popcorn bucket
    px(c, '#ff3b3b', 74, 66, 12, 12); for (let i = 0; i < 3; i++) px(c, '#fff', 77 + i * 3, 66, 1, 12);
    for (let i = 0; i < 4; i++) { c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(76 + i * 3, 65, 2, 0, TAU); c.fill(); }
    const cyc = t % 4.8;
    let bx, by, lOn = false, rOn = false;
    if (cyc < 0.9) { const u = cyc / .9; bx = 122; by = 96 - u * 84; }
    else if (cyc < 1.4) { const u = (cyc - .9) / .5; bx = 122 - u * 40; by = 12 + u * 30; }
    else if (cyc < 2.0) { const u = (cyc - 1.4) / .6; bx = 82 - u * 30; by = 42 + u * 8; }
    else if (cyc < 3.0) { const u = (cyc - 2.0) / 1; bx = 52 + u * 10; by = 50 + u * 42; }
    else if (cyc < 3.25) { bx = 62; by = 92; lOn = true; }
    else if (cyc < 4.1) { const u = (cyc - 3.25) / .85; bx = 62 + u * 40; by = 92 - Math.sin(u * Math.PI) * 34; lOn = u < .15; }
    else if (cyc < 4.3) { bx = 102; by = 90; rOn = true; }
    else { const u = Math.min(1, (cyc - 4.3) / .5); bx = 102 - u * 10; by = 90 - Math.sin(u * Math.PI) * 30; rOn = u < .2; }
    flippers(c, t, '#ffe9a8', lOn, rOn);
    glow(c, '#fff', 7); c.fillStyle = '#f8f8ff'; c.beginPath(); c.arc(bx, by, 2.6, 0, TAU); c.fill(); noGlow(c);
    px(c, '#7dff6a', 120, 98, 5, 2);
    label(c, t, 'PUSH START', '#ff5a5a');
  };

  /* ---------- PEDALBOARD INFERNO ---------- */
  A.PedalboardInferno = (c, t, s) => {
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1a0704'); bg.addColorStop(1, '#070202');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    pinField(c, '#1e0b06', '#2a1008', '#ff6a1a');
    // flames licking up the sides
    for (let i = 0; i < 9; i++) {
      const x = 36 + i * 11, hgt = 8 + Math.abs(Math.sin(t * 5 + i * 1.3)) * 10;
      c.fillStyle = i % 2 ? 'rgba(255,106,26,.55)' : 'rgba(255,225,74,.5)';
      c.beginPath(); c.moveTo(x - 4, 99); c.quadraticCurveTo(x - 2, 99 - hgt * .6, x + Math.sin(t * 7 + i) * 2, 99 - hgt); c.quadraticCurveTo(x + 3, 99 - hgt * .5, x + 4, 99); c.closePath(); c.fill();
    }
    // EEL amp head at the top
    px(c, '#1b1b1f', 58, 10, 44, 16); c.strokeStyle = '#c9a24a'; c.lineWidth = 1; c.strokeRect(58.5, 10.5, 43, 15);
    for (let i = 0; i < 5; i++) { px(c, '#0c0c0e', 62 + i * 8, 20, 4, 4); px(c, '#ffe14a', 63 + i * 8, 21, 2, 1); }
    glow(c, '#ff6a1a', 5); c.font = 'bold 7px "Courier New", monospace'; c.textAlign = 'center'; c.fillStyle = '#ffb347'; c.fillText('EEL', 80, 18); noGlow(c);
    // stompbox bumpers
    const boxes = [[56, 40, '#ff3b3b'], [104, 40, '#3bd1ff'], [80, 56, '#7dff4a']];
    const cyc = t % 4.8;
    boxes.forEach((b, i) => {
      const lit = Math.abs(cyc - (1.3 + i * .5)) < .18;
      glow(c, b[2], lit ? 10 : 3); c.fillStyle = lit ? '#fff' : b[2]; c.fillRect(b[0] - 5, b[1] - 4, 10, 8);
      px(c, '#111', b[0] - 1, b[1] - 1, 2, 2); noGlow(c);
    });
    // guitar neck down the middle-left
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(44, 30); c.lineTo(50, 84); c.stroke();
    c.strokeStyle = '#e8dcc0'; c.lineWidth = .5; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(45 + k * 1.2, 32 + k * 10); c.lineTo(46 + k * 1.2, 42 + k * 10); c.stroke(); }
    // EELPEDALS plate
    px(c, '#2a2a30', 62, 72, 36, 7); c.font = 'bold 5px "Courier New", monospace'; c.fillStyle = '#ffe14a'; c.textAlign = 'center'; c.fillText('EELPEDALS', 80, 77.5);
    let bx, by, lOn = false, rOn = false;
    if (cyc < 0.9) { const u = cyc / .9; bx = 122; by = 96 - u * 84; }
    else if (cyc < 1.3) { const u = (cyc - .9) / .4; bx = 122 - u * 18; by = 12 + u * 28; }
    else if (cyc < 1.8) { const u = (cyc - 1.3) / .5; bx = 104 - u * 48; by = 40 + Math.sin(u * Math.PI) * -5; }
    else if (cyc < 2.3) { const u = (cyc - 1.8) / .5; bx = 56 + u * 24; by = 40 + u * 16; }
    else if (cyc < 3.3) { const u = (cyc - 2.3) / 1; bx = 80 - u * 18; by = 56 + u * 36; }
    else if (cyc < 3.5) { bx = 62; by = 92; lOn = true; }
    else { const u = Math.min(1, (cyc - 3.5) / 1.1); bx = 62 + u * 34; by = 92 - Math.sin(u * Math.PI) * 52; lOn = u < .15; }
    flippers(c, t, '#ffe14a', lOn, rOn);
    glow(c, '#fff', 7); c.fillStyle = '#fff6e0'; c.beginPath(); c.arc(bx, by, 2.6, 0, TAU); c.fill(); noGlow(c);
    px(c, '#ff6a1a', 120, 98, 5, 2);
    label(c, t, 'PUSH START', '#ff8a3a');
  };

  /* ---------- LANTERN LOOT ---------- */
  function lanternBag(c, x, y) {
    x = Math.round(x); y = Math.round(y);
    glow(c, '#ffcf4a', 4);
    px(c, '#ffcf4a', x - 2, y - 8, 5, 2);
    px(c, '#c98a20', x - 1, y - 6, 3, 2);
    px(c, '#ffcf4a', x - 3, y - 4, 7, 1);
    px(c, '#ffcf4a', x - 4, y - 3, 9, 3);
    c.shadowBlur = 0;
    px(c, '#5a3410', x, y - 3, 1, 3);
  }
  A.LanternLoot = (c, t) => {
    c.fillStyle = '#0d0820'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 18; i++) px(c, i % 3 ? '#2b2450' : '#5a4c86', (i * 37 + 11) % 160, (i * 7) % 17, 1, 1);
    const floors = [22, 50, 78, 106];
    // ladders
    [[38, 0], [124, 0], [76, 1], [20, 1], [116, 2], [48, 2]].forEach(([x, l]) => {
      const y0 = floors[l], y1 = floors[l + 1];
      glow(c, '#ff9f43', 2); px(c, '#b87a32', x - 4, y0, 1, y1 - y0); px(c, '#b87a32', x + 4, y0, 1, y1 - y0);
      for (let y = y0 + 3; y < y1; y += 5) px(c, '#b87a32', x - 4, y, 9, 1);
    });
    // elevator
    px(c, '#3b2d70', 98, 22, 1, 84); px(c, '#3b2d70', 106, 22, 1, 84);
    const ey = 64 + Math.sin(t * 1.2) * 38;
    glow(c, '#4ffcff', 5); px(c, '#4ffcff', 95, ey, 15, 2);
    floors.forEach((y, i) => {
      glow(c, i ? '#ff4fd8' : '#4ffcff', 4);
      const col = i ? '#d94ac4' : '#4ffcff';
      px(c, col, 0, y, 94, 2); px(c, col, 110, y, 50, 2);
    });
    lanternBag(c, 14, 49); lanternBag(c, 144, 77); lanternBag(c, 66, 105);

    // patrolling guard
    const gx = Math.round(140 - ((t * 13) % 110)), gy = 49;
    glow(c, '#ff3d6a', 4);
    px(c, '#ff4f7a', gx - 4, gy - 13, 8, 3);
    px(c, '#ffd6c0', gx - 3, gy - 10, 6, 3);
    px(c, '#ff3d6a', gx - 4, gy - 7, 8, 5);
    noGlow(c); px(c, '#ff3d6a', gx - 4, gy - 2, 2, 2); px(c, '#ff3d6a', gx + 2, gy - 2, 2, 2);

    // miner with headlamp
    const phase = (t * 16) % 220, dir = phase < 110 ? 1 : -1;
    const mx = Math.round(24 + (dir > 0 ? phase : 220 - phase) * 1.0), my = 77;
    const beam = c.createLinearGradient(mx, my, mx + dir * 48, my);
    beam.addColorStop(0, 'rgba(255,235,150,.38)'); beam.addColorStop(1, 'rgba(255,235,150,0)');
    c.fillStyle = beam; poly(c, [[mx + dir * 4, my - 13], [mx + dir * 48, my - 24], [mx + dir * 48, my + 1]]); c.fill();
    glow(c, '#ffcf4a', 4);
    px(c, '#ffe14a', mx - 4, my - 15, 8, 3);
    px(c, '#ffffff', mx + (dir > 0 ? 3 : -4), my - 14, 2, 2);
    px(c, '#ffd6a8', mx - 3, my - 12, 6, 4);
    px(c, '#ff4fd8', mx - 4, my - 8, 8, 5);
    noGlow(c);
    const step = Math.floor(t * 8) % 2;
    px(c, '#4ffcff', mx - 3 - step, my - 3, 2, 3); px(c, '#4ffcff', mx + 1 + step, my - 3, 2, 3);
    lanternBag(c, mx - dir * 8, my - 1);

    // wheelbarrow on the surface
    glow(c, '#ff8a3a', 3); c.fillStyle = '#ff8a3a';
    poly(c, [[136, 15], [148, 15], [146, 20], [138, 20]]); c.fill();
    noGlow(c); px(c, '#ddd', 144, 20, 2, 2);

    c.font = 'bold 8px "Courier New", monospace'; c.textAlign = 'left'; c.fillStyle = '#ffcf4a'; c.fillText('1P 001500', 5, 12);
    label(c, t, 'PUSH START', '#ffcf4a');
  };

  window.ARCADE_ATTRACT = { W, H, draw: A };
})();
