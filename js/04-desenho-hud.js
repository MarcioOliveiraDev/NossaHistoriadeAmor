/* ============================ desenho: inimigos ============================ */
const INK = '#14122b';
const OC = mkCanvas(340, 340), OCX = OC.getContext('2d');
function OLN(w) { ctx.lineWidth = w || 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; }
function ell(x, y, rx, ry, fill, rot) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); ctx.fillStyle = fill; ctx.fill(); OLN(); ctx.stroke(); }
function cir(x, y, r, fill) { ell(x, y, r, r, fill); }
function poly(pts, fill) { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); OLN(); ctx.stroke(); }
function limb(x1, y1, x2, y2, w, col) { ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = w + 4; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
function angryEye(x, y, r, side, look, mode) {
  if (mode === 'x') { OLN(3); ctx.beginPath(); ctx.moveTo(x - r * .7, y - r * .7); ctx.lineTo(x + r * .7, y + r * .7); ctx.moveTo(x + r * .7, y - r * .7); ctx.lineTo(x - r * .7, y + r * .7); ctx.stroke(); return; }
  cir(x, y, r, '#fff'); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + look, y + 1, r * .48, 0, 7); ctx.fill();
  OLN(3.5); ctx.beginPath(); ctx.moveTo(x + side * r * 1.3, y - r * 1.8); ctx.lineTo(x - side * r * 1.2, y - r * .6); ctx.stroke();
}
function zigMouth(x, y, w) { OLN(3); ctx.beginPath(); ctx.moveTo(x - w, y); for (let i = 1; i <= 4; i++) ctx.lineTo(x - w + (2 * w) * i / 4, y + (i % 2 ? 5 : 0)); ctx.stroke(); }

function drawCreature(e) {
  const T = ET[e.type], c = e.col, d = e.dark, rx = T.rx, ry = T.ry, lh = T.legH;
  const moving = e.moving && e.state === 'walk', ph = e.walkPh;
  const bob = moving ? Math.abs(Math.sin(ph)) * 3 : 0, sw = moving ? Math.sin(ph) * 7 : 0;
  const ko = e.state === 'hurt' || isDownish(e);
  // pernas
  for (const s of [-1, 1]) { ctx.fillStyle = d; ctx.beginPath(); ctx.rect(s * rx * .42 - 6 + s * sw, -lh, 12, lh + 1); ctx.fill(); OLN(); ctx.stroke(); }
  ctx.save(); ctx.translate(0, -lh);
  let lean = 0, fist = 0;
  if (e.state === 'windup') { lean = -.3 * Math.min(1, e.t / .3); fist = -1; }
  else if (e.state === 'strike') { lean = .32; fist = 1; }
  else if (e.state === 'recover') lean = .1;
  else if (e.state === 'throw') fist = -2;
  ctx.rotate(lean);
  const cy = -ry + 4 - bob;
  // braço de trás
  limb(-rx * .6, cy - 2, -rx - 6, cy + 8 + Math.sin(ph) * 2, 6, d);
  if (e.type === 'B') { ctx.beginPath(); ctx.rect(-rx, cy - ry, rx * 2, ry * 2); ctx.fillStyle = c; rrect(-rx, cy - ry, rx * 2, ry * 2, 14); ctx.fill(); OLN(); ctx.stroke(); ctx.fillStyle = d; ctx.fillRect(-rx + 4, cy - ry * .5, rx * 2 - 8, 6); OLN(2); ctx.strokeRect(-rx + 4, cy - ry * .5, rx * 2 - 8, 6); }
  else ell(0, cy, rx, ry, c);
  // chifres / topete
  if (e.type === 'B') { poly([[-rx * .7, cy - ry + 4], [-rx * .55, cy - ry - 16], [-rx * .25, cy - ry + 2]], '#fff'); poly([[rx * .7, cy - ry + 4], [rx * .55, cy - ry - 16], [rx * .25, cy - ry + 2]], '#fff'); }
  else if (e.type === 't') { poly([[-6, cy - ry + 2], [0, cy - ry - 14], [6, cy - ry + 2]], d); }
  else { ctx.fillStyle = d; ctx.beginPath(); ctx.arc(0, cy - ry + 3, 7, Math.PI, 0); ctx.fill(); OLN(2.5); ctx.stroke(); }
  // marca na barriga
  txt(e.mark, -rx * .25, cy + ry * .55, e.mark.length > 2 ? 11 : 15, d, 'center', 'rgba(255,255,255,.0)');
  // rosto
  const ey = cy - ry * .25, ex1 = -rx * .05, ex2 = rx * .5;
  if (ko) { angryEye(ex1, ey, 5.5, -1, 0, 'x'); angryEye(ex2, ey, 5.5, 1, 0, 'x'); ctx.beginPath(); OLN(3); ctx.arc(rx * .22, ey + 14, 5, Math.PI, 0); ctx.stroke(); }
  else { angryEye(ex1, ey, 6, -1, 2.4); angryEye(ex2, ey, 6, 1, 2.4); zigMouth(rx * .24, ey + 14, 8); }
  // braço da frente
  let fx = rx * .8, fy = cy + ry * .35;
  if (fist === 1) { fx = rx + 24; fy = cy - ry * .1; } else if (fist === -1) { fx = -rx * .2; fy = cy - ry - 12; } else if (fist === -2) { fx = rx * .1; fy = cy - ry - 26; }
  else { fy += Math.sin(ph + 1) * 2; }
  const ar = T.arm || 8;
  limb(rx * .6, cy, fx, fy, 6, d); cir(fx, fy, ar, c);
  if (e.state === 'throw' && e.t < .6) { ctx.save(); ctx.translate(fx, fy - 20); ell(0, 0, 14, 11, '#fff'); txt(stageDef().ammo, 0, 5, 13, INK, 'center', null); ctx.restore(); }
  ctx.restore();
}

function bossButterfly(e) {
  const t = e.t, wing = .55 + Math.abs(Math.cos(t * (e.state === 'charge' ? 14 : 6))) * .5;
  ctx.translate(0, -34 + Math.sin(t * 4) * 6);
  for (const s of [-1, 1]) { ctx.save(); ctx.scale(s * wing, 1); ell(46, -92, 46, 36, '#ff8fd1', -.45); ell(34, -44, 32, 26, '#b57bff', .4); cir(54, -98, 9, '#fff'); cir(38, -44, 6, '#fff'); ctx.restore(); }
  ell(0, -62, 15, 42, '#6a3fb8'); OLN(2.5); ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-13, -84 + i * 14); ctx.lineTo(13, -84 + i * 14); } ctx.stroke();
  cir(0, -114, 19, '#8a56d8');
  limb(-8, -128, -24, -156, 3, INK); limb(8, -128, 24, -156, 3, INK); cir(-24, -157, 5, '#ffe27a'); cir(24, -157, 5, '#ffe27a');
  const ko = isDownish(e);
  angryEye(-7, -116, 6, -1, 2.5, ko ? 'x' : 0); angryEye(9, -116, 6, 1, 2.5, ko ? 'x' : 0); zigMouth(1, -102, 7);
}
function bossRing(e) {
  const bounce = e.state === 'charge' ? -6 : -Math.abs(Math.sin(e.t * 3)) * 16;
  ctx.translate(0, bounce);
  ell(-18, -6, 14, 8, '#ffd23f'); ell(18, -6, 14, 8, '#ffd23f');
  ctx.strokeStyle = INK; ctx.lineWidth = 32; ctx.beginPath(); ctx.arc(0, -64, 46, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#ffc61a'; ctx.lineWidth = 24; ctx.stroke();
  ctx.strokeStyle = '#fff3a6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -64, 49, Math.PI * 1.05, Math.PI * 1.45); ctx.stroke();
  poly([[-26, -100], [-16, -132], [16, -132], [26, -100], [0, -82]], '#8fe3ff');
  OLN(2); ctx.beginPath(); ctx.moveTo(-26, -100); ctx.lineTo(26, -100); ctx.moveTo(-8, -132); ctx.lineTo(-12, -100); ctx.moveTo(8, -132); ctx.lineTo(12, -100); ctx.stroke();
  const ko = isDownish(e);
  angryEye(-9, -113, 5.5, -1, 2, ko ? 'x' : 0); angryEye(10, -113, 5.5, 1, 2, ko ? 'x' : 0);
  limb(-44, -62, -62, -44, 6, '#ffc61a'); cir(-62, -44, 8, '#ffd23f'); limb(44, -62, 62, -50 + Math.sin(e.t * 5) * 6, 6, '#ffc61a'); cir(62, -50 + Math.sin(e.t * 5) * 6, 8, '#ffd23f');
}
function bossCloud(e) {
  const bob = Math.sin(e.t * 3) * 5; ctx.translate(0, -46 + bob);
  if (e.state === 'swind' || e.state === 'slam') { OLN(3); ctx.strokeStyle = '#6cc4ff'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); const o = ((e.t * 260 + i * 37) % 70); ctx.moveTo(i * 20, -6 + o); ctx.lineTo(i * 20 - 5, 8 + o); ctx.stroke(); } }
  if (e.state === 'cwind' || e.state === 'charge') { poly([[-6, -10], [10, -10], [0, 14], [14, 14], [-10, 50], [-2, 22], [-12, 22]], '#ffe14d'); }
  const cs = [[-48, -66, 30], [-14, -90, 40], [30, -82, 35], [56, -60, 27], [0, -58, 40]];
  ctx.fillStyle = INK; cs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.fill(); });
  const g = ctx.createLinearGradient(0, -130, 0, -30); g.addColorStop(0, '#c4cfe8'); g.addColorStop(1, '#7885a6');
  ctx.fillStyle = g; cs.forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); });
  const ko = isDownish(e);
  angryEye(-12, -78, 8, -1, 3, ko ? 'x' : 0); angryEye(16, -78, 8, 1, 3, ko ? 'x' : 0); zigMouth(2, -54, 11);
  ell(-26, -62, 6, 3.5, 'rgba(255,120,140,.6)'); ell(30, -62, 6, 3.5, 'rgba(255,120,140,.6)');
}
function bossCar(e) {
  const rot = e.walkPh * 2, bounce = (e.state === 'charge' || e.moving) ? Math.sin(e.t * 30) * 1.4 : 0;
  ctx.translate(0, bounce);
  if (e.state === 'charge' || e.moving) for (let i = 0; i < 2; i++) { const k = (e.t * 3 + i * .5) % 1; ctx.globalAlpha = 1 - k; cir(-96 - k * 26, -26 - k * 14, 6 + k * 8, '#9a9ab0'); ctx.globalAlpha = 1; }
  ctx.fillStyle = '#e24a3b'; rrect(-86, -58, 172, 42, 13); ctx.fill(); OLN(); ctx.stroke();
  poly([[-46, -58], [-30, -94], [42, -94], [62, -58]], '#c63a2d');
  poly([[-38, -62], [-26, -88], [36, -88], [52, -62]], '#bfe9ff');
  OLN(2.5); ctx.beginPath(); ctx.moveTo(4, -62); ctx.lineTo(10, -88); ctx.stroke();
  const ko = isDownish(e);
  angryEye(-6, -74, 7, -1, 2.5, ko ? 'x' : 0); angryEye(26, -74, 7, 1, 2.5, ko ? 'x' : 0);
  cir(82, -42, 8, '#fff2a0'); ctx.fillStyle = '#ff3b3b'; ctx.fillRect(-90, -50, 8, 14); OLN(2); ctx.strokeRect(-90, -50, 8, 14);
  ctx.fillStyle = '#fff'; ctx.fillRect(52, -34, 30, 10); OLN(2); ctx.strokeRect(52, -34, 30, 10); ctx.beginPath(); for (let i = 1; i < 5; i++) { ctx.moveTo(52 + i * 6, -34); ctx.lineTo(52 + i * 6, -24); } ctx.stroke();
  for (const x of [-52, 52]) { cir(x, -18, 19, '#23232f'); ctx.save(); ctx.translate(x, -18); ctx.rotate(rot); cir(0, 0, 9, '#b8b8c8'); OLN(2); ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(i * Math.PI / 2) * 9, Math.sin(i * Math.PI / 2) * 9); } ctx.stroke(); ctx.restore(); }
}
function bossClock(e) {
  const sh = (e.state === 'cwind' || e.state === 'swind') ? rnd(-2, 2) : 0, bob = e.moving ? Math.abs(Math.sin(e.walkPh)) * 4 : 0, sw = e.moving ? Math.sin(e.walkPh) * 8 : 0;
  ctx.translate(sh, -bob);
  for (const s of [-1, 1]) { limb(s * 18, -34, s * 22 + s * sw, -4, 8, '#6b3a2a'); ell(s * 22 + s * sw + 4, -3, 13, 6, '#3a2a55'); }
  const ring = (e.state === 'swind' || e.state === 'cwind') && Math.floor(e.t * 20) % 2 ? 3 : 0;
  ell(-28 + ring, -136, 15, 12, '#ffd23f', -.4); ell(28 - ring, -136, 15, 12, '#ffd23f', .4);
  limb(0, -128, 0, -148, 4, INK); cir(0, -150, 6, '#ffd23f');
  cir(0, -80, 54, '#ff5b5b'); cir(0, -80, 42, '#fff8e6');
  OLN(2.5); ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r1 = i % 3 ? 35 : 31; ctx.moveTo(Math.cos(a) * r1, -80 + Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * 40, -80 + Math.sin(a) * 40); } ctx.stroke();
  const a1 = e.t * (e.state === 'charge' ? 12 : 1.5);
  OLN(4); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(Math.cos(a1) * 30, -80 + Math.sin(a1) * 30); ctx.stroke(); OLN(3); ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(Math.cos(a1 * 12) * 38, -80 + Math.sin(a1 * 12) * 38); ctx.stroke();
  const ko = isDownish(e);
  angryEye(-14, -94, 8, -1, 3, ko ? 'x' : 0); angryEye(14, -94, 8, 1, 3, ko ? 'x' : 0); zigMouth(0, -64, 11);
  limb(-50, -76, -70, -58 + sw, 7, '#6b3a2a'); cir(-70, -58 + sw, 9, '#ff5b5b');
  const fy = e.state === 'swind' ? -130 : (e.state === 'slam' ? -40 : -56 - sw);
  limb(50, -76, 72, fy, 7, '#6b3a2a'); cir(72, fy, 9, '#ff5b5b');
}
function drawEnemy(e) {
  const prev = ctx; ctx = OCX; ctx.clearRect(0, 0, 340, 340); ctx.save(); ctx.translate(170, 290);
  ctx.scale(e.face, 1);
  // rotação ao cair
  let f = 0;
  if (e.state === 'down') f = clamp(e.t * 5, 0, 1); else if (e.state === 'lie' || e.state === 'dead') f = 1; else if (e.state === 'getup') f = 1 - clamp(e.t / .3, 0, 1);
  const pc = e.type === 'X' ? 70 : (ET[e.type].legH + ET[e.type].ry), prx = e.type === 'X' ? 52 : ET[e.type].rx;
  if (f > 0) { ctx.translate(0, -(pc * (1 - f) + prx * .85 * f)); ctx.rotate(-Math.PI / 2 * f); ctx.translate(0, pc); }
  if (e.type === 'X') ({ butterfly: bossButterfly, ring: bossRing, cloud: bossCloud, car: bossCar, clock: bossClock })[e.tipo](e);
  else drawCreature(e);
  ctx.restore();
  if (e.flash > 0) { ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(0, 0, 340, 340); ctx.globalCompositeOperation = 'source-over'; }
  ctx = prev;
  let alpha = 1; if (e.state === 'dead') alpha = Math.floor(e.t * 14) % 2 ? .25 : .9;
  if (e.invul > 0 && e.state === 'getup') alpha = .7;
  ctx.save(); ctx.globalAlpha = alpha; ctx.drawImage(OC, Math.round(e.x - 170), Math.round(e.y - e.z - 290)); ctx.restore();
  if (e.state === 'cwind' || e.state === 'swind') { txt('!', e.x, e.y - 175 - (e.z || 0), 30, '#ff4d4d', 'center'); }
  if (e.state === 'windup') { txt('!', e.x, e.y - 76, 22, '#ff4d4d', 'center'); }
}

/* ============================ desenho: jogadores ============================ */
function poseOf(a) {
  const P = POSE[a.id];
  switch (a.state) {
    case 'idle': return P.idle;
    case 'walk': return P.walk[Math.floor(a.walkPh) % P.walk.length];
    case 'atk': return a.atkT < a.atk.hit ? (a.atk.pre || P.idle) : a.atk.pose;
    case 'jump': return a.jk ? P.jkick : P.jump;
    case 'hurt': return P.hurt;
    case 'down': return a.z > 3 ? P.air : P.lie;
    case 'lie': case 'dead': return P.lie;
    case 'getup': return P.getup;
    case 'special': return a.id === 'fil' ? P.jump : P.idle;
  }
  return P.idle;
}
function drawShadow(o, rx) {
  const k = clamp(1 - (o.z || 0) / 160, .3, 1);
  ctx.fillStyle = 'rgba(0,0,0,' + (.32 * k) + ')'; ctx.beginPath(); ctx.ellipse(Math.round(o.x), Math.round(o.y) + 1, rx * k, rx * .28 * k, 0, 0, 7); ctx.fill();
}
function drawFighter(p) {
  let alpha = 1;
  if (p.invul > 0 && !isDownish(p) && Math.floor(G.t * 22) % 2) alpha = .45;
  if (p.state === 'dead') alpha = .5;
  let sc = 1; if (p.state === 'special') sc = 1 + Math.sin(p.t * 30) * .04;
  spr(poseOf(p), p.x, p.y - p.z, p.face < 0, alpha, sc);
  if (p.flash > 0) { ctx.save(); ctx.globalAlpha = .45; ctx.globalCompositeOperation = 'lighter'; spr(poseOf(p), p.x, p.y - p.z, p.face < 0, 1, sc); ctx.restore(); }
}
function drawProj(p) {
  if (p.k === 'fx_star') { sprC('fx_star', p.x, p.y - p.z, 1.1, 1, p.rot); }
  else { ctx.save(); ctx.translate(p.x, p.y - p.z); ctx.rotate(Math.sin(p.rot) * .25); rrect(-15, -11, 30, 22, 5); ctx.fillStyle = '#fffbea'; ctx.fill(); OLN(2.5); ctx.stroke(); txt(p.txt, 0, 5, p.txt.length > 1 ? 11 : 14, '#c0392b', 'center', null); ctx.restore(); }
}

/* ================================ HUD ================================ */
function drawHUD() {
  const def = S.def;
  party.forEach((a, i) => {
    const x = 8 + i * 176, y = 8, lead = a.slot >= 0, scol = a.slot === 0 ? '#ffd24a' : '#5fe0ff';
    ctx.fillStyle = 'rgba(8,8,32,.78)'; rrect(x, y, 168, 52, 9); ctx.fill();
    ctx.lineWidth = lead ? 3 : 1.5; ctx.strokeStyle = lead ? scol : '#45507a'; rrect(x, y, 168, 52, 9); ctx.stroke();
    const pt = ATLAS[PORTRAIT[a.id]];
    ctx.save(); rrect(x + 6, y + 6, 40, 40, 6); ctx.clip();
    if (a.state === 'dead') ctx.globalAlpha = .35;
    ctx.drawImage(atlasImg, pt.x, pt.y, pt.w, pt.h, x + 6, y + 6, 40, 40); ctx.restore();
    if (a.state === 'dead') txt('✕', x + 26, y + 36, 28, '#ff5d5d', 'center');
    const nm = def.nomes[a.id] || (a.id === 'fil' ? 'OLIVIA' : a.id.toUpperCase());
    txt(nm, x + 54, y + 20, 13, lead ? '#ffe27a' : '#fff');
    if (G.players === 2 && lead) txt(a.slot === 0 ? 'P1' : 'P2', x + 160, y + 20, 12, scol, 'right');
    const pct = a.hp / a.maxhp, bx = x + 54, by = y + 27, bw = 106;
    ctx.fillStyle = '#2a1030'; rrect(bx, by, bw, 11, 4); ctx.fill();
    if (pct > 0) { ctx.fillStyle = pct > .5 ? '#47d86b' : pct > .25 ? '#ffc93d' : '#ff4d4d'; rrect(bx, by, Math.max(6, bw * pct), 11, 4); ctx.fill(); }
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; rrect(bx, by, bw, 11, 4); ctx.stroke();
    sprC('fx_redheart', bx - 0, by + 5.5, .55, 1);
    txt(String(Math.ceil(a.hp)), bx + bw, y + 47, 10, '#cfd6ff', 'right', null);
  });
  // ano / pontos / amor
  txt(def.ano + ' · ' + def.titulo, W - 10, 22, 13, '#ffe27a', 'right');
  txt('PONTOS ' + String(Math.floor(G.score)).padStart(6, '0'), W - 10, 40, 13, '#fff', 'right');
  const bx = W - 244, by = 47, bw = 190, full = G.love >= 100;
  ctx.fillStyle = 'rgba(8,8,32,.78)'; rrect(bx, by, bw, 12, 5); ctx.fill();
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, '#ff7eb6'); g.addColorStop(1, full ? '#ffe27a' : '#ff4f9a');
  ctx.fillStyle = g; if (G.love > 1) { rrect(bx, by, bw * G.love / 100, 12, 5); ctx.fill(); }
  ctx.strokeStyle = full && Math.floor(G.t * 8) % 2 ? '#fff' : '#000'; ctx.lineWidth = 1.8; rrect(bx, by, bw, 12, 5); ctx.stroke();
  sprC('fx_heart', bx - 14, by + 6, .8, 1); sprC('fx_star', bx + bw + 16, by + 6, .85 + (full ? Math.sin(G.t * 10) * .12 : 0), full ? 1 : .5);
  if (full) txt(document.body.classList.contains('istouch') ? 'AMOR PRONTO! toque ♥' : 'AMOR PRONTO! (L)', bx + bw / 2, by + 26, 12, '#ffe27a', 'center');
  // barra do inimigo
  if (G.lastE && G.lastET > 0 && G.lastE.hp >= 0) {
    const e = G.lastE, ex = 8, ey = 70, ew = 240;
    ctx.globalAlpha = Math.min(1, G.lastET * 2);
    txt(e.name, ex, ey + 4, 12, '#fff');
    ctx.fillStyle = '#2a1030'; rrect(ex, ey + 8, ew, 10, 4); ctx.fill();
    ctx.fillStyle = e.type === 'X' ? '#ff6a3d' : '#ff5d7a'; if (e.hp > 0) { rrect(ex, ey + 8, Math.max(5, ew * e.hp / e.maxhp), 10, 4); ctx.fill(); }
    ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; rrect(ex, ey + 8, ew, 10, 4); ctx.stroke(); ctx.globalAlpha = 1;
  }
}
function drawBanner() {
  const b = S.banner; if (!b) return;
  const dur = b.big ? 2.6 : 1.8, p = b.t / dur; if (p >= 1) { S.banner = null; return; }
  const a = p < .12 ? p / .12 : p > .8 ? (1 - p) / .2 : 1;
  ctx.save(); ctx.globalAlpha = clamp(a, 0, 1);
  if (b.big) { ctx.fillStyle = 'rgba(0,0,20,.45)'; ctx.fillRect(0, 150, W, 110); txt(b.txt, W / 2, 218, 68, '#ffe27a', 'center'); txt(b.sub, W / 2, 248, 22, '#fff', 'center'); }
  else { ctx.fillStyle = 'rgba(40,0,10,.5)'; ctx.fillRect(0, 160, W, 80); txt(b.txt, W / 2, 205, 40, '#ff6a5d', 'center'); if (b.sub) txt(b.sub, W / 2, 230, 20, '#fff', 'center'); }
  ctx.restore();
}
