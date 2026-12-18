/* ============================== entrada ============================== */
const KEYS = {}, PRESSED = {}, TOUCH = { dx: 0, dy: 0 }, TAP = { x: 0, y: 0 };
const isTyping = e => e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');
addEventListener('keydown', e => {
  if (isTyping(e)) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'Slash', 'Backslash', 'Comma', 'Period'].includes(e.code)) e.preventDefault();
  if (!KEYS[e.code]) PRESSED[e.code] = true;
  KEYS[e.code] = true; audioInit();
});
addEventListener('keyup', e => { KEYS[e.code] = false; });
addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; });
const jp = (...c) => c.some(k => PRESSED[k]);
const kd = (...c) => c.some(k => KEYS[k]);
// Teclas: jogador 1 (WASD) e jogador 2 (setas)
const MAPS = [
  { l: ['KeyA'], r: ['KeyD'], u: ['KeyW'], d: ['KeyS'], atk: ['KeyJ', 'KeyZ', 'Space'], jump: ['KeyK', 'KeyX'], sp: ['KeyL', 'KeyC'], swap: ['KeyQ', 'KeyE', 'Tab'], ok: ['KeyJ', 'KeyZ', 'Space', 'Enter'] },
  { l: ['ArrowLeft'], r: ['ArrowRight'], u: ['ArrowUp'], d: ['ArrowDown'], atk: ['Comma', 'Numpad1'], jump: ['Period', 'Numpad2'], sp: ['Slash', 'Numpad3'], swap: ['ShiftRight', 'Numpad0', 'Backslash'], ok: ['Comma', 'Numpad1', 'Slash'] }
];
function mapFor(slot) {
  const m = MAPS[slot];
  if (slot === 0 && G.players === 1) return Object.assign({}, m, { l: m.l.concat('ArrowLeft'), r: m.r.concat('ArrowRight'), u: m.u.concat('ArrowUp'), d: m.d.concat('ArrowDown') });
  return m;
}
// Controles (gamepad): 1º controle = jogador 1, 2º = jogador 2 (no modo 1 jogador, qualquer um)
const GP = [{ mx: 0, my: 0 }, { mx: 0, my: 0 }], gpPrev = [{}, {}];
function pollPads() {
  let list = [];
  try { const pads = navigator.getGamepads ? navigator.getGamepads() : []; for (const p of pads) if (p && p.connected) list.push(p); } catch (e) { }
  for (let s = 0; s < 2; s++) {
    const p = list[s] || (G.players === 1 && s === 0 ? list[0] : null);
    const st = { mx: 0, my: 0, atk: false, jump: false, sp: false, swap: false, start: false, ok: false };
    if (p && (G.players === 2 || s === 0)) {
      const b = i => p.buttons[i] && p.buttons[i].pressed;
      let mx = p.axes[0] || 0, my = p.axes[1] || 0; if (Math.abs(mx) < .4) mx = 0; if (Math.abs(my) < .4) my = 0;
      if (b(14)) mx = -1; if (b(15)) mx = 1; if (b(12)) my = -1; if (b(13)) my = 1;
      const cur = { atk: b(2) || b(5), jump: b(0), sp: b(1) || b(3), swap: b(4), start: b(9) };
      for (const k in cur) { if (cur[k] && !gpPrev[s][k]) st[k] = true; gpPrev[s][k] = cur[k]; }
      st.mx = mx; st.my = my; st.ok = st.jump || st.atk || st.start;
    }
    GP[s] = st;
  }
}
function readInput(slot) {
  const m = mapFor(slot), g = GP[slot] || {}, t = slot === 0 ? TOUCH : { dx: 0, dy: 0 }, tb = slot === 0;
  const mx = (kd(...m.r) || g.mx > .4 || t.dx > .35 ? 1 : 0) - (kd(...m.l) || g.mx < -.4 || t.dx < -.35 ? 1 : 0);
  const my = (kd(...m.d) || g.my > .4 || t.dy > .35 ? 1 : 0) - (kd(...m.u) || g.my < -.4 || t.dy < -.35 ? 1 : 0);
  return {
    mx, my,
    atk: jp(...m.atk) || !!g.atk || (tb && !!PRESSED.t_atk),
    jump: jp(...m.jump) || !!g.jump || (tb && !!PRESSED.t_jump),
    sp: jp(...m.sp) || !!g.sp || (tb && !!PRESSED.t_sp),
    swap: jp(...m.swap) || !!g.swap || (tb && !!PRESSED.t_swap),
    face: 0
  };
}
function confirmPressed() { return jp('Enter', 'Space', 'KeyJ', 'KeyZ', 'Comma') || !!PRESSED.tap || !!GP[0].ok || !!GP[1].ok; }

// ---------- controles de toque ----------
(function setupTouch() {
  const touchEl = document.getElementById('touch');
  const pad = document.getElementById('pad'), knob = document.getElementById('knob');
  let padId = null;
  function showTouch() { touchEl.classList.remove('hidden'); document.body.classList.add('istouch'); }
  if (matchMedia('(pointer:coarse)').matches) showTouch();
  addEventListener('touchstart', showTouch, { passive: true, once: true });
  function padMove(e) {
    const r = pad.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2);
    const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
    TOUCH.dx = dx; TOUCH.dy = dy;
    knob.style.transform = `translate(${dx * r.width * .28}px,${dy * r.height * .28}px)`;
  }
  pad.addEventListener('pointerdown', e => { padId = e.pointerId; pad.setPointerCapture(e.pointerId); padMove(e); audioInit(); e.preventDefault(); });
  pad.addEventListener('pointermove', e => { if (e.pointerId === padId) padMove(e); });
  const padEnd = e => { if (e.pointerId === padId) { padId = null; TOUCH.dx = TOUCH.dy = 0; knob.style.transform = ''; } };
  pad.addEventListener('pointerup', padEnd); pad.addEventListener('pointercancel', padEnd);
  document.querySelectorAll('[data-b]').forEach(b => {
    const k = 't_' + b.dataset.b;
    b.addEventListener('pointerdown', e => { PRESSED[k] = true; b.classList.add('on'); audioInit(); e.preventDefault(); });
    const up = () => b.classList.remove('on');
    b.addEventListener('pointerup', up); b.addEventListener('pointerleave', up); b.addEventListener('pointercancel', up);
  });
  document.getElementById('pauseB').addEventListener('pointerdown', e => { PRESSED.KeyP = true; audioInit(); e.preventDefault(); });
  document.getElementById('muteB').addEventListener('pointerdown', e => { PRESSED.KeyM = true; audioInit(); e.preventDefault(); });
  cv.addEventListener('pointerdown', e => {
    const r = cv.getBoundingClientRect(); TAP.x = (e.clientX - r.left) / r.width * W; TAP.y = (e.clientY - r.top) / r.height * H;
    PRESSED.tap = true; audioInit(); try { window.focus(); } catch (er) { }
  });
  function resize() {
    const iw = innerWidth, ih = innerHeight; let w, h;
    if (iw / ih > 16 / 9) { h = ih; w = h * 16 / 9; } else { w = iw; h = w * 9 / 16; }
    const portrait = ih > iw;
    cv.style.width = w + 'px'; cv.style.height = h + 'px';
    cv.style.left = (iw - w) / 2 + 'px'; cv.style.top = (portrait ? 0 : (ih - h) / 2) + 'px';
    document.body.classList.toggle('portrait', portrait);
    if (window.placeNameBox) window.placeNameBox();
  }
  addEventListener('resize', resize); resize();
})();

/* ============================ cenários ============================ */
function makeBG(th) {
  const sky = mkCanvas(W, 300), far = mkCanvas(1600, 300), mid = mkCanvas(1600, 300), floor = mkCanvas(400, 190);
  const c = sky.getContext('2d');
  const grad = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; };
  const circ = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  let seed = th * 977; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const fg = far.getContext('2d'), mg = mid.getContext('2d'), fl = floor.getContext('2d');
  const FY = 270;
  if (th === 1) {
    grad(c, 0, 300, [[0, '#4fa8ff'], [1, '#d6f2ff']]); c.fillRect(0, 0, W, 300);
    circ(c, 640, 70, 60, 'rgba(255,245,170,.25)'); circ(c, 640, 70, 34, '#fff6b0');
    c.fillStyle = 'rgba(255,255,255,.92)';
    [[120, 70, 1], [330, 110, .8], [520, 50, 1.1], [720, 140, .7]].forEach(([x, y, s]) => { [[0, 0, 30], [26, -10, 26], [52, 0, 30], [24, 8, 26]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }); });
    let x = 0; while (x < 1600) { const w = 50 + R() * 70, h = 70 + R() * 110; fg.fillStyle = '#9ec0e0'; fg.fillRect(x, 275 - h, w, h); fg.fillStyle = '#b6d3ee'; for (let yy = 275 - h + 10; yy < 262; yy += 20) for (let xx = x + 8; xx < x + w - 8; xx += 16) fg.fillRect(xx, yy, 8, 10); x += w + 4; }
    for (let k = 0; k < 4; k++) {
      const o = k * 400;
      mg.fillStyle = '#7a5230'; mg.fillRect(o + 62, 200, 12, 80); circ(mg, o + 68, 180, 44, '#3d9c4c'); circ(mg, o + 40, 200, 30, '#47b158'); circ(mg, o + 98, 200, 30, '#47b158'); circ(mg, o + 68, 160, 28, '#58c46a');
      mg.fillStyle = '#6b6f80'; mg.fillRect(o + 300, 160, 6, 120); mg.fillStyle = '#2f3345'; mg.fillRect(o + 290, 150, 26, 12); circ(mg, o + 303, 166, 9, '#fff7b0');
      mg.fillStyle = '#8a5a34'; mg.fillRect(o + 170, 238, 70, 8); mg.fillRect(o + 170, 218, 70, 8); mg.fillRect(o + 176, 246, 6, 30); mg.fillRect(o + 228, 246, 6, 30);
    }
    grad(fl, 0, 190, [[0, '#6fcf7e'], [.09, '#5cb96b'], [.1, '#c9c6d6'], [1, '#a6a3b6']]); fl.fillRect(0, 0, 400, 190);
    fl.fillStyle = 'rgba(0,0,0,.08)'; for (let y = 50; y < 190; y += 45) fl.fillRect(0, y, 400, 2); for (let x = 0; x < 400; x += 100) fl.fillRect(x, 18, 2, 172);
    fl.fillStyle = 'rgba(0,0,0,.18)'; fl.fillRect(0, 17, 400, 3);
  } else if (th === 2) {
    grad(c, 0, 300, [[0, '#35276b'], [.45, '#d1578a'], [.8, '#ffae6b'], [1, '#ffd89a']]); c.fillRect(0, 0, W, 300);
    circ(c, 540, 235, 70, 'rgba(255,200,120,.3)'); circ(c, 540, 235, 44, '#ffe2a0');
    c.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 24; i++) c.fillRect(R() * W, R() * 120, 2, 2);
    let x = 0; while (x < 1600) { const w = 50 + R() * 80, h = 60 + R() * 120; fg.fillStyle = '#4b2e78'; fg.fillRect(x, 275 - h, w, h); fg.fillStyle = '#ffd36b'; for (let yy = 275 - h + 10; yy < 262; yy += 22) for (let xx = x + 8; xx < x + w - 8; xx += 18) if (R() > .45) fg.fillRect(xx, yy, 7, 9); x += w + 3; }
    for (let k = 0; k < 4; k++) {
      const o = k * 400;
      mg.strokeStyle = '#2b1a3e'; mg.lineWidth = 2; mg.beginPath(); mg.moveTo(o, 90); mg.quadraticCurveTo(o + 100, 140, o + 200, 90); mg.quadraticCurveTo(o + 300, 140, o + 400, 90); mg.stroke();
      for (let i = 0; i < 9; i++) { const t = i / 8, bx = o + t * 200, by = 90 + Math.sin(t * Math.PI) * 25; circ(mg, bx + 0, by + 6, 8, 'rgba(255,220,120,.35)'); circ(mg, bx, by + 6, 4, '#fff0a8'); const t2 = i / 8, bx2 = o + 200 + t2 * 200, by2 = 90 + Math.sin(t2 * Math.PI) * 25; circ(mg, bx2, by2 + 6, 8, 'rgba(255,220,120,.35)'); circ(mg, bx2, by2 + 6, 4, '#ffd0a0'); }
      mg.fillStyle = '#2b1a3e'; mg.fillRect(o + 70, 150, 8, 126); [[-30, 150, 0.8], [-14, 138, 1], [10, 134, 1], [30, 150, .8]].forEach(([dx, dy, s]) => { mg.beginPath(); mg.ellipse(o + 74 + dx * 1.3, dy, 34 * s, 8, dx * .02, 0, 7); mg.fill(); });
      mg.fillStyle = '#7a3b5e'; mg.beginPath(); mg.moveTo(o + 230, 200); mg.lineTo(o + 330, 200); mg.lineTo(o + 280, 168); mg.closePath(); mg.fill(); mg.fillStyle = '#3a2338'; mg.fillRect(o + 278, 200, 4, 76); mg.fillStyle = '#c0556f'; mg.fillRect(o + 250, 236, 60, 6);
    }
    grad(fl, 0, 190, [[0, '#8d4f6f'], [.1, '#c98b6a'], [1, '#a86a52']]); fl.fillStyle = fl.fillStyle; fl.fillRect(0, 0, 400, 190);
    fl.fillStyle = 'rgba(60,20,30,.18)'; for (let y = 30; y < 190; y += 30) fl.fillRect(0, y, 400, 2); for (let y = 0, r = 0; y < 190; y += 30, r++) for (let x = (r % 2) * 50; x < 400; x += 100) fl.fillRect(x, y, 2, 30);
  } else if (th === 3) {
    grad(c, 0, 300, [[0, '#9fd3ff'], [.6, '#fff0f6'], [1, '#ffe3ee']]); c.fillRect(0, 0, W, 300);
    c.fillStyle = 'rgba(255,255,255,.95)'; [[100, 60, 1], [360, 100, .8], [600, 55, 1.1]].forEach(([x, y, s]) => { [[0, 0, 28], [24, -10, 24], [48, 0, 28]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill(); }); });
    fg.fillStyle = '#b9e3b5'; fg.beginPath(); fg.moveTo(0, 275); for (let x = 0; x <= 1600; x += 40) fg.lineTo(x, 215 + Math.sin(x / 1600 * Math.PI * 4) * 22); fg.lineTo(1600, 275); fg.fill();
    [260, 1060].forEach(x => { fg.fillStyle = '#f4efe6'; fg.fillRect(x, 150, 90, 125); fg.fillRect(x + 30, 100, 30, 50); fg.fillStyle = '#c9695f'; fg.beginPath(); fg.moveTo(x - 8, 150); fg.lineTo(x + 45, 100); fg.lineTo(x + 98, 150); fg.fill(); fg.beginPath(); fg.moveTo(x + 24, 100); fg.lineTo(x + 45, 60); fg.lineTo(x + 66, 100); fg.fill(); fg.fillStyle = '#ffd36b'; fg.fillRect(x + 43, 40, 4, 22); fg.fillRect(x + 37, 46, 16, 4); fg.fillStyle = '#6a8bb8'; fg.fillRect(x + 36, 200, 18, 75); fg.fillRect(x + 12, 170, 12, 22); fg.fillRect(x + 66, 170, 12, 22); });
    for (let k = 0; k < 4; k++) {
      const o = k * 400;
      mg.fillStyle = '#fff'; mg.fillRect(o + 90, 120, 14, 156); mg.fillRect(o + 296, 120, 14, 156); mg.strokeStyle = '#d9d2d6'; mg.lineWidth = 2; mg.strokeRect(o + 90, 120, 14, 156); mg.strokeRect(o + 296, 120, 14, 156);
      for (let i = 0; i <= 22; i++) { const a = Math.PI + i / 22 * Math.PI; const px = o + 200 + Math.cos(a) * 105, py = 130 + Math.sin(a) * 85; circ(mg, px, py, 10 + (i % 3) * 2, i % 2 ? '#ff9db8' : '#fff'); circ(mg, px + 4, py + 5, 6, '#7fcf8a'); circ(mg, px, py, 3, '#ffd96b'); }
      [[o + 30, 100, '#ff7aa5'], [o + 46, 112, '#7ac8ff'], [o + 350, 98, '#ffd96b'], [o + 366, 112, '#ff7aa5']].forEach(([bx, by, col]) => { mg.strokeStyle = '#999'; mg.lineWidth = 1; mg.beginPath(); mg.moveTo(bx, by + 18); mg.lineTo(bx + 4, 240); mg.stroke(); mg.fillStyle = col; mg.beginPath(); mg.ellipse(bx, by, 11, 15, 0, 0, 7); mg.fill(); });
    }
    grad(fl, 0, 190, [[0, '#d9cfbf'], [.1, '#efe4d2'], [1, '#e2d3bd']]); fl.fillRect(0, 0, 400, 190);
    fl.fillStyle = '#b8283a'; fl.fillRect(0, 36, 400, 126); fl.fillStyle = '#e7bf55'; fl.fillRect(0, 34, 400, 3); fl.fillRect(0, 161, 400, 3);
    fl.fillStyle = 'rgba(255,255,255,.07)'; for (let x = 0; x < 400; x += 50) fl.fillRect(x, 36, 25, 126);
  } else if (th === 4) {
    grad(c, 0, 300, [[0, '#060924'], [1, '#26337a']]); c.fillRect(0, 0, W, 300);
    c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.globalAlpha = .4 + R() * .6; c.fillRect(R() * W, R() * 200, 2, 2); } c.globalAlpha = 1;
    circ(c, 650, 80, 52, 'rgba(255,255,220,.15)'); circ(c, 650, 80, 30, '#fff9d6'); circ(c, 640, 72, 6, '#e6dfb0'); circ(c, 662, 90, 8, '#e6dfb0'); circ(c, 660, 68, 4, '#e6dfb0');
    let x = 0; while (x < 1600) { const w = 50 + R() * 80, h = 70 + R() * 130; fg.fillStyle = '#10194d'; fg.fillRect(x, 275 - h, w, h); fg.fillStyle = '#ffd96b'; for (let yy = 275 - h + 10; yy < 262; yy += 20) for (let xx = x + 8; xx < x + w - 8; xx += 16) if (R() > .55) fg.fillRect(xx, yy, 7, 9); x += w + 3; }
    fg.fillStyle = '#e9eef7'; fg.fillRect(1180, 120, 170, 155); fg.fillStyle = '#d33b4d'; fg.fillRect(1255, 134, 20, 56); fg.fillRect(1237, 152, 56, 20); fg.fillStyle = '#31407a'; fg.fillRect(1240, 220, 50, 55);
    fg.font = 'bold 13px sans-serif'; fg.textAlign = 'center'; fg.fillStyle = '#31407a'; fg.fillText('MATERNIDADE', 1265, 207);
    for (let k = 0; k < 4; k++) {
      const o = k * 400; mg.fillStyle = '#2a2f55'; mg.fillRect(o + 150, 130, 8, 146);
      const gl = mg.createRadialGradient(o + 154, 126, 2, o + 154, 126, 80); gl.addColorStop(0, 'rgba(255,230,150,.7)'); gl.addColorStop(1, 'rgba(255,230,150,0)'); mg.fillStyle = gl; mg.fillRect(o + 70, 50, 170, 170);
      mg.fillStyle = '#2a2f55'; mg.fillRect(o + 140, 122, 28, 8); circ(mg, o + 154, 128, 7, '#fff3b0');
      mg.fillStyle = '#1a1f40'; mg.fillRect(o + 330, 220, 50, 56); mg.fillStyle = '#ffd96b'; mg.fillRect(o + 338, 230, 14, 14); mg.fillRect(o + 358, 230, 14, 14);
    }
    grad(fl, 0, 190, [[0, '#59607a'], [.1, '#7c839d'], [.11, '#383b4d'], [1, '#2c2f3e']]); fl.fillRect(0, 0, 400, 190);
    fl.fillStyle = 'rgba(0,0,0,.35)'; fl.fillRect(0, 18, 400, 3);
    fl.fillStyle = '#e8e8d8'; for (let x = 0; x < 400; x += 100) fl.fillRect(x + 10, 108, 60, 5);
    fl.fillStyle = 'rgba(255,255,255,.12)'; fl.fillRect(0, 60, 400, 2); fl.fillRect(0, 176, 400, 2);
  } else {
    grad(c, 0, 300, [[0, '#ffe9b8'], [1, '#ffdca0']]); c.fillRect(0, 0, W, 300);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let x = 0; x < W; x += 40) c.fillRect(x, 0, 20, 300);
    c.fillStyle = 'rgba(240,120,150,.25)'; for (let y = 20; y < 270; y += 50) for (let x = (y % 100 ? 20 : 0); x < W; x += 40) { c.beginPath(); c.arc(x + 10, y, 5, 0, 7); c.fill(); }
    for (let k = 0; k < 4; k++) {
      const o = k * 400;
      fg.fillStyle = '#7a5a3a'; fg.fillRect(o + 70, 60, 150, 126); fg.fillStyle = '#ff9f6b'; const gr = fg.createLinearGradient(0, 70, 0, 176); gr.addColorStop(0, '#ffb86b'); gr.addColorStop(1, '#ff7aa0'); fg.fillStyle = gr; fg.fillRect(80, 70, 0, 0); fg.fillRect(o + 80, 70, 130, 106);
      circ(fg, o + 160, 150, 22, '#fff1a8'); fg.fillStyle = '#7a5a3a'; fg.fillRect(o + 143, 70, 4, 106); fg.fillRect(o + 80, 120, 130, 4);
      fg.fillStyle = '#e6607a'; fg.beginPath(); fg.moveTo(o + 58, 56); fg.lineTo(o + 98, 56); fg.quadraticCurveTo(o + 90, 130, o + 70, 190); fg.lineTo(o + 52, 190); fg.fill(); fg.beginPath(); fg.moveTo(o + 232, 56); fg.lineTo(o + 192, 56); fg.quadraticCurveTo(o + 200, 130, o + 220, 190); fg.lineTo(o + 238, 190); fg.fill();
      fg.fillStyle = '#a56d3f'; fg.fillRect(o + 280, 170, 100, 8); fg.fillRect(o + 280, 120, 100, 8); [['#5aa9e6', 286, 130], ['#ff8fa3', 330, 132], ['#ffd34d', 350, 135]].forEach(([col, x, y]) => { fg.fillStyle = col; fg.fillRect(o + x, y, 26, 38); fg.fillStyle = '#fff'; fg.fillRect(o + x + 4, y + 4, 18, 18); });
      fg.fillStyle = '#5aa9e6'; fg.fillRect(o + 290, 90, 24, 28); fg.fillStyle = '#ff9db8'; fg.fillRect(o + 330, 96, 24, 22);
      mg.fillStyle = '#3f6fb5'; rrect2(mg, o + 40, 206, 170, 68, 14); mg.fillStyle = '#4a82d0'; rrect2(mg, o + 40, 190, 170, 40, 14); mg.fillStyle = '#2f5a98'; rrect2(mg, o + 28, 206, 26, 70, 10); rrect2(mg, o + 196, 206, 26, 70, 10);
      mg.fillStyle = '#ff7a7a'; mg.fillRect(o + 280, 250, 26, 26); mg.fillStyle = '#7ac8ff'; mg.fillRect(o + 308, 250, 26, 26); mg.fillStyle = '#ffd34d'; mg.fillRect(o + 294, 224, 26, 26);
      mg.fillStyle = '#fff'; mg.font = 'bold 14px sans-serif'; mg.textAlign = 'center'; mg.fillText('A', o + 293, 270); mg.fillText('B', o + 321, 270); mg.fillText('C', o + 307, 244);
      mg.fillStyle = '#8c5a3c'; mg.fillRect(o + 352, 246, 20, 30); circ(mg, o + 362, 232, 22, '#4fb064'); circ(mg, o + 346, 242, 14, '#5fc474'); circ(mg, o + 378, 244, 14, '#5fc474');
    }
    grad(fl, 0, 190, [[0, '#b9773f'], [1, '#cf9159']]); fl.fillRect(0, 0, 400, 190);
    fl.fillStyle = 'rgba(70,35,10,.28)'; for (let y = 0; y < 190; y += 24) fl.fillRect(0, y, 400, 2); for (let y = 0, r = 0; y < 190; y += 24, r++) for (let x = (r % 3) * 60; x < 400; x += 180) fl.fillRect(x, y, 2, 24);
    fl.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 8; y < 190; y += 48) fl.fillRect(0, y, 400, 6);
    fl.fillStyle = 'rgba(0,0,0,.2)'; fl.fillRect(0, 0, 400, 4);
  }
  return { sky, far, mid, floor, th };
}
function rrect2(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); g.fill(); }
function drawPhotoBG(im, camx, span) {
  const s = Math.max(H / im.height, (W * 1.35) / im.width), dw = im.width * s, dh = im.height * s, range = dw - W;
  const f = span > W ? clamp(camx / (span - W), 0, 1) : (Math.sin(camx * .004) + 1) / 2;
  ctx.drawImage(im, -range * f, (H - dh) / 2, dw, dh);
  let g = ctx.createLinearGradient(0, FLOOR_Y - 30, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)');
  ctx.fillStyle = g; ctx.fillRect(0, FLOOR_Y - 30, W, H - FLOOR_Y + 30);
  g = ctx.createLinearGradient(0, 0, 0, 100); g.addColorStop(0, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 100);
  ctx.fillStyle = 'rgba(255,255,255,.10)'; const o = span > 0 ? -(camx % 100) : 0;
  for (let x = o; x < W; x += 100) ctx.fillRect(Math.round(x), FLOOR_Y + 8, 2, H - FLOOR_Y);
}
function drawBG(bg, camx, span) {
  if (!bg) { ctx.fillStyle = '#111'; ctx.fillRect(0, 0, W, H); return; }
  if (PHOTO[bg.th]) { drawPhotoBG(PHOTO[bg.th], camx, span || 0); return; }
  ctx.drawImage(bg.sky, 0, 0);
  const par = (img, f) => { const w = img.width; let o = -((camx * f) % w); for (let x = o; x < W; x += w) ctx.drawImage(img, Math.round(x), 0); };
  par(bg.far, bg.th === 5 ? .5 : .25); par(bg.mid, bg.th === 5 ? .8 : .6);
  const o = -(camx % 400);
  for (let x = o; x < W; x += 400) ctx.drawImage(bg.floor, Math.round(x), FLOOR_Y);
}
