/* ============================== fases ============================== */
function startStage(i) {
  G.stage = i; const def = CONFIG.fases[i];
  S = { def, cam: { x: 0, max: def.waves[0].at }, waveI: 0, locked: false, spawnQ: [], banner: null, cleared: false, clearT: 0, time: 0, over: false, overT: 0 };
  BGS[def.tema] = BGS[def.tema] || makeBG(def.tema); S.bg = BGS[def.tema];
  S.world = def.waves[def.waves.length - 1].at + W;
  let ids = ['pai', 'mae'].concat(i >= 4 ? ['fil'] : []);
  S.npc = null; S.carX = 2230; S.carV = 0; S.inCar = false; S.planeX = 1960; S.planeSX = 80; S.planeSY = 122; S.planeSc = .5; S.landed = false; S.planeV = 0; S.planeY = 0; S.inPlane = false;
  if (i === 0 && G.players === 1) {
    const me = G.ctrl[0] || 'pai', other = me === 'pai' ? 'mae' : 'pai';
    ids = [me]; S.npc = mkFighter(other, 1385, 342); S.npc.face = -1;
  }
  party = ids.map((id, k) => mkFighter(id, 90 - k * 34, 345 + k * 34));
  assignSlots();
  enemies = []; projs = []; items = []; fxs = [];
  G.love = Math.min(40, G.love); G.stageScore = G.score; G.lastE = null; G.paused = false;
  G.mode = 'play'; S.banner = { txt: String(def.ano), sub: def.titulo, t: 0, big: true };
  musicOn = true; mStep = 0;
}
function spawnWave(w) {
  let n = 0;
  for (const ch of w.e) {
    const side = ch === 'X' ? 1 : (n % 2 ? 1 : -1);
    S.spawnQ.push({ t: ch === 'X' ? 1.3 : n * .85, type: ch, side }); n++;
    if (ch === 'X') { S.banner = { txt: 'CHEFE!', sub: S.def.boss.nome, t: 0 }; sfx('boss'); }
  }
}
function activeEnemies() { return enemies.filter(e => e.state !== 'dead').length; }
function assignSlots() {
  party.forEach(q => q.slot = -1);
  for (let s = 0; s < G.players; s++) {
    const m = party.find(q => q.id === G.ctrl[s] && q.slot < 0) || party.find(q => q.slot < 0 && q.id !== 'fil') || party.find(q => q.slot < 0);
    if (m) { m.slot = s; G.ctrl[s] = m.id; }
  }
}
const humanOf = s => party.find(q => q.slot === s);
function trySwap(s) {
  const cur = humanOf(s); if (!cur) return false;
  const start = party.indexOf(cur);
  for (let k = 1; k < party.length; k++) {
    const c = party[(start + k) % party.length];
    if (c.slot < 0 && c.state !== 'dead') { cur.slot = -1; c.slot = s; G.ctrl[s] = c.id; sfx('blip'); return true; }
  }
  return false;
}
function leadFor(a) {
  let best = null, bd = 1e9;
  for (const q of party) if (q.slot >= 0 && q.state !== 'dead') { const d = Math.abs(q.x - a.x); if (d < bd) { bd = d; best = q; } }
  return best || party.find(q => q.state !== 'dead') || party[0];
}
const humansAlive = () => party.filter(q => q.slot >= 0 && q.state !== 'dead');
function updatePlay(dt) {
  if ((jp('KeyP', 'Escape') || GP[0].start || GP[1].start) && G.mode === 'play') G.paused = !G.paused;
  if (G.paused) return;
  S.banner && (S.banner.t += dt);
  if (hitstop > 0) { hitstop -= dt; return; }
  S.time += dt;
  const slots = G.players === 2 ? [0, 1] : [0];
  const inps = slots.map(s => readInput(s));
  if (S.over) { S.overT += dt; updFx(dt); if (S.overT > 1 && confirmPressed()) { G.score = G.stageScore; startStage(G.stage); } for (const e of enemies) { e.t += dt; } return; }
  slots.forEach(s => { if (inps[s].swap && !S.cleared) trySwap(s); });
  slots.forEach(s => { const m = humanOf(s); if (m && m.state === 'dead') trySwap(s); });
  if (G.stage === 2 && S.cleared && !S.inPlane) {
    const t = clamp((S.clearT - 1) / 1.4, 0, 1), e = t * t * (3 - 2 * t);
    S.planeSX = 80 + 60 * e; S.planeSY = 122 + 250 * e; S.planeSc = .5 + .5 * e; S.planeX = S.cam.x + S.planeSX; S.landed = t >= 1;
  }
  let ally = 0;
  party.forEach(a => {
    if (a.state === 'dead') return;
    let ai;
    if (S.cleared && ((G.stage === 3 && !S.inCar) || (G.stage === 2 && !S.inPlane))) {
      const tx = (G.stage === 3 ? S.carX : S.planeX) - 20 + party.indexOf(a) * 18, ty = 352 + party.indexOf(a) * 8, dx = tx - a.x, dy = ty - a.y;
      ai = { mx: Math.abs(dx) > 8 ? sgn(dx) : 0, my: Math.abs(dy) > 6 ? sgn(dy) : 0, face: 0 };
    }
    else if (S.cleared) ai = { mx: 0, my: 0, face: 0 };
    else if (a.slot >= 0 && !(G.auto && a.slot === 0)) ai = inps[a.slot];
    else { ai = allyInput(a, leadFor(a), ally); ally++; }
    updPlayer(a, dt, ai);
  });
  enemies.forEach(e => updEnemy(e, dt));
  enemies = enemies.filter(e => !(e.state === 'dead' && e.t > .9));
  // fila de spawn
  for (const q of S.spawnQ) q.t -= dt;
  for (let i = 0; i < S.spawnQ.length; i++) {
    const q = S.spawnQ[i];
    if (q.t <= 0 && (q.type === 'X' || activeEnemies() < 4)) {
      const x = q.side > 0 ? S.cam.x + W + 50 : S.cam.x - 50;
      const e = spawnEnemy(q.type, x, rnd(Y0, Y1)); e.face = q.side > 0 ? -1 : 1;
      S.spawnQ.splice(i, 1); i--;
    }
  }
  // ondas / câmera
  const L = leadFor(party[0]);
  if (!S.cleared) {
    if (!S.locked && S.waveI < S.def.waves.length && S.cam.x >= S.cam.max - .5) { S.locked = true; spawnWave(S.def.waves[S.waveI]); }
    else if (S.locked && S.spawnQ.length === 0 && enemies.length === 0) {
      S.locked = false; S.waveI++;
      if (S.waveI >= S.def.waves.length) { S.cleared = true; S.clearT = 0; sfx('clear'); fxHeartBurst(L.x, L.y, 12); flashW = .3; S.bonus = 1000 + Math.round(party.reduce((m, q) => m + q.hp, 0) * 5); G.score += S.bonus; }
      else { S.cam.max = S.def.waves[S.waveI].at; sfx('blip'); }
    }
  }
  const hum = humansAlive(), refx = hum.length ? hum.reduce((m, q) => m + q.x, 0) / hum.length : L.x;
  const want = clamp(Math.max(S.cam.x, refx - 330), 0, S.cam.max);
  S.cam.x += (want - S.cam.x) * Math.min(1, dt * 7); if (S.cam.max - S.cam.x < 1.2 && want >= S.cam.max - 1) S.cam.x = S.cam.max;
  for (const p of party) {
    p.x = clamp(p.x, S.cam.x + 20, S.cam.x + W - 20); p.y = clamp(p.y, Y0, Y1);
  }
  for (const e of enemies) {
    e.y = clamp(e.y, Y0, Y1);
    if (e.x > S.cam.x + 14 && e.x < S.cam.x + W - 14) e.inView = true;
    if (S.locked && e.type === 'X' && e.inView && e.state !== 'charge') e.x = clamp(e.x, S.cam.x + 50, S.cam.x + W - 50);
    else if (e.inView && e.type !== 'X') e.x = clamp(e.x, S.cam.x + 14, S.cam.x + W - 14);
  }
  updProjs(dt); updItems(dt); updFx(dt);
  if (S.cleared) {
    S.clearT += dt;
    if (G.stage === 3) { if (S.clearT > 2.2 && !S.inCar) { S.inCar = true; sfx('clear'); } if (S.inCar) { S.carV += 420 * dt; S.carX += S.carV * dt; } }
    if (G.stage === 2) { if (!S.inPlane && ((S.landed && party.every((q, i) => q.state === 'dead' || (Math.abs(q.x - (S.planeX - 20 + i * 18)) < 14 && Math.abs(q.y - (352 + i * 8)) < 10))) || S.clearT > 14)) { S.inPlane = true; S.planeX = S.cam.x + S.planeSX; sfx('clear'); } if (S.inPlane) { S.planeV += 230 * dt; S.planeX += S.planeV * dt; if (S.planeV > 380) S.planeY += (S.planeV - 380) * .9 * dt; } }
    if (G.stage === 2) { if ((S.inPlane && S.planeX - S.cam.x > W + 200) || S.clearT > 24) { endStage(); return; } }
    else if (S.clearT > (G.stage === 3 ? 5 : 3.4)) { endStage(); return; }
  }
  G.lastET -= dt; flashW = Math.max(0, flashW - dt); shake = Math.max(0, shake - dt * 30);
  if (!S.over && party.every(p => p.state === 'dead')) { S.over = true; S.overT = 0; }
}
function endStage() {
  musicOn = true;
  if (G.stage >= CONFIG.fases.length - 1) startCut('final', CONFIG.final, G.stage);
  else startCut('outro', S.def.outro, G.stage);
}
function drawProp(name, cx, base, alpha) {
  const im = PROP[name]; if (!im) return;
  ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(cx, base, im.width * .42, 5, 0, 0, 7); ctx.fill();
  if (alpha !== undefined) ctx.globalAlpha = alpha;
  ctx.drawImage(im, Math.round(cx - im.width / 2), Math.round(base - im.height)); ctx.globalAlpha = 1;
}
function drawWorldProps() {
  if (G.stage === 0) drawProp('batata', 1570, 296);
  if (G.stage === 3) {
    const f = !S.inCar ? 'cpark' : (S.carV > 380 ? 'cf4' : 'cf' + (Math.floor(G.t * 14) % 4));
    drawProp(f, S.carX, 372 + (S.inCar ? Math.sin(G.t * 40) * 1 : 0));
  }
  if (G.stage === 2) {
    drawProp('mesa1', 300, 296); drawProp('mesa2', 760, 296); drawProp('mesa3', 1220, 296); drawProp('mesa4', 1680, 296);
    drawProp('arco', 2250, 300);
  }
}
function drawRain() {
  if (G.stage !== 2 || !S) return;
  const ra = S.cleared ? clamp(1 - S.clearT / 2.5, 0, 1) : 1; if (ra <= 0) return;
  ctx.fillStyle = 'rgba(18,24,56,' + (.32 * ra) + ')'; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(60,66,92,' + (.95 * ra) + ')';
  for (let k = 0; k < 9; k++) { const cx = ((k * 130 + G.t * 14) % (W + 160)) - 80, cy = 14 + (k % 3) * 9; for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(cx + j * 26 - 40, cy + (j % 2) * 6, 26 + (j % 2) * 8, 0, 7); ctx.fill(); } }
  ctx.strokeStyle = 'rgba(190,215,255,' + (.55 * ra) + ')'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let i = 0; i < 110; i++) { const x = (i * 97 + G.t * 70) % (W + 40) - 20, y = (i * 53 + G.t * 520) % (H + 30) - 15; ctx.moveTo(x, y); ctx.lineTo(x - 5, y + 14); }
  ctx.stroke();
  if (!S.cleared && (G.t % 7) < .09) { ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, W, H); }
}
function fitBox(im, mw, mh) { const s = Math.min(mw / im.width, mh / im.height); return [im.width * s, im.height * s]; }
function drawBoard(im, cx, label) {
  const [w, h] = fitBox(im, 120, 140), top = 232 - h - 8, x = cx - w / 2 - 8;
  ctx.fillStyle = '#4a3a30'; ctx.fillRect(cx - w / 2 + 4, 226, 8, 46); ctx.fillRect(cx + w / 2 - 12, 226, 8, 46);
  ctx.fillStyle = '#2a2430'; rrect(x - 4, top - 4, w + 24, h + 24, 6); ctx.fill();
  ctx.fillStyle = '#f7f1e4'; ctx.fillRect(x, top, w + 16, h + 16);
  ctx.drawImage(im, x + 8, top + 8, w, h);
  ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(x + 8, top + 8, w, h * .18);
  txt(label, cx, top - 10, 16, '#ffe27a', 'center');
}
function drawPlay() {
  ctx.save();
  if (shake > .5) ctx.translate(rnd(-shake, shake), rnd(-shake, shake) * .6);
  drawBG(S.bg, S.cam.x, S.world);
  ctx.save(); ctx.translate(-Math.round(S.cam.x), 0);
  if (BOARD[G.stage + 1]) drawBoard(BOARD[G.stage + 1], 560, String(S.def.ano));
  if (BOARD3[G.stage + 1]) drawBoard(BOARD3[G.stage + 1], Math.round(S.world * .78), ({ 3: 'Lua de mel · Montevidéu' })[G.stage + 1] || '');
  drawWorldProps();
  const list = [].concat(S.inCar || S.inPlane ? [] : party, enemies, items, S.npc ? [S.npc] : []);
  list.sort((a, b) => a.y - b.y);
  for (const o of list) {
    if (o.k) { ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(o.x, o.y + 1, 10, 3, 0, 0, 7); ctx.fill(); }
    else drawShadow(o, o.type === 'X' ? 64 : (o.team === 'e' ? (ET[o.type].rx + 4) : 20));
  }
  for (const o of list) {
    if (o.k) sprC(o.k === 'heart' ? 'fx_heart' : 'fx_star', o.x, o.y - o.z - 12 - Math.sin(G.t * 6 + o.x) * 3, o.k === 'heart' ? 1.25 : 1.1, o.life < 2 && Math.floor(G.t * 10) % 2 ? .3 : 1);
    else if (o.team === 'p') drawFighter(o);
    else drawEnemy(o);
  }
  for (const p of projs) drawProj(p);
  drawFx();
  if (!S.over) for (const q of party) {
    if (q.slot < 0 || q.state === 'dead' || (G.players === 1 && party.length < 2)) continue;
    txt(G.players === 2 ? (q.slot === 0 ? 'P1' : 'P2') : '▼', q.x, q.y - q.z - 118 + Math.sin(G.t * 8) * 3, G.players === 2 ? 15 : 18, q.slot === 0 ? '#ffd24a' : '#5fe0ff', 'center');
  }
  if (S.npc && !S.cleared) { const n = S.npc; sprC('fx_heart', n.x, n.y - 116 + Math.sin(G.t * 4) * 4, 1.2, 1); txt('esperando você', n.x, n.y - 134, 12, '#ffd0e4', 'center'); }
  ctx.restore();
  ctx.restore();
  if (G.stage === 2 && PROP.pl0) {
    let f = 'pl0', x = S.planeSX, y = S.planeSY, sc = S.planeSc;
    if (S.inPlane) { const v = S.planeV; f = v < 220 ? 'pl0' : v < 330 ? 'pl1' : v < 440 ? 'pl2' : v < 560 ? 'pl3' : 'pl4'; x = S.planeX - S.cam.x; y = 372 - S.planeY; sc = 1; }
    const im = PROP[f]; if (im) ctx.drawImage(im, Math.round(x - im.width * sc / 2), Math.round(y - im.height * sc), Math.round(im.width * sc), Math.round(im.height * sc));
  }
  drawRain();
  if (flashW > 0) { ctx.fillStyle = 'rgba(255,255,255,' + clamp(flashW * 1.6, 0, .6) + ')'; ctx.fillRect(0, 0, W, H); }
  drawHUD(); drawBanner();
  if (!S.locked && !S.cleared && enemies.length === 0 && S.spawnQ.length === 0 && S.cam.x < S.cam.max - 30 && S.time > 2.5 && Math.floor(G.t * 2.2) % 2 === 0) txt('VÁ ▶', W - 40, 190, 32, '#ffe27a', 'right');
  if (S.cleared) {
    const a = clamp(S.clearT / .5, 0, 1); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(0,0,20,.45)'; ctx.fillRect(0, 150, W, 120);
    txt('FASE CONCLUÍDA!', W / 2, 215, 46, '#ffe27a', 'center'); txt(S.def.ano + ' · ' + S.def.titulo, W / 2, 240, 18, '#fff', 'center'); txt('BÔNUS +' + (S.bonus || 0), W / 2, 262, 18, '#ffd0e4', 'center'); ctx.globalAlpha = 1;
  }
  if (G.paused) { ctx.fillStyle = 'rgba(0,0,20,.6)'; ctx.fillRect(0, 0, W, H); txt('PAUSADO', W / 2, 215, 50, '#fff', 'center'); txt('Pressione P ou toque em II para continuar', W / 2, 250, 16, '#cfd6ff', 'center'); }
  if (S.over) {
    const a = clamp(S.overT / .8, 0, 1); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(30,0,10,.65)'; ctx.fillRect(0, 0, W, H);
    txt('FIM DE JOGO', W / 2, 200, 54, '#ff6a6a', 'center'); txt('Mas essa história não termina assim!', W / 2, 232, 18, '#fff', 'center');
    if (S.overT > 1 && Math.floor(G.t * 2) % 2 === 0) txt(touchy() ? 'Toque na tela para tentar de novo' : 'ENTER para tentar de novo', W / 2, 280, 20, '#ffe27a', 'center');
    ctx.globalAlpha = 1;
  }
}
const touchy = () => document.body.classList.contains('istouch');

/* ============================== cutscenes ============================== */
function startCut(kind, lines, stage) {
  cut = { kind, lines, li: 0, ci: 0, t: 0, stage, done: false };
  G.mode = 'cut'; musicOn = true;
  if (!lines || !lines.length) cut.lines = [''];
  if (kind === 'outro' || kind === 'final') { fxs = []; }
}
function wrap(s, maxW, size) {
  ctx.font = 'bold ' + size + 'px "Trebuchet MS","Verdana",sans-serif';
  const words = s.split(' '), out = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
function updateCut(dt) {
  cut.t += dt;
  const line = cut.lines[cut.li] || '';
  const before = cut.ci; cut.ci = Math.min(line.length, cut.ci + dt * 42);
  if (Math.floor(cut.ci) > Math.floor(before) && Math.floor(cut.ci) % 2 === 0) sfx('blip');
  if (Math.random() < dt * 3 && cut.kind !== 'intro') addFx({ k: 'fx_heart', x: rnd(250, 550), y: 330, z: 0, vx: rnd(-12, 12), vz: rnd(30, 60), life: 2.4, s0: .7, s1: 1.2, a0: 1, a1: 0 });
  updFx(dt);
  if (confirmPressed() && cut.t > .25) {
    if (cut.ci < line.length) cut.ci = line.length;
    else if (cut.li < cut.lines.length - 1) { cut.li++; cut.ci = 0; }
    else finishCut();
  }
}
function finishCut() {
  if (cut.kind === 'intro') startStage(cut.stage);
  else if (cut.kind === 'outro') { G.stage = cut.stage + 1; startCut('intro', CONFIG.fases[G.stage].intro, G.stage); }
  else { G.mode = 'end'; cut = { t: 0 }; fxs = []; setNameBox(true); }
}
function drawHospitalExt(th) {
  BGS[th] = BGS[th] || makeBG(th); drawBG(BGS[th], 0);
  ctx.fillStyle = 'rgba(8,8,30,.45)'; ctx.fillRect(0, 0, W, H);
  const hs = PROP.h_hosp; if (hs) { const w = hs.width * .92, h = hs.height * .92; ctx.drawImage(hs, W / 2 - w / 2, 330 - h, w, h); }
  const am = PROP.h_amb; if (am) ctx.drawImage(am, W - am.width - 6, 334 - am.height);
}
function drawHospitalRoom() {
  const g = ctx.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#eef5fb'); g.addColorStop(1, '#d3e1ed');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 300);
  ctx.fillStyle = '#a9c9e8'; ctx.fillRect(0, 214, W, 86); ctx.fillStyle = '#86aad0'; ctx.fillRect(0, 212, W, 4);
  ctx.fillStyle = '#c3cfd9'; ctx.fillRect(0, 300, W, 150);
  ctx.strokeStyle = 'rgba(80,100,120,.25)'; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = -100; x <= W + 100; x += 60) { ctx.moveTo(400 + (x - 400) * .5, 300); ctx.lineTo(400 + (x - 400) * 1.6, 450); }
  for (let y = 320; y < 450; y += 34) { ctx.moveTo(0, y); ctx.lineTo(W, y); }
  ctx.stroke();
  const P = (n, x, b) => { const im = PROP['h_' + n]; if (im) ctx.drawImage(im, Math.round(x - im.width / 2), Math.round(b - im.height)); };
  P('exitd', 58, 302); P('plant', 132, 304); P('curtain', 236, 304); P('sign', 400, 232);
  P('monitor2', 330, 306); P('bed1', 560, 322); P('kitiv', 738, 312); P('ext', 676, 304);
  ctx.fillStyle = 'rgba(255,240,230,.18)'; ctx.fillRect(0, 0, W, H);
}
function drawCut() {
  const def = CONFIG.fases[cut.stage], th = def.tema;
  BGS[th] = BGS[th] || makeBG(th);
  const hosp = cut.kind === 'outro' && cut.stage === 3, hext = hosp && cut.li === 0;
  if (hosp) { if (hext) drawHospitalExt(th); else drawHospitalRoom(); }
  else { drawBG(BGS[th], cut.t * 20); ctx.fillStyle = 'rgba(8,8,30,.66)'; ctx.fillRect(0, 0, W, H); }
  if (cut.kind === 'final') { txtFit('9 ANOS DE CASADOS', W / 2, 78, 50, '#ffe27a', 'center', '#3a1a5a', W - 60); txt('Casados desde 2017  ·  Juntos desde 2011', W / 2, 108, 18, '#ffd0e4', 'center'); txtFit(CONFIG.titulo, W / 2, 134, 20, '#fff', 'center', null, 520); }
  else { txt(String(def.ano), W / 2, 90, 80, '#ffe27a', 'center'); txt(def.titulo, W / 2, 124, 26, '#fff', 'center'); }
  // personagens
  const k = Math.min(1, cut.t / 1.2), e = 1 - Math.pow(1 - k, 3);
  const withFil = (cut.kind === 'final') || (cut.stage >= 4) || (cut.stage === 3 && cut.kind === 'outro' && cut.li > 0);
  const gap = 150 - 30 * (cut.kind === 'intro' ? 0 : 1);
  const fy = 340, bob = Math.sin(cut.t * 3) * 2;
  spr('big_pai', W / 2 - gap - 40 + (1 - e) * -200, fy + bob, false, 1, .88);
  spr('big_mae', W / 2 + gap + 40 + (1 - e) * 200, fy - bob, true, 1, .88);
  if (withFil) spr('big_fil', W / 2, fy + 8 + Math.abs(Math.sin(cut.t * 4)) * -6, false, 1, .62 + Math.min(.0, 0));
  if ((cut.kind === 'outro' || cut.kind === 'final') && BOARD[cut.stage + 1] && !hext) {
    const im = BOARD2[cut.stage + 1] || BOARD[cut.stage + 1], [w, h] = fitBox(im, 96, 150);
    ctx.save(); ctx.translate(722, 30 + h / 2 + 8); ctx.rotate(.06);
    ctx.fillStyle = '#f7f1e4'; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 22); ctx.drawImage(im, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  drawFx();
  // caixa de texto
  ctx.fillStyle = 'rgba(6,6,28,.88)'; rrect(36, 352, 728, 84, 14); ctx.fill(); ctx.strokeStyle = '#ffd24a'; ctx.lineWidth = 3; rrect(36, 352, 728, 84, 14); ctx.stroke();
  const line = (cut.lines[cut.li] || '').slice(0, Math.floor(cut.ci)), rows = wrap(cut.lines[cut.li] || '', 690, 20), shown = wrap(line, 690, 20);
  shown.forEach((r, i) => txt(r, 56, 386 + i * 26, 20, '#fff', 'left', null));
  if (cut.ci >= (cut.lines[cut.li] || '').length && Math.floor(cut.t * 2.5) % 2 === 0) txt(touchy() ? 'toque ▶' : 'ENTER ▶', 748, 426, 14, '#ffd24a', 'right', null);
  txt((cut.li + 1) + '/' + cut.lines.length, 56, 426, 12, '#7f89b8', 'left', null);
}

/* ===================== armazenamento e ranking ===================== */
const MEM = {};
function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { MEM[k] = v; } }
function load(k) { try { const v = localStorage.getItem(k); if (v !== null) return v; } catch (e) { } return MEM[k] === undefined ? null : MEM[k]; }
function getRank() { try { const r = JSON.parse(load('nossa-historia-rank-v1') || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
G.rank = getRank();
const nameBox = document.getElementById('nameBox'), nameIn = document.getElementById('nameIn');
window.placeNameBox = function () {
  const r = cv.getBoundingClientRect();
  nameBox.style.left = (r.left + r.width / 2) + 'px'; nameBox.style.top = (r.top + r.height * .72) + 'px';
  nameBox.style.transform = 'translate(-50%,-50%) scale(' + Math.min(1, r.width / 640) + ')';
};
function setNameBox(show) {
  nameBox.style.display = show ? 'block' : 'none';
  if (show) { placeNameBox(); nameIn.value = load('nossa-historia-nome') || ''; setTimeout(() => { try { nameIn.focus(); nameIn.select(); } catch (e) { } }, 80); }
  else { try { nameIn.blur(); } catch (e) { } }
}
function saveRank(name) {
  name = String(name || '').replace(/[<>]/g, '').trim().slice(0, 12) || 'JOGADOR';
  store('nossa-historia-nome', name);
  const entry = { n: name, s: Math.floor(G.score), m: G.players, d: new Date().toISOString().slice(0, 10) };
  const list = getRank(); list.push(entry); list.sort((a, b) => b.s - a.s);
  const top = list.slice(0, 10); store('nossa-historia-rank-v1', JSON.stringify(top));
  G.rank = top; G.rankIdx = top.indexOf(top.find(x => x.n === entry.n && x.s === entry.s && x.d === entry.d && x.m === entry.m));
  setNameBox(false); G.mode = 'rank'; cut = { t: 0 }; sfx('clear');
}
document.getElementById('nameBtn').addEventListener('click', () => saveRank(nameIn.value));
document.getElementById('nameSkip').addEventListener('click', () => { setNameBox(false); G.mode = 'title'; cut = { t: 0 }; });
nameIn.addEventListener('keydown', e => { if (e.key === 'Enter') saveRank(nameIn.value); e.stopPropagation(); });
nameIn.addEventListener('keyup', e => e.stopPropagation());

/* ===================== título / menu / seleção ===================== */
const MENU = { i: 0, t: 0 };
const MENU_ITEMS = [['1 JOGADOR', 'você controla um, a família ajuda'], ['2 JOGADORES', 'cooperativo no mesmo teclado ou com controles'], ['RANKING', 'as melhores jogadas']];
const CHARS = ['pai', 'mae'];
const CHAR_INFO = { pai: ['PAI', 'Golpes fortes · chute que derruba'], mae: ['MÃE', 'Mais rápida · chute alto de longo alcance'] };
let SEL = { c: [0, 1], ok: [false, false], t: 0, gx: [0, 0], go: 0 };

function drawTitle() {
  BGS[1] = BGS[1] || makeBG(1);
  drawBG(BGS[1], G.t * 40);
  ctx.fillStyle = 'rgba(10,14,50,.35)'; ctx.fillRect(0, 0, W, H);
  const a = ATLAS.title;
  if (a) { ctx.save(); ctx.translate(W / 2 - a.w * .5 + 20, 120); ctx.drawImage(atlasImg, a.x, a.y, a.w, a.h, 0, 0, a.w, a.h); ctx.restore(); }
  txtFit(CONFIG.titulo, W / 2, 80, 58, '#ffe27a', 'center', '#3a1a5a', W - 40);
  txt(CONFIG.subtitulo, W / 2, 106, 18, '#fff', 'center');
  const years = CONFIG.fases.map(f => f.ano), x0 = 150, x1 = W - 150;
  ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0, 372); ctx.lineTo(x1, 372); ctx.stroke();
  years.forEach((y, i) => { const x = x0 + (x1 - x0) * i / (years.length - 1); cir(x, 372, 8, '#ff6aa5'); txt(String(y), x, 398, 15, '#fff', 'center'); });
  if (Math.floor(G.t * 2) % 2 === 0) txt(touchy() ? 'TOQUE NA TELA PARA COMEÇAR' : 'ENTER OU CLIQUE PARA COMEÇAR', W / 2, 346, 22, '#ffe27a', 'center');
  if (document.body.classList.contains('portrait')) txt('Dica: gire o celular na horizontal para jogar melhor', W / 2, 318, 15, '#fff3a6', 'center');
  const best = G.rank[0]; if (best) txt('Recorde: ' + best.s + ' (' + best.n + ')', W - 12, 22, 13, '#fff', 'right');
}
function menuRect(i) { return { x: W / 2 - 200, y: 150 + i * 78, w: 400, h: 62 }; }
function updateMenu(dt) {
  MENU.t += dt;
  const gy = Math.abs(GP[0].my) > .4 ? sgn(GP[0].my) : 0;
  let mv = (jp('ArrowDown', 'KeyS') ? 1 : 0) - (jp('ArrowUp', 'KeyW') ? 1 : 0);
  if (gy && gy !== MENU.gy) mv = gy; MENU.gy = gy;
  if (mv) { MENU.i = (MENU.i + mv + MENU_ITEMS.length) % MENU_ITEMS.length; sfx('blip'); }
  let choose = false;
  if (PRESSED.tap) { for (let i = 0; i < MENU_ITEMS.length; i++) { const r = menuRect(i); if (TAP.x > r.x && TAP.x < r.x + r.w && TAP.y > r.y && TAP.y < r.y + r.h) { MENU.i = i; choose = true; } } }
  else if (confirmPressed() && MENU.t > .2) choose = true;
  if (jp('Escape', 'Backspace')) { G.mode = 'title'; return; }
  if (choose) {
    sfx('pick');
    if (MENU.i === 2) { G.rankIdx = -1; G.rank = getRank(); G.mode = 'rank'; cut = { t: 0, menu: true }; }
    else { G.players = MENU.i === 0 ? 1 : 2; SEL = { c: [0, 1], ok: [false, false], t: 0, gx: [0, 0], go: 0 }; G.mode = 'select'; }
  }
}
function drawMenu() {
  BGS[1] = BGS[1] || makeBG(1);
  drawBG(BGS[1], G.t * 40); ctx.fillStyle = 'rgba(10,14,50,.6)'; ctx.fillRect(0, 0, W, H);
  txtFit(CONFIG.titulo, W / 2, 80, 50, '#ffe27a', 'center', '#3a1a5a', W - 40); txt('Escolha o modo de jogo', W / 2, 112, 18, '#fff', 'center');
  MENU_ITEMS.forEach(([t, s], i) => {
    const r = menuRect(i), on = i === MENU.i;
    ctx.fillStyle = on ? 'rgba(255,210,74,.22)' : 'rgba(8,8,32,.75)'; rrect(r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.lineWidth = on ? 4 : 2; ctx.strokeStyle = on ? '#ffd24a' : '#45507a'; rrect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    txt(t, W / 2, r.y + 30, 26, on ? '#ffe27a' : '#fff', 'center'); txt(s, W / 2, r.y + 52, 13, '#cfd6ff', 'center', null);
    if (on) txt('▶', r.x + 22, r.y + 38, 24, '#ffd24a', 'center');
  });
  if (touchy()) { txt('No celular, o modo 2 jogadores funciona com controle (gamepad) ou teclado.', W / 2, 400, 13, '#fff3a6', 'center'); }
  else {
    txt('J1: WASD mover · J golpe · K pulo · L amor · Q trocar', W / 2, 394, 13, '#ffe27a', 'center');
    txt('J2: setas mover · , golpe · . pulo · / amor · Shift direito trocar', W / 2, 414, 13, '#7fe9ff', 'center');
    txt('P pausa · M som · também funciona com controles (gamepad)', W / 2, 434, 12, '#dfe6ff', 'center');
  }
}
function updateSelect(dt) {
  SEL.t += dt; const n = G.players;
  if (jp('Escape', 'Backspace')) { G.mode = 'menu'; return; }
  if (PRESSED.tap && SEL.t > .2 && TAP.y > 90 && TAP.y < 360) {
    const ci = TAP.x < W / 2 ? 0 : 1; SEL.c[0] = ci; SEL.ok[0] = true; if (n === 2) { SEL.c[1] = 1 - ci; SEL.ok[1] = true; } sfx('pick');
  }
  for (let s = 0; s < n; s++) {
    if (SEL.ok[s]) continue;
    const m = mapFor(s), g = GP[s];
    let mv = (jp(...m.r) ? 1 : 0) - (jp(...m.l) ? 1 : 0);
    const gx = Math.abs(g.mx) > .4 ? sgn(g.mx) : 0; if (gx && gx !== SEL.gx[s]) mv = gx; SEL.gx[s] = gx;
    if (mv) { SEL.c[s] = (SEL.c[s] + (mv > 0 ? 1 : 1)) % 2; sfx('blip'); }
    const confirm = jp(...m.ok) || g.ok || (n === 2 && s === 0 && jp('Enter'));
    if (confirm && SEL.t > .2) {
      if (n === 2 && SEL.ok[1 - s] && SEL.c[1 - s] === SEL.c[s]) { sfx('warn'); continue; }
      SEL.ok[s] = true; sfx('pick');
      if (n === 2 && !SEL.ok[1 - s] && SEL.c[1 - s] === SEL.c[s]) SEL.c[1 - s] = 1 - SEL.c[s];
    }
  }
  if (SEL.ok.slice(0, n).every(Boolean)) {
    SEL.go += dt;
    if (SEL.go > .5) {
      G.ctrl = [CHARS[SEL.c[0]], n === 2 ? CHARS[SEL.c[1]] : null];
      G.score = 0; G.love = 0; G.stage = 0; startCut('intro', CONFIG.fases[0].intro, 0);
    }
  }
}
function drawSelect() {
  BGS[1] = BGS[1] || makeBG(1);
  drawBG(BGS[1], G.t * 40); ctx.fillStyle = 'rgba(10,14,50,.62)'; ctx.fillRect(0, 0, W, H);
  txt('ESCOLHA SEU PERSONAGEM', W / 2, 64, 36, '#ffe27a', 'center', '#3a1a5a');
  txt(G.players === 2 ? 'Cada jogador escolhe um · Olivia entra na equipe mais tarde' : 'Você controla um · os outros ajudam sozinhos · Olivia entra mais tarde', W / 2, 92, 14, '#fff', 'center');
  CHARS.forEach((id, i) => {
    const cx = i === 0 ? 235 : 565, fy = 336, on = SEL.c.slice(0, G.players).includes(i);
    ctx.fillStyle = 'rgba(8,8,32,.55)'; rrect(cx - 130, 108, 260, 250, 16); ctx.fill();
    for (let s = 0; s < G.players; s++) if (SEL.c[s] === i) { ctx.lineWidth = 4; ctx.strokeStyle = s === 0 ? '#ffd24a' : '#5fe0ff'; rrect(cx - 130 + s * 5, 108 + s * 5, 260 - s * 10, 250 - s * 10, 16); ctx.stroke(); }
    spr('big_' + id, cx, fy + Math.sin(G.t * 3 + i) * 2, i === 1, 1, .8);
    txt(CHAR_INFO[id][0], cx, 382, 26, on ? '#ffe27a' : '#fff', 'center'); txt(CHAR_INFO[id][1], cx, 400, 13, '#cfd6ff', 'center', null);
    for (let s = 0; s < G.players; s++) if (SEL.c[s] === i) {
      const col = s === 0 ? '#ffd24a' : '#5fe0ff';
      txt((G.players === 2 ? 'P' + (s + 1) : 'VOCÊ') + (SEL.ok[s] ? ' ✓ PRONTO' : ''), cx + (G.players === 2 ? (s ? 50 : -50) : 0), 132, 18, col, 'center');
    }
  });
  const hint = G.players === 2 ? 'P1: A/D + J   ·   P2: ←/→ + ,   (ou controles)' : (touchy() ? 'Toque no personagem para escolher' : '←/→ escolhe · ENTER ou J confirma · ESC volta');
  txt(hint, W / 2, 432, 14, '#dfe6ff', 'center');
}
function drawEnd() {
  BGS[5] = BGS[5] || makeBG(5);
  drawBG(BGS[5], G.t * 20); ctx.fillStyle = 'rgba(10,8,40,.62)'; ctx.fillRect(0, 0, W, H);
  const a = ATLAS.title; if (a) ctx.drawImage(atlasImg, a.x, a.y, a.w, a.h, W / 2 - a.w * .3, 100, a.w * .6, a.h * .6);
  txt('FIM', W / 2, 70, 56, '#ffe27a', 'center'); txt('9 anos de casados ♥', W / 2, 96, 20, '#ffd0e4', 'center');
  txt('Pontos: ' + Math.floor(G.score) + (G.players === 2 ? '  (2 jogadores)' : ''), W / 2, 242, 22, '#fff', 'center');
  txt('Digite seu nome para entrar no ranking', W / 2, 270, 16, '#ffd0e4', 'center');
  drawFx();
}
function drawRank() {
  BGS[5] = BGS[5] || makeBG(5);
  drawBG(BGS[5], G.t * 20); ctx.fillStyle = 'rgba(10,8,40,.72)'; ctx.fillRect(0, 0, W, H);
  txt('RANKING', W / 2, 60, 46, '#ffe27a', 'center', '#3a1a5a');
  const list = G.rank || [];
  ctx.fillStyle = 'rgba(8,8,32,.7)'; rrect(150, 78, 500, 316, 14); ctx.fill();
  if (!list.length) txt('Ninguém no ranking ainda. Termine o jogo para entrar!', W / 2, 240, 16, '#cfd6ff', 'center');
  list.forEach((r, i) => {
    const y = 112 + i * 28, hi = i === G.rankIdx;
    if (hi) { ctx.fillStyle = 'rgba(255,210,74,.22)'; rrect(160, y - 20, 480, 27, 8); ctx.fill(); }
    const col = hi ? '#ffe27a' : (i < 3 ? '#fff3a6' : '#fff');
    txt((i + 1) + '.', 182, y, 17, col, 'left'); txt(r.n, 220, y, 17, col, 'left');
    txt(r.m === 2 ? '2P' : '1P', 440, y, 13, '#7fe9ff', 'center', null); txt(String(r.s), 540, y, 17, col, 'right'); txt(r.d || '', 628, y, 11, '#9aa6d6', 'right', null);
  });
  if (Math.floor(G.t * 2) % 2 === 0) txt(touchy() ? 'Toque para voltar' : 'ENTER para voltar', W / 2, 428, 16, '#ffe27a', 'center');
  txt('Ranking salvo neste aparelho', W / 2, 412, 11, '#9aa6d6', 'center', null);
}
function update(dt) {
  G.t += dt; pollPads();
  if (PRESSED.KeyM) { muted = !muted; if (master) master.gain.value = muted ? 0 : .55; }
  switch (G.mode) {
    case 'title': if (confirmPressed()) { audioInit(); G.mode = 'menu'; MENU.t = 0; MENU.i = 0; } break;
    case 'menu': updateMenu(dt); break;
    case 'select': updateSelect(dt); break;
    case 'cut': updateCut(dt); break;
    case 'play': updatePlay(dt); break;
    case 'end': updFx(dt); cut.t += dt; if (Math.random() < .08) addFx({ k: 'fx_heart', x: rnd(40, 760), y: 440, z: 0, vz: rnd(40, 90), life: 3, s0: .8, s1: 1.4, a0: 1, a1: 0 }); break;
    case 'rank': cut.t += dt; if (confirmPressed() && cut.t > .5) { G.mode = cut.menu ? 'menu' : 'title'; } break;
  }
  if (G.mode !== 'cut' && G.mode !== 'play') musicOn = false;
  musicTick(G.mode === 'cut' ? cut.stage : G.stage);
  for (const k in PRESSED) delete PRESSED[k];
}
function draw() {
  ctx.clearRect(0, 0, W, H);
  if (!atlasReady) { ctx.fillStyle = '#10102a'; ctx.fillRect(0, 0, W, H); txt('Carregando...', W / 2, H / 2, 24, '#fff', 'center'); return; }
  switch (G.mode) {
    case 'title': drawTitle(); break;
    case 'menu': drawMenu(); break;
    case 'select': drawSelect(); break;
    case 'cut': drawCut(); break;
    case 'play': drawPlay(); break;
    case 'end': drawEnd(); break;
    case 'rank': drawRank(); break;
  }
}
let lastT = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
  try { update(dt); draw(); } catch (err) { console.error(err); window.__err = (window.__err || []).concat(String(err && err.stack || err)); }
  requestAnimationFrame(frame);
}
document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play' && S) G.paused = true; });
requestAnimationFrame(frame);
// ganchos para testes / depuração
window.__G = { G, get S() { return S; }, get party() { return party; }, get enemies() { return enemies; }, startStage: (i, players, ctrl) => { G.players = players || 1; G.ctrl = ctrl || ['pai', 'mae']; G.score = 0; startStage(i); }, startCut, PRESSED, KEYS, step: dt => { update(dt); draw(); }, saveRank, SEL, MENU };
