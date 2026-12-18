/* =====================================================================
   NOSSA HISTÓRIA DE AMOR — um beat 'em up em 5 fases (2011 → 2026)
   Tudo que você pode querer editar (textos, anos, inimigos, ondas)
   está no objeto CONFIG logo abaixo.
   ===================================================================== */
const CONFIG = {
  titulo: 'NOSSA HISTÓRIA DE AMOR',
  subtitulo: 'O jogo  ·  2011 → 2026',
  final: [
    'Fim.',
    'De 2011 a 2026, cada fase foi vencida lado a lado.',
    '9 anos de casados — e a melhor fase é a que vivemos juntos.',
    'E o melhor de tudo: o jogo continua... ♥'
  ],
  // Legenda: b = inimigo comum, B = brutamontes, t = arremessador, X = chefe
  fases: [
    { ano: 2011, titulo: 'O Primeiro Encontro', tema: 1, bpm: 118, raiz: 60,
      nomes: { pai: 'ELE', mae: 'ELA' },
      intro: ['2011. Dois caminhos que ainda não sabiam que iam se cruzar...',
              'No meio da timidez e das dúvidas, uma conversa muda tudo.',
              'Ajude os dois a se encontrarem!'],
      outro: ['Foi ali que tudo começou.',
              'Uma conversa, um sorriso... e o coração nunca mais voltou ao normal.'],
      waves: [{ at: 320, e: 'bbb' }, { at: 960, e: 'X' }],
      boss: { nome: 'Borboletas na Barriga', hp: 110, tipo: 'butterfly' },
      ammo: '?',
      inim: {
        b: { n: 'Timidez',      c: '#c58cf0', d: '#7a49b8', m: '?' },
        B: { n: 'Insegurança',  c: '#8f7bff', d: '#4b3aa6', m: '?' },
        t: { n: 'Ansiedade',    c: '#f58ac6', d: '#b24b8a', m: '?' } } },

    { ano: 2015, titulo: 'O Pedido', tema: 2, bpm: 100, raiz: 57,
      nomes: { pai: 'NOIVO', mae: 'NOIVA' },
      intro: ['2015. Quatro anos de histórias, risadas e planos.',
              'Chegou a hora da pergunta mais importante de todas.',
              'Mas até o pedido, existem alguns obstáculos...'],
      outro: ['Ele pediu... e ela disse SIM!',
              'Noivado: agora os dois já sonhavam com o grande dia.'],
      waves: [{ at: 320, e: 'bbtb' }, { at: 960, e: 'X' }],
      boss: { nome: 'O Anel Teimoso', hp: 140, tipo: 'ring' },
      ammo: '$',
      inim: {
        b: { n: 'Conta a Pagar',       c: '#6fd18a', d: '#2f8a4e', m: '$' },
        B: { n: 'Orçamento Estourado', c: '#3fae66', d: '#1f6b3b', m: '$' },
        t: { n: 'Nervosismo',          c: '#ffb86b', d: '#c47a2c', m: '!' } } },

    { ano: 2017, titulo: 'O Grande Dia', tema: 3, bpm: 108, raiz: 62,
      nomes: { pai: 'NOIVO', mae: 'NOIVA' },
      intro: ['2017. O grande dia chegou!',
              'Flores, família, amigos... e alguns imprevistos de última hora.',
              'Nada vai estragar essa festa!'],
      outro: ['Sim! Diante de quem mais amava os dois, eles se casaram.',
              'Uma nova história começava ali.'],
      waves: [{ at: 320, e: 'bbt' }, { at: 960, e: 'bB' }, { at: 1600, e: 'X' }],
      boss: { nome: 'Chuva de Última Hora', hp: 170, tipo: 'cloud' },
      ammo: '!',
      inim: {
        b: { n: 'Imprevisto', c: '#ffcc55', d: '#c78a1b', m: '!' },
        B: { n: 'Atraso',     c: '#f29a3d', d: '#a3581a', m: '!' },
        t: { n: 'Pendência',  c: '#ff8fa3', d: '#b04960', m: '!' } } },

    { ano: 2023, titulo: 'A Chegada de Olivia', tema: 4, bpm: 84, raiz: 55,
      nomes: { pai: 'PAI', mae: 'MÃE' },
      intro: ['2023. Madrugada. Hora de correr para a maternidade!',
              'Nada vai impedir o encontro mais esperado das suas vidas.'],
      outro: ['Chegaram ao hospital. É a hora!', 'E então... nasce Olivia! ♥',
              'O amor da família ganhou o seu maior superpoder.',
              'Olivia entra para a equipe!'],
      waves: [{ at: 320, e: 'bbt' }, { at: 960, e: 'bBt' }, { at: 1600, e: 'X' }],
      boss: { nome: 'Trânsito da Madrugada', hp: 200, tipo: 'car' },
      ammo: '!',
      inim: {
        b: { n: 'Mala Esquecida', c: '#58b4ff', d: '#2a6fb3', m: 'SOS' },
        B: { n: 'Sinal Vermelho', c: '#e5564a', d: '#9a2a22', m: '!' },
        t: { n: 'Pressa',         c: '#ffd34d', d: '#b88a12', m: '!!' } } },

    { ano: 2026, titulo: '9 Anos de Casados', tema: 5, bpm: 112, raiz: 60,
      nomes: { pai: 'PAI', mae: 'MÃE', fil: 'OLIVIA' },
      intro: ['2026. 9 anos de casados! A família agora é de três.',
              'A rotina, o cansaço e as segundas-feiras tentam atrapalhar...',
              'Mas nenhum desafio é maior que o amor desses três!'],
      outro: [],
      waves: [{ at: 320, e: 'bbt' }, { at: 960, e: 'tBb' }, { at: 1600, e: 'X' }],
      boss: { nome: 'Rotina Gigante', hp: 250, tipo: 'clock' },
      ammo: 'R$',
      inim: {
        b: { n: 'Segunda-feira', c: '#9aa9c4', d: '#56658a', m: 'SEG' },
        B: { n: 'Cansaço',       c: '#6f82a8', d: '#38476b', m: 'Zz' },
        t: { n: 'Conta de Luz',  c: '#ffd24f', d: '#b98f13', m: 'R$' } } }
  ]
};

/* ============================ utilidades ============================ */
const W = 800, H = 450, FLOOR_Y = 270, Y0 = 292, Y1 = 432;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const sgn = v => v > 0 ? 1 : v < 0 ? -1 : 0;

let cv = document.getElementById('c');
cv.width = W; cv.height = H;
let ctx = cv.getContext('2d');
const mainCtx = ctx;

const atlasImg = new Image();
let atlasReady = false;
atlasImg.onload = () => { atlasReady = true; };
atlasImg.src = ATLAS_DATA_URL;   // js/00-atlas.js
const ATLAS = ATLAS_JSON;

// ---------- Imagens externas (pasta assets/) ----------
// Fotos de fundo (opcionais): assets/cenarios/cenario1.jpg ... cenario5.jpg, uma por fase.
// Se o arquivo existir, ele vira o fundo da fase; senão usa o cenário desenhado.
const PHOTO = {}, PHOTO_SRC = { 1: 'assets/cenarios/cenario1.jpg', 2: 'assets/cenarios/cenario2.jpg', 3: 'assets/cenarios/cenario3.jpg', 4: 'assets/cenarios/cenario4.jpg', 5: 'assets/cenarios/cenario5.jpg' };
for (const k in PHOTO_SRC) { const im = new Image(); im.onload = () => { PHOTO[k] = im; }; im.onerror = () => { }; im.src = PHOTO_SRC[k]; }

// Sprites de cenário: nome -> assets/<pasta>/<arquivo>.png
const PROP = {};
const PROP_FILES = {
  cenario: ['batata', 'mesa1', 'mesa2', 'mesa3', 'mesa4', 'arco'],
  veiculos: ['cpark', 'cf0', 'cf1', 'cf2', 'cf3', 'cf4', 'pl0', 'pl1', 'pl2', 'pl3', 'pl4'],
  hospital: ['hosp', 'amb', 'desk', 'monitor', 'trolley', 'bed1', 'bed2', 'curtain', 'wheel', 'stretch', 'monitor2', 'sign', 'plant2', 'kitiv', 'ext', 'exitd', 'bench', 'chair', 'plant', 'entrada', 'elev']
};
for (const dir in PROP_FILES) for (const f of PROP_FILES[dir]) {
  const key = dir === 'hospital' ? 'h_' + f : f;
  const im = new Image(); im.onload = () => { PROP[key] = im; }; im.onerror = () => { }; im.src = 'assets/' + dir + '/' + f + '.png';
}

// Fotos das fases (assets/fotos/): [outdoor, polaroid do fim da fase, outdoor extra]
const BOARD = {}, BOARD2 = {}, BOARD3 = {};
const FOTOS = {
  1: ['2011-namoro.jpg'],
  2: ['2015-noivado.jpg'],
  3: ['2017-casamento-cerimonia.jpg', '2017-casamento-beijo.jpg', '2017-lua-de-mel.jpg'],
  4: ['2023-nascimento-mae-olivia.jpg', '2023-nascimento-familia.jpg'],
  5: ['2026-familia.jpg']
};
for (const k in FOTOS) [BOARD, BOARD2, BOARD3].forEach((dest, i) => {
  if (!FOTOS[k][i]) return;
  const im = new Image(); im.onload = () => { dest[k] = im; }; im.onerror = () => { }; im.src = 'assets/fotos/' + FOTOS[k][i];
});

function spr(name, x, y, flip, alpha, scale) {
  const a = ATLAS[name]; if (!a) return;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  if (flip) ctx.scale(-1, 1);
  if (scale && scale !== 1) ctx.scale(scale, scale);
  if (alpha !== undefined && alpha !== 1) ctx.globalAlpha *= alpha;
  ctx.drawImage(atlasImg, a.x, a.y, a.w, a.h, -a.ax, -a.ay, a.w, a.h);
  ctx.restore();
}
function sprC(name, x, y, scale, alpha, rot) {
  const a = ATLAS[name]; if (!a) return;
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(rot);
  ctx.scale(scale || 1, scale || 1);
  if (alpha !== undefined) ctx.globalAlpha *= alpha;
  ctx.drawImage(atlasImg, a.x, a.y, a.w, a.h, -a.w / 2, -a.h / 2, a.w, a.h);
  ctx.restore();
}
function rrect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function txtFit(s, x, y, size, col, align, outline, maxW) {
  ctx.font = 'bold ' + size + 'px "Trebuchet MS","Verdana",sans-serif';
  const w = ctx.measureText(s).width; if (w > maxW) size = Math.floor(size * maxW / w);
  txt(s, x, y, size, col, align, outline);
}
function txt(s, x, y, size, col, align, outline) {
  ctx.font = 'bold ' + (size || 14) + 'px "Trebuchet MS","Verdana",sans-serif';
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
  if (outline !== null) {
    ctx.lineWidth = Math.max(2, (size || 14) / 4); ctx.strokeStyle = outline || '#10102a'; ctx.lineJoin = 'round';
    ctx.strokeText(s, x, y);
  }
  ctx.fillStyle = col || '#fff'; ctx.fillText(s, x, y);
}
function mkCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* ============================== áudio ============================== */
let AC = null, master = null, muted = false, musicOn = false, mNext = 0, mStep = 0;
function audioInit() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
    mNext = AC.currentTime + 0.1;
  } catch (e) { AC = null; }
}
function toneAt(f, when, d, type, v, slide) {
  if (!AC || muted) return;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'square';
  o.frequency.setValueAtTime(f, when);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), when + d);
  g.gain.setValueAtTime(v || 0.1, when);
  g.gain.exponentialRampToValueAtTime(0.001, when + d);
  o.connect(g); g.connect(master); o.start(when); o.stop(when + d + 0.03);
}
function tone(f, d, type, v, slide, delay) { if (AC) toneAt(f, AC.currentTime + (delay || 0), d, type, v, slide); }
function noiseBurst(d, v) {
  if (!AC || muted) return;
  const n = Math.floor(AC.sampleRate * d), buf = AC.createBuffer(1, n, AC.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), g = AC.createGain(); g.gain.value = v || 0.1;
  s.buffer = buf; s.connect(g); g.connect(master); s.start();
}
const SFX = {
  hit() { tone(190, .09, 'square', .12, -110); noiseBurst(.06, .09); },
  heavy() { tone(120, .2, 'sawtooth', .14, -70); noiseBurst(.16, .15); },
  swing() { tone(520, .06, 'triangle', .04, -260); },
  jump() { tone(260, .14, 'square', .05, 260); },
  hurt() { tone(320, .22, 'sawtooth', .09, -220); },
  pick() { tone(660, .07, 'square', .07); tone(990, .12, 'square', .07, 0, .07); },
  star() { tone(880, .07, 'square', .05, 420); },
  special() { for (let i = 0; i < 7; i++) tone(400 + i * 110, .2, 'triangle', .08, 0, i * .05); },
  clear() { [523, 659, 784, 1047].forEach((f, i) => tone(f, .28, 'square', .08, 0, i * .13)); },
  boss() { tone(90, .6, 'sawtooth', .13, -40); tone(120, .6, 'square', .05, -40, .1); },
  blip() { tone(920, .03, 'square', .035); },
  die() { tone(280, .45, 'sawtooth', .1, -220); },
  warn() { tone(440, .08, 'square', .05); tone(440, .08, 'square', .05, 0, .12); }
};
function sfx(n) { try { SFX[n] && SFX[n](); } catch (e) { } }
function midi(m) { return 440 * Math.pow(2, (m - 69) / 12); }
function musicTick(stageIdx) {
  if (!AC || muted || !musicOn) return;
  const st = CONFIG.fases[stageIdx] || CONFIG.fases[0];
  const spb = 60 / st.bpm / 4;
  if (mNext < AC.currentTime - 0.3) mNext = AC.currentTime + 0.05;
  while (mNext < AC.currentTime + 0.25) {
    const s = mStep, bar = Math.floor(s / 16) % 4, i = s % 16;
    const prog = [0, 7, 9, 5], minor = [0, 0, 1, 0];
    const root = st.raiz + prog[bar];
    const chord = minor[bar] ? [0, 3, 7, 12] : [0, 4, 7, 12];
    const arp = [0, 1, 2, 1, 2, 1, 2, 3, 0, 1, 2, 1, 3, 2, 1, 2][i];
    const night = st.tema === 4;
    toneAt(midi(root + 12 + chord[arp]), mNext, spb * (night ? 1.6 : 0.9), night ? 'sine' : 'square', night ? 0.05 : 0.02);
    if (i % 4 === 0) toneAt(midi(root - 12), mNext, spb * 3.6, 'triangle', 0.07);
    if (i === 0 || i === 8) toneAt(midi(root + 24 + chord[(i / 8 + bar) % 4]), mNext, spb * 2, 'triangle', 0.03);
    mNext += spb; mStep = (mStep + 1) % 64;
  }
}
