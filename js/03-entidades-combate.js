/* ============================ personagens ============================ */
const STATS = { pai: { hp: 110, spd: 135 }, mae: { hp: 95, spd: 152 }, fil: { hp: 70, spd: 165 } };
const COMBO = {
  pai: [
    { pose: 'pai_punch', pre: 'pai_idle', dur: .30, hit: .07, range: 64, dmg: 9, kb: 70, knock: false, lunge: 50 },
    { pose: 'pai_punch', pre: 'pai_idle', dur: .30, hit: .07, range: 64, dmg: 9, kb: 70, knock: false, lunge: 50 },
    { pose: 'pai_kick', pre: 'pai_walk1', dur: .42, hit: .12, range: 86, dmg: 13, kb: 230, knock: true, lunge: 70 }],
  mae: [
    { pose: 'mae_punch', pre: 'mae_idle', dur: .26, hit: .06, range: 66, dmg: 7, kb: 60, knock: false, lunge: 50 },
    { pose: 'mae_punch', pre: 'mae_idle', dur: .26, hit: .06, range: 66, dmg: 7, kb: 60, knock: false, lunge: 50 },
    { pose: 'mae_kick2', pre: 'mae_kick', dur: .42, hit: .12, range: 106, dmg: 11, kb: 240, knock: true, lunge: 40 }],
  fil: [{ pose: 'fil_kick', pre: 'fil_idle', dur: .34, hit: .08, shoot: true, dmg: 6 }]
};
const POSE = {
  pai: { idle: 'pai_idle', walk: ['pai_walk1', 'pai_walk2', 'pai_walk3', 'pai_walk2'], jump: 'pai_walk3', jkick: 'pai_kick2', hurt: 'pai_hurt', air: 'pai_hurt', lie: 'pai_lying', getup: 'pai_crouch' },
  mae: { idle: 'mae_idle', walk: ['mae_walk1', 'mae_walk2', 'mae_walk3', 'mae_walk2'], jump: 'mae_walk3', jkick: 'mae_kick2', hurt: 'mae_hurt', air: 'mae_hurt', lie: 'mae_lying', getup: 'mae_crouch' },
  fil: { idle: 'fil_idle', walk: ['fil_walk1', 'fil_walk2', 'fil_walk3', 'fil_walk2'], jump: 'fil_punch', jkick: 'fil_punch', hurt: 'fil_kick2', air: 'fil_hurt', lie: 'fil_lying', getup: 'fil_crouch' }
};
const PORTRAIT = { pai: 'por_pai', mae: 'por_mae', fil: 'por_fil' };
const ET = {
  b: { hp: 28, spd: 68, w: 20, dmg: 8, range: 54, rx: 24, ry: 21, legH: 13, score: 100 },
  B: { hp: 85, spd: 44, w: 30, dmg: 12, range: 72, rx: 34, ry: 33, legH: 16, score: 300, arm: 12 },
  t: { hp: 22, spd: 56, w: 18, dmg: 7, range: 0, rx: 16, ry: 26, legH: 14, score: 150 },
  X: { hp: 200, spd: 56, w: 58, dmg: 14, range: 90, score: 2000 }
};

/* ============================== estado ============================== */
const G = {
  mode: 'title', players: 1, ctrl: ['pai', 'mae'], rank: [], rankIdx: -1, stage: 0, score: 0, stageScore: 0, love: 0, best: 0, paused: false, god: false, auto: false,
  lastE: null, lastET: 0, t: 0, banner: null, shakeT: 0
};
try { G.best = +localStorage.getItem('nossa-historia-best') || 0; } catch (e) { }
let party = [], enemies = [], projs = [], items = [], fxs = [];
let hitstop = 0, shake = 0, flashW = 0;
let S = null;          // estágio em execução
let cut = null;        // cutscene
let BGS = {};

const stageDef = () => CONFIG.fases[G.stage];

function mkFighter(id, x, y) {
  return { team: 'p', id, x, y, z: 0, vx: 0, vy: 0, vz: 0, face: 1, hp: STATS[id].hp, maxhp: STATS[id].hp, state: 'idle', t: 0, walkPh: 0, slot: -1, combo: 0, comboT: 0, invul: 0, flash: 0, cool: 0, aiCool: 0, atk: null, atkT: 0, w: 16, jk: false, hitSet: null, queued: false };
}

/* ============================== efeitos ============================== */
function addFx(o) { fxs.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vz: 0, t: 0, life: .3, s0: 1, s1: 1, a0: 1, a1: 0, rot: 0, vr: 0, k: 'fx_burst', g: 0 }, o)); }
function fxHit(t, big) {
  addFx({ k: big ? 'fx_boom' : 'fx_burst', x: t.x, y: t.y, z: (t.z || 0) + 44, life: big ? .28 : .2, s0: .5, s1: big ? 1.25 : .95, rot: rnd(-.4, .4) });
}
function fxDust(a) {
  for (let i = -1; i <= 1; i += 2) addFx({ k: pick(['fx_dust1', 'fx_dust2']), x: a.x + i * 6, y: a.y, z: 8, vx: i * 40, vz: 12, life: .4, s0: .5, s1: 1, a0: .9, a1: 0 });
}
function fxHeartBurst(x, y, n) {
  for (let i = 0; i < n; i++) addFx({ k: 'fx_heart', x: x + rnd(-30, 30), y, z: rnd(20, 70), vx: rnd(-25, 25), vz: rnd(40, 90), life: rnd(.8, 1.3), s0: .7, s1: 1.1, a0: 1, a1: 0 });
}
function updFx(dt) {
  for (const f of fxs) { f.t += dt; f.x += f.vx * dt; f.z += f.vz * dt; f.vz -= f.g * dt; f.rot += f.vr * dt; }
  fxs = fxs.filter(f => f.t < f.life);
}
function drawFx() {
  for (const f of fxs) {
    const p = f.t / f.life, s = f.s0 + (f.s1 - f.s0) * p, a = f.a0 + (f.a1 - f.a0) * p;
    if (f.txt) { ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); txt(f.txt, f.x, f.y - f.z, f.size || 16, f.col || '#fff', 'center'); ctx.restore(); }
    else { ctx.save(); ctx.globalAlpha = clamp(a, 0, 1); sprC(f.k, f.x, f.y - f.z, s, 1, f.rot); ctx.restore(); }
  }
}

/* ============================== combate ============================== */
const isDownish = a => a.state === 'down' || a.state === 'lie' || a.state === 'getup' || a.state === 'dead';
function goDown(t, dir, kb) {
  t.state = 'down'; t.t = 0; t.vx = dir * kb; t.vz = 240; t.z = Math.max(t.z, 1); t.face = -dir; t.atk = null; t.jk = false; t.hitDone = false;
}
function damage(t, src, dmg, kb, knock) {
  if (isDownish(t) || t.invul > 0) return false;
  if (t.team === 'p' && G.god) return false;
  const mult = t.tired ? 1.5 : 1;
  t.hp -= dmg * mult * (src.team === 'p' && t.team === 'e' ? 3 : 1); t.flash = .14;
  const dir = src.x <= t.x ? 1 : -1;
  fxHit(t, knock || t.hp <= 0);
  sfx(knock ? 'heavy' : 'hit');
  hitstop = Math.max(hitstop, knock ? .09 : .05);
  if (src.team === 'p') G.love = Math.min(100, G.love + dmg * .9);
  if (t.team === 'e') { G.lastE = t; G.lastET = 2.4; if (src.team === 'p') G.score += Math.round(dmg * 5); }
  else { shake = Math.max(shake, 4); t.invul = .45; sfx('hurt'); }
  if (t.hp <= 0) { t.hp = 0; goDown(t, dir, Math.max(kb, 200)); return true; }
  if (t.armor) { t.vx += dir * kb * .1; return true; }
  if (knock || t.z > 0) goDown(t, dir, Math.max(kb, 160));
  else { t.state = 'hurt'; t.t = 0; t.stun = .3; t.vx = dir * kb; t.face = -dir; t.atk = null; t.hitDone = false; }
  return true;
}
function meleeHit(a, range, dmg, kb, knock, depth) {
  const targets = a.team === 'p' ? enemies : party;
  let hit = false;
  for (const t of targets) {
    if (isDownish(t) || t.invul > 0) continue;
    if (a.hitSet && a.hitSet.has(t)) continue;
    const dx = (t.x - a.x) * a.face;
    if (dx > -14 && dx < range + (t.w || 16) * .6 && Math.abs(t.y - a.y) < (depth || 24) && Math.abs((t.z || 0) - (a.z || 0)) < 50) {
      if (a.hitSet) a.hitSet.add(t);
      if (damage(t, a, dmg, kb, knock)) hit = true;
    }
  }
  return hit;
}
function shootStar(a) {
  projs.push({ team: 'p', k: 'fx_star', x: a.x + a.face * 24, y: a.y, z: 40 + a.z, vx: a.face * 330, dmg: 6, life: 1.1, rot: 0, kb: 70 });
  sfx('star');
}
function startAttack(a) {
  const list = COMBO[a.id];
  const step = a.comboT > 0 ? a.combo % list.length : 0;
  a.atk = list[step]; a.combo = (step + 1) % list.length; a.state = 'atk'; a.atkT = 0; a.hitDone = false; a.queued = false;
  a.hitSet = new Set(); sfx('swing');
}
function startSpecial(a) {
  a.state = 'special'; a.t = 0; a.sdone = false; a.invul = .9; G.love = 0; sfx('special');
}
function doSpecial(a) {
  addFx({ k: 'fx_swirl', x: a.x, y: a.y, z: 30, life: .7, s0: .6, s1: 5, a0: 1, a1: 0, vr: 5 });
  addFx({ k: 'fx_swirl', x: a.x, y: a.y, z: 30, life: .6, s0: .4, s1: 3.6, a0: 1, a1: 0, vr: -6 });
  flashW = .35; shake = 8;
  for (const e of enemies) if (!isDownish(e) && Math.abs(e.x - a.x) < 200 && Math.abs(e.y - a.y) < 100) { e.invul = 0; damage(e, a, 34, 280, true); }
  for (const p of party) if (p.state !== 'dead' && Math.abs(p.x - a.x) < 200) { p.hp = Math.min(p.maxhp, p.hp + 30); fxHeartBurst(p.x, p.y, 3); }
  for (const pr of projs) if (pr.team === 'e') pr.life = 0;
}

/* ===================== jogadores (e aliados controlados por IA) ===================== */
function updPlayer(a, dt, inp) {
  a.t += dt;
  if (a.invul > 0) a.invul -= dt; if (a.flash > 0) a.flash -= dt; if (a.comboT > 0) a.comboT -= dt; if (a.cool > 0) a.cool -= dt;
  const spd = STATS[a.id].spd;
  switch (a.state) {
    case 'idle': case 'walk': {
      let mx = inp.mx, my = inp.my; const len = Math.hypot(mx, my); if (len > 1) { mx /= len; my /= len; }
      const sp = spd * (inp.run ? 1.25 : 1);
      a.x += mx * sp * dt; a.y += my * sp * .7 * dt;
      if (mx) a.face = mx > 0 ? 1 : -1;
      if (inp.face && !mx) a.face = inp.face;
      const mv = len > .1; a.state = mv ? 'walk' : 'idle'; if (mv) a.walkPh += dt * 9;
      if (inp.jump) { a.state = 'jump'; a.vz = 330; a.z = .1; a.jvx = mx * spd * .9; a.jvy = my * spd * .5; a.jk = false; a.hitSet = null; sfx('jump'); }
      else if (inp.atk && a.cool <= 0) startAttack(a);
      else if (inp.sp && G.love >= 100) startSpecial(a);
      break;
    }
    case 'atk': {
      a.atkT += dt; const at = a.atk;
      if (at.lunge && a.atkT < at.hit + .12) a.x += a.face * at.lunge * dt;
      if (!a.hitDone && a.atkT >= at.hit) {
        a.hitDone = true;
        if (at.shoot) shootStar(a); else meleeHit(a, at.range, at.dmg, at.kb, at.knock);
      }
      if (inp.atk && a.atkT >= at.hit) a.queued = true;
      if (a.atkT >= at.dur) {
        a.comboT = .4; a.state = 'idle';
        if (a.queued) startAttack(a); else a.cool = at.shoot ? .12 : .02;
      }
      break;
    }
    case 'jump': {
      let mx = inp.mx; a.x += (a.jvx || 0) * dt + mx * 20 * dt; a.y = clamp(a.y + (a.jvy || 0) * dt, Y0, Y1);
      if (mx) a.face = mx > 0 ? 1 : -1;
      a.vz -= 900 * dt; a.z += a.vz * dt;
      if (inp.atk && !a.jk) {
        if (a.id === 'fil') { a.jk = true; shootStar(a); }
        else { a.jk = true; a.hitSet = new Set(); sfx('swing'); }
      }
      if (a.jk && a.id !== 'fil') meleeHit(a, 52, 10, 220, true, 26);
      if (a.z <= 0) { a.z = 0; a.vz = 0; a.state = 'idle'; a.jk = false; a.hitSet = null; fxDust(a); }
      break;
    }
    case 'special':
      if (a.t >= .18 && !a.sdone) { a.sdone = true; doSpecial(a); }
      if (a.t >= .6) a.state = 'idle';
      break;
    case 'hurt':
      a.x += a.vx * dt; a.vx *= Math.pow(.02, dt);
      if (a.t >= a.stun) a.state = 'idle';
      break;
    default: updDownish(a, dt);
  }
  if (a.state === 'idle' || a.state === 'walk') { a.vx = 0; }
}
function updDownish(a, dt) {
  a.t += 0; // (o tempo já é acumulado pelo chamador)
  if (a.state === 'down') {
    a.x += a.vx * dt; a.vz -= 900 * dt; a.z += a.vz * dt;
    if (a.z <= 0) {
      a.z = 0; a.vz = 0; a.vx *= .5; fxDust(a); sfx('hit');
      if (a.hp <= 0) { a.state = 'dead'; a.t = 0; onDeath(a); } else { a.state = 'lie'; a.t = 0; }
    }
  } else if (a.state === 'lie') {
    a.x += a.vx * dt; a.vx *= Math.pow(.01, dt);
    if (a.t > .6) { a.state = 'getup'; a.t = 0; a.invul = 1.3; }
  } else if (a.state === 'getup') {
    if (a.t > .3) { a.state = a.team === 'e' ? 'walk' : 'idle'; a.cool = .3; if (a.team === 'e') a.cd = rnd(.6, 1.4); }
  } else if (a.state === 'dead') {
    a.x += a.vx * dt; a.vx *= Math.pow(.01, dt);
  }
}
function onDeath(a) {
  if (a.team === 'p') { sfx('die'); return; }
  G.score += ET[a.type].score; sfx('die');
  const dropHeart = (a.type === 'X') ? 2 : (Math.random() < .2 ? 1 : 0);
  for (let i = 0; i < dropHeart; i++) items.push({ k: 'heart', x: a.x + i * 20, y: a.y, z: 20, vz: 150, life: 9 });
  if (a.type !== 'X' && Math.random() < .3) items.push({ k: 'star', x: a.x - 10, y: a.y, z: 20, vz: 130, life: 8 });
  if (a.type === 'X') { fxHeartBurst(a.x, a.y, 10); flashW = .5; shake = 10; }
}
function nearestEnemy(a, maxdx) {
  let best = null, bd = 1e9;
  for (const e of enemies) {
    if (isDownish(e)) continue;
    const d = Math.abs(e.x - a.x) + Math.abs(e.y - a.y) * 1.4;
    if (d < bd && (!maxdx || Math.abs(e.x - a.x) < maxdx)) { bd = d; best = e; }
  }
  return best;
}
function allyInput(a, lead, idx) {
  const inp = { mx: 0, my: 0, atk: false, jump: false, sp: false, face: 0, run: false };
  a.aiCool -= 1 / 60;
  const tgt = nearestEnemy(a, 330);
  const near = enemies.filter(e => !isDownish(e) && Math.abs(e.x - a.x) < 180).length;
  const hurtAlly = party.some(p => p.state !== 'dead' && p.hp < p.maxhp * .35);
  if (G.love >= 100 && (near >= 2 || (hurtAlly && near >= 1)) && a.state !== 'special') { inp.sp = true; return inp; }
  let gx, gy;
  if (tgt) {
    if (a.id === 'fil') {
      const side = a.x < tgt.x ? -1 : 1; gx = tgt.x + side * 190; gy = tgt.y;
      if (Math.abs(a.y - tgt.y) < 16 && Math.abs(a.x - tgt.x) < 300 && Math.abs(a.x - tgt.x) > 80) { inp.face = sgn(tgt.x - a.x); if (a.aiCool <= 0) { inp.atk = true; a.aiCool = rnd(.45, .8); } }
    } else {
      const range = COMBO[a.id][0].range - 18;
      gx = tgt.x - sgn(tgt.x - a.x || 1) * range * .8; gy = tgt.y;
      if (Math.abs(a.x - tgt.x) < range + 12 && Math.abs(a.y - tgt.y) < 14) { inp.face = sgn(tgt.x - a.x) || 1; if (a.aiCool <= 0) { inp.atk = true; a.aiCool = rnd(.18, .5); } }
    }
  } else { gx = lead.x - 70 - idx * 46; gy = lead.y + (idx % 2 ? 26 : -26); }
  if (Math.abs(gx - a.x) > 8) inp.mx = sgn(gx - a.x);
  if (Math.abs(gy - a.y) > 6) inp.my = sgn(gy - a.y);
  if (!tgt && Math.abs(lead.x - a.x) > 150) inp.run = true;
  return inp;
}

/* ============================== inimigos ============================== */
function spawnEnemy(type, x, y) {
  const def = stageDef(), T = ET[type];
  const isBoss = type === 'X';
  const info = isBoss ? { n: def.boss.nome, c: '#fff', d: '#000', m: '' } : def.inim[type];
  const e = {
    team: 'e', type, x, y, z: 0, vx: 0, vy: 0, vz: 0, face: -1, hp: Math.round((isBoss ? def.boss.hp : T.hp) * (G.players === 2 ? 1.3 : 1)), maxhp: Math.round((isBoss ? def.boss.hp : T.hp) * (G.players === 2 ? 1.3 : 1)),
    state: 'walk', t: 0, walkPh: Math.random() * 6, flash: 0, invul: 0, w: T.w, cd: rnd(.5, 1.5), name: info.n, col: info.c, dark: info.d, mark: info.m,
    moving: false, armor: isBoss, tired: false, minions: false, hitDone: false
  };
  if (isBoss) { e.tipo = def.boss.tipo; e.cd = 1.8; }
  enemies.push(e); return e;
}
function nearestPlayer(e) {
  let best = null, bd = 1e9;
  for (const p of party) { if (p.state === 'dead') continue; const d = Math.abs(p.x - e.x) + Math.abs(p.y - e.y) * 1.2; if (d < bd) { bd = d; best = p; } }
  return best;
}
const attackersNow = () => enemies.filter(e => e.state === 'windup' || e.state === 'strike').length;
function updEnemy(e, dt) {
  e.t += dt;
  if (e.flash > 0) e.flash -= dt; if (e.invul > 0) e.invul -= dt;
  if (e.type === 'X') return updBoss(e, dt);
  const T = ET[e.type];
  if (!e.inView && e.state === 'walk') { const cx = S.cam.x + W / 2; e.face = sgn(cx - e.x) || 1; e.x += e.face * T.spd * 1.3 * dt; e.moving = true; e.walkPh += dt * 7; return; }
  switch (e.state) {
    case 'walk': {
      const tgt = nearestPlayer(e); e.moving = false;
      if (!tgt) break;
      e.cd -= dt;
      const dx = tgt.x - e.x, dy = tgt.y - e.y; e.face = dx >= 0 ? 1 : -1;
      let gx, gy = tgt.y;
      if (e.type === 't') {
        const want = 230; const adx = Math.abs(dx);
        gx = adx < 180 ? e.x - e.face * 60 : (adx > 290 ? tgt.x - e.face * want : e.x);
        if (adx >= 180 && adx <= 320 && Math.abs(dy) < 14 && e.cd <= 0) { e.state = 'throw'; e.t = 0; e.hitDone = false; break; }
      } else {
        const canAtk = attackersNow() < 2;
        const stand = T.range - 14;
        if (canAtk) gx = tgt.x - e.face * stand; else gx = tgt.x - e.face * (110 + (e.maxhp % 3) * 20);
        if (canAtk && e.cd <= 0 && Math.abs(dx) < T.range - 6 && Math.abs(dy) < 12) { e.state = 'windup'; e.t = 0; e.hitDone = false; break; }
      }
      const sx = Math.abs(gx - e.x) > 6 ? sgn(gx - e.x) : 0, sy = Math.abs(gy - e.y) > 5 ? sgn(gy - e.y) : 0;
      e.x += sx * T.spd * dt; e.y += sy * T.spd * .75 * dt; e.moving = !!(sx || sy); if (e.moving) e.walkPh += dt * 7;
      break;
    }
    case 'windup': if (e.t >= .4) { e.state = 'strike'; e.t = 0; e.hitDone = false; sfx('swing'); } break;
    case 'strike':
      if (!e.hitDone) { e.hitDone = true; meleeHit(e, T.range, T.dmg, e.type === 'B' ? 200 : 120, e.type === 'B'); }
      if (e.t >= .2) { e.state = 'recover'; e.t = 0; }
      break;
    case 'recover': if (e.t >= .45) { e.state = 'walk'; e.cd = rnd(.9, 2.1); } break;
    case 'throw':
      if (!e.hitDone && e.t >= .55) {
        e.hitDone = true;
        projs.push({ team: 'e', k: 'ammo', txt: stageDef().ammo, x: e.x + e.face * 24, y: e.y, z: 46, vx: e.face * 230, dmg: 8, life: 2.6, rot: 0, kb: 110 });
        sfx('blip');
      }
      if (e.t >= .95) { e.state = 'walk'; e.cd = rnd(1.4, 2.6); }
      break;
    case 'hurt':
      e.x += e.vx * dt; e.vx *= Math.pow(.02, dt);
      if (e.t >= e.stun) { e.state = 'walk'; e.cd = Math.min(e.cd, rnd(.3, 1)); }
      break;
    default: updDownish(e, dt);
  }
}
function updBoss(e, dt) {
  const tgt = nearestPlayer(e);
  const T = ET.X;
  if (!e.inView && e.state === 'walk') { e.face = -1; e.x -= 90 * dt; e.moving = true; e.walkPh += dt * 6; return; }
  if (e.state === 'down' || e.state === 'lie' || e.state === 'dead' || e.state === 'getup') { updDownish(e, dt); return; }
  if (!e.minions && e.hp < e.maxhp * .5) {
    e.minions = true;
    const sd = stageDef(); S.spawnQ.push({ t: .2, type: 'b', side: -1 }, { t: .8, type: 'b', side: 1 });
    S.banner = { txt: 'REFORÇOS!', sub: '', t: 0 }; sfx('warn');
  }
  if (!tgt) return;
  const dx = tgt.x - e.x, dy = tgt.y - e.y;
  switch (e.state) {
    case 'walk': {
      e.moving = false; e.tired = false; e.cd -= dt; e.face = dx >= 0 ? 1 : -1;
      const stand = 130; const gx = tgt.x - e.face * stand;
      if (Math.abs(dx) > stand + 10) { e.x += sgn(gx - e.x) * T.spd * dt; e.moving = true; e.walkPh += dt * 6; }
      if (Math.abs(dy) > 6) { e.y += sgn(dy) * T.spd * .8 * dt; e.moving = true; }
      if (e.cd <= 0) {
        if (Math.abs(dx) > 220 || Math.random() < .5) { e.state = 'cwind'; e.t = 0; sfx('warn'); }
        else { e.state = 'swind'; e.t = 0; sfx('warn'); }
      }
      break;
    }
    case 'cwind': // preparando a investida (alinha na faixa do alvo)
      e.face = dx >= 0 ? 1 : -1; if (Math.abs(dy) > 4) e.y += sgn(dy) * 150 * dt;
      if (e.t >= .95) { e.state = 'charge'; e.t = 0; e.hitSet = new Set(); sfx('boss'); }
      break;
    case 'charge':
      e.x += e.face * 400 * dt; e.walkPh += dt * 20;
      if (e.t % .12 < dt) addFx({ k: 'fx_dust1', x: e.x - e.face * 40, y: e.y, z: 10, life: .35, s0: .5, s1: 1, a0: .8, a1: 0 });
      for (const p of party) {
        if (p.state === 'dead' || isDownish(p) || p.invul > 0) continue;
        if (Math.abs(p.x - e.x) < T.w + 14 && Math.abs(p.y - e.y) < 26 && p.z < 40) damage(p, e, 16, 300, true);
      }
      if (e.t >= .85 || e.x < S.cam.x - 10 || e.x > S.cam.x + W + 10) { e.state = 'tired'; e.t = 0; e.tired = true; e.x = clamp(e.x, S.cam.x + 40, S.cam.x + W - 40); }
      break;
    case 'tired': if (e.t >= 1.2) { e.state = 'walk'; e.cd = rnd(1.1, 2); e.tired = false; } break;
    case 'swind': e.face = dx >= 0 ? 1 : -1; if (e.t >= .7) { e.state = 'slam'; e.t = 0; e.hitDone = false; } break;
    case 'slam':
      if (!e.hitDone) {
        e.hitDone = true; shake = 9; sfx('heavy');
        addFx({ k: 'fx_boom', x: e.x, y: e.y, z: 24, life: .4, s0: 1, s1: 3, a0: 1, a1: 0 });
        addFx({ k: 'fx_burst', x: e.x, y: e.y, z: 14, life: .35, s0: 1, s1: 4.5, a0: .9, a1: 0 });
        for (const p of party) if (p.state !== 'dead' && !isDownish(p) && p.invul <= 0 && Math.abs(p.x - e.x) < 165 && Math.abs(p.y - e.y) < 70 && p.z < 30) damage(p, e, 14, 260, true);
      }
      if (e.t >= .55) { e.state = 'walk'; e.cd = rnd(1, 1.9); }
      break;
  }
}
function updProjs(dt) {
  for (const p of projs) {
    p.x += p.vx * dt; p.life -= dt; p.rot += dt * 10;
    const targets = p.team === 'p' ? enemies : party;
    for (const t of targets) {
      if (isDownish(t) || t.invul > 0) continue;
      if (Math.abs(t.x - p.x) < (t.w || 16) + 10 && Math.abs(t.y - p.y) < 18 && Math.abs((t.z || 0) + 30 - p.z) < 44) {
        damage(t, { x: p.x - sgn(p.vx) * 10, team: p.team }, p.dmg, p.kb, false); p.life = 0; break;
      }
    }
  }
  projs = projs.filter(p => p.life > 0 && p.x > S.cam.x - 80 && p.x < S.cam.x + W + 80);
}
function updItems(dt) {
  for (const it of items) {
    it.life -= dt;
    if (it.z > 0 || it.vz > 0) { it.vz -= 600 * dt; it.z += it.vz * dt; if (it.z < 0) { it.z = 0; it.vz = 0; } }
    for (const p of party) {
      if (p.state === 'dead' || isDownish(p)) continue;
      if (Math.abs(p.x - it.x) < 26 && Math.abs(p.y - it.y) < 20 && it.z < 30) {
        if (it.k === 'heart') { if (p.hp >= p.maxhp && p.slot < 0) continue; p.hp = Math.min(p.maxhp, p.hp + 35); addFx({ txt: '+HP', x: p.x, y: p.y, z: 90, vz: 40, life: .8, col: '#ff9ac2', size: 14 }); }
        else { G.score += 300; G.love = Math.min(100, G.love + 15); addFx({ txt: '+300', x: p.x, y: p.y, z: 90, vz: 40, life: .8, col: '#ffe27a', size: 14 }); }
        sfx('pick'); it.life = 0; break;
      }
    }
  }
  items = items.filter(i => i.life > 0);
}
