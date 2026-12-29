// ===== NEON BEAT =====
const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const LANES = 4, LANE_W = W / LANES, HIT_Y = H - 110;
const KEYS = ['d', 'f', 'j', 'k'];
const CODES = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
const MON_Y = 145; // 괴물 손 위치(물건이 출발하는 높이)
const DAMAGE = { perfect: 1, great: 0.8, good: 0.5 };
const ENRAGE_AT = 0.2, ENRAGE_RATE = 1.2;
const LANE_COLORS = ['#ff3fb4', '#a46bff', '#33d6ff', '#3fffb0'];
const WINDOWS = { perfect: 0.045, great: 0.09, good: 0.14 };
const POINTS = { perfect: 300, great: 200, good: 100, miss: 0 };

// 코드 진행 모음
const P = {
  happy:  [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],   // C Am F G
  jazzy:  [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]],
  pop:    [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],   // Am F C G
  bright: [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]],   // G Em C D
  dark:   [[52, 55, 59], [48, 52, 55], [50, 53, 57], [47, 50, 54]],
  tense:  [[50, 53, 57], [46, 50, 53], [48, 52, 55], [45, 49, 52]],
  boss:   [[45, 48, 52], [46, 49, 53], [44, 47, 51], [45, 48, 52]],
};

// 꾸러미(팩): 단계마다 난이도 설정 + 노래 3곡
const PACKS = [
  { id: 'easy', name: 'EASY PACK', icon: '🌱', desc: '처음 시작하는 모험', level: 'EASY', color: '#3fffb0',
    speed: 480, density: 0.28, bars: 20, songs: [
      { id: 'sunrise', title: 'Sunrise Walk', bpm: 96,  stars: 1, seed: 11, prog: P.happy,  wave: 'triangle', style: 'walk' },
      { id: 'breeze',  title: 'Morning Breeze', bpm: 100, stars: 1, seed: 13, prog: P.bright, wave: 'triangle', style: 'waltz' },
      { id: 'citypop', title: 'City Lights', bpm: 106, stars: 2, seed: 27, prog: P.jazzy,  wave: 'square', style: 'swing' },
    ] },
  { id: 'normal', name: 'NORMAL PACK', icon: '🌙', desc: '네온 도시의 밤', level: 'NORMAL', color: '#a46bff',
    speed: 680, density: 0.52, bars: 26, songs: [
      { id: 'starlight', title: 'Starlight', bpm: 116, stars: 2, seed: 31, prog: P.bright, wave: 'square', style: 'arpeggio' },
      { id: 'neon',      title: 'Neon Drive', bpm: 124, stars: 3, seed: 42, prog: P.pop,    wave: 'sawtooth', style: 'offbeat' },
      { id: 'pixel',     title: 'Pixel Party', bpm: 128, stars: 3, seed: 47, prog: P.happy,  wave: 'square', style: 'zigzag' },
    ] },
  { id: 'hard', name: 'HARD PACK', icon: '⚡', desc: '괴물이 강해진다', level: 'HARD', color: '#ff8a3f',
    speed: 820, density: 0.7, bars: 30, songs: [
      { id: 'glitch',  title: 'Glitch City', bpm: 136, stars: 3, seed: 61, prog: P.dark,  wave: 'square', style: 'glitch' },
      { id: 'cyber',   title: 'Cyber Heart', bpm: 140, stars: 4, seed: 77, prog: P.dark,  wave: 'sawtooth', style: 'heartbeat' },
      { id: 'thunder', title: 'Thunder Run', bpm: 146, stars: 4, seed: 83, prog: P.tense, wave: 'sawtooth', style: 'gallop' },
    ] },
  { id: 'expert', name: 'EXPERT PACK', icon: '💀', desc: '최종 보스의 성', level: 'EXPERT', color: '#ff3fb4',
    speed: 960, density: 0.88, bars: 34, songs: [
      { id: 'overdrive', title: 'Overdrive ∞', bpm: 165, stars: 5, seed: 99,  prog: P.tense, wave: 'square', style: 'stream' },
      { id: 'chaos',     title: 'Chaos Engine', bpm: 172, stars: 5, seed: 105, prog: P.boss,  wave: 'sawtooth', style: 'chaos' },
      { id: 'finalboss', title: 'FINAL BOSS', bpm: 180, stars: 5, seed: 666, prog: P.boss,  wave: 'square', style: 'boss' },
    ] },
];
// 팩 설정을 각 노래에 물려줌
PACKS.forEach((pk) => pk.songs.forEach((s) => Object.assign(s, {
  pack: pk, level: pk.level, color: pk.color, speed: pk.speed, density: pk.density, bars: pk.bars,
})));

let pack = PACKS[0];
let song = pack.songs[0];
let diff = song.id;
let audio, master, state = null, rafId = null;

// ---------- Audio synthesis ----------
function initAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    master = audio.createGain();
    master.gain.value = 0.5;
    master.connect(audio.destination);
  }
}
function env(node, t, a, d, peak) {
  node.gain.setValueAtTime(0.0001, t);
  node.gain.exponentialRampToValueAtTime(peak, t + a);
  node.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function kick(t) {
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.setValueAtTime(150, t);
  o.frequency.exponentialRampToValueAtTime(40, t + 0.15);
  env(g, t, 0.002, 0.25, 1);
  o.connect(g).connect(master); o.start(t); o.stop(t + 0.3);
}
let noiseBuf;
function hat(t, vol = 0.15) {
  if (!noiseBuf) {
    noiseBuf = audio.createBuffer(1, audio.sampleRate * 0.1, audio.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
  s.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
  env(g, t, 0.001, 0.05, vol);
  s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + 0.1);
}
function synth(t, freq, dur, type = 'sawtooth', vol = 0.12) {
  const o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
  o.type = type; o.frequency.value = freq;
  f.type = 'lowpass'; f.frequency.setValueAtTime(3000, t); f.frequency.exponentialRampToValueAtTime(400, t + dur);
  env(g, t, 0.005, dur, vol);
  o.connect(f).connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function hitSound() {
  if (!audio) return;
  const t = audio.currentTime;
  hat(t, 0.08);
}
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);

// ---------- Seeded RNG & chart ----------
function rng(seed) { return () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296); }

// 노래마다 고유한 스타일: rhythm = 16칸 리듬 (x=항상, o=확률, .=없음)
// lanes = 레인 이동 패턴, kick/hat = 드럼 그루브, chord = 동시치기 확률
const STYLES = {
  walk:      { name: '🚶 산책',     rhythm: 'x...x...x...x...', lanes: 'step',    kick: 'x.......x.......', hat: '..x...x...x...x.', chord: 0 },
  waltz:     { name: '💃 왈츠',     rhythm: 'x...o...o...x...', lanes: 'wave',    kick: 'x.....x.....x...', hat: '....x.....x.....', chord: 0 },
  swing:     { name: '🎷 스윙',     rhythm: 'x..ox..ox..ox..o', lanes: 'pairs',   kick: 'x.......x.......', hat: 'x..xx..xx..xx..x', chord: 0.1 },
  arpeggio:  { name: '✨ 아르페지오', rhythm: 'x.x.x.x.x.x.x.o.', lanes: 'climb',   kick: 'x...x...x...x...', hat: 'x.x.x.x.x.x.x.x.', chord: 0.05 },
  offbeat:   { name: '🚗 엇박',     rhythm: '..x...x...x.o.x.', lanes: 'random',  kick: 'x...x...x...x...', hat: '..x...x...x...x.', chord: 0.15 },
  zigzag:    { name: '👾 지그재그',  rhythm: 'x.x.x.x.x.x.x.x.', lanes: 'zigzag',  kick: 'x...x...x...x...', hat: 'xxxxxxxxxxxxxxxx', chord: 0.1 },
  glitch:    { name: '⚡ 글리치',    rhythm: 'x.ox..x.oxo...xo', lanes: 'jump',    kick: 'x..x..x...x.x...', hat: 'x.xxx.x.xx.xx.x.', chord: 0.2 },
  heartbeat: { name: '💓 심장박동',  rhythm: 'xx......xx..o...', lanes: 'mirror',  kick: 'xx......xx......', hat: '..x.x.x...x.x.x.', chord: 0.5 },
  gallop:    { name: '🐎 질주',     rhythm: 'x.xxx.xxx.xxx.xx', lanes: 'roll',    kick: 'x.xx..x.x.xx..x.', hat: 'x.x.x.x.x.x.x.x.', chord: 0.15 },
  stream:    { name: '🌊 연타',     rhythm: 'xxxxxxxxxxxxxxxo', lanes: 'trill',   kick: 'x...x...x...x...', hat: 'xxxxxxxxxxxxxxxx', chord: 0.1 },
  chaos:     { name: '🌀 카오스',    rhythm: 'xoxoxxoxoxxoxoox', lanes: 'random',  kick: 'x.xx.x.xx.x.xx.x', hat: 'xxxxxxxxxxxxxxxx', chord: 0.35 },
  boss:      { name: '👹 보스',     rhythm: 'x.xxx.xxxoxxx.xx', lanes: 'boss',    kick: 'xxx.x.xxx.x.xxxx', hat: 'xxxxxxxxxxxxxxxx', chord: 0.45 },
};

function nextLane(type, i, last, r, bar) {
  switch (type) {
    case 'step':   return [0, 1, 2, 3, 3, 2, 1, 0][i % 8];
    case 'wave':   return [0, 1, 2, 3, 2, 1][i % 6];
    case 'pairs':  return Math.floor(i / 2) % 2 === 0 ? (i % 2 ? 1 : 0) : (i % 2 ? 3 : 2);
    case 'climb':  return bar % 2 === 0 ? i % 4 : 3 - (i % 4);
    case 'zigzag': return [0, 3, 1, 2][i % 4];
    case 'jump':   return (last + 2 + (r() < 0.5 ? 1 : 0)) % LANES;
    case 'mirror': return i % 2 === 0 ? Math.floor(r() * 2) : 3 - last;
    case 'roll':   return bar % 2 === 0 ? i % LANES : 3 - (i % LANES);
    case 'trill':  { const a = Math.floor(i / 8) % 2 ? [1, 2] : [0, 3]; return a[i % 2]; }
    case 'boss':   return bar % 4 < 2 ? [0, 1, 2, 3, 2, 1][i % 6] : Math.floor(r() * LANES);
    default: { let l = Math.floor(r() * LANES); if (l === last) l = (l + 1 + Math.floor(r() * 3)) % LANES; return l; }
  }
}

function buildSong(cfg) {
  const PROG = cfg.prog;
  const st = STYLES[cfg.style] || STYLES.walk;
  const r = rng(cfg.seed * 7919 + 3);
  const step = 60 / cfg.bpm / 4; // 16th note
  const events = [], notes = [];
  let lastLane = 0, n = 0;
  const totalSteps = cfg.bars * 16;
  for (let i = 0; i < totalSteps; i++) {
    const bar = Math.floor(i / 16), s = i % 16, t = i * step;
    const chord = PROG[bar % 4];
    const intro = bar < 2, outro = bar >= cfg.bars - 1;
    // music: 노래별 드럼 그루브
    if (st.kick[s] === 'x') events.push({ t, type: 'kick' });
    if (st.hat[s] === 'x' && !intro) events.push({ t, type: 'hat' });
    if (s % 4 === 2) events.push({ t, type: 'bass', f: midi(chord[0] - 12) });
    let melody = null;
    if (!intro && !outro) {
      const c = st.rhythm[s];
      if (c === 'x' || (c === 'o' && r() < 0.5)) {
        // 패턴에 맞춰 멜로디도 오르내림
        const idx = st.lanes === 'climb' || st.lanes === 'step' ? n % chord.length : Math.floor(r() * chord.length);
        const octave = r() < 0.25 ? 12 : 0;
        melody = midi(chord[idx] + 12 + octave);
        events.push({ t, type: 'lead', f: melody, d: step * 1.8, w: cfg.wave });
      }
    }
    if (melody) {
      const lane = nextLane(st.lanes, n, lastLane, r, bar);
      notes.push({ t, lane, hit: false, missed: false });
      if (s % 4 === 0 && r() < st.chord) {
        notes.push({ t, lane: (lane + 2) % LANES, hit: false, missed: false });
      }
      lastLane = lane; n++;
    }
  }
  return { events, notes, length: totalSteps * step + 1 };
}

// ---------- Game flow ----------
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  $(id).classList.add('active');
}

function startGame() {
  initAudio();
  audio.resume();
  const cfg = song;
  const built = buildSong(cfg);
  const lead = 2; // seconds before music starts
  state = {
    cfg, ...built,
    start: audio.currentTime + lead,
    evIdx: 0,
    score: 0, combo: 0, maxCombo: 0,
    counts: { perfect: 0, great: 0, good: 0, miss: 0 },
    pressed: [false, false, false, false],
    flashes: [0, 0, 0, 0],
    particles: [],
    paused: false,
    rate: 1, anchorAudio: audio.currentTime + lead, anchorSong: 0,
    maxHp: Math.max(10, Math.round(built.notes.length * 0.85)),
    enraged: false, enrageT: -99, ko: null,
  };
  state.hp = state.maxHp;
  $('combo').innerHTML = ''; $('judge').textContent = '';
  updateHUD();
  show('game');
  cancelAnimationFrame(rafId);
  loop();
}

function songTime() { return state.anchorSong + (audio.currentTime - state.anchorAudio) * state.rate; }

function enrage() {
  const now = songTime();
  state.anchorSong = now; state.anchorAudio = audio.currentTime;
  state.rate = ENRAGE_RATE; state.enraged = true; state.enrageT = now;
}

function scheduleAudio() {
  const ahead = songTime() + 0.15 * state.rate;
  const ev = state.events;
  while (state.evIdx < ev.length && ev[state.evIdx].t < ahead) {
    const e = ev[state.evIdx++], at = state.anchorAudio + (e.t - state.anchorSong) / state.rate;
    if (at < audio.currentTime) continue;
    if (e.type === 'kick') kick(at);
    else if (e.type === 'hat') hat(at);
    else if (e.type === 'bass') synth(at, e.f, 0.2, 'square', 0.1);
    else if (e.type === 'lead') synth(at, e.f, e.d, e.w, 0.09);
  }
}

function judge(kind, lane) {
  state.counts[kind]++;
  state.score += POINTS[kind] * (1 + Math.min(state.combo, 100) / 100);
  state.mood = { t: songTime(), type: kind === 'miss' ? 'laugh' : 'hurt' };
  if (kind === 'miss') state.combo = 0;
  else {
    state.hp = Math.max(0, state.hp - DAMAGE[kind]);
    if (!state.enraged && state.hp <= state.maxHp * ENRAGE_AT && state.hp > 0) enrage();
    if (state.hp <= 0 && state.ko === null) state.ko = songTime();
    state.combo++;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    spawnParticles(lane, kind);
  }
  const el = $('judge');
  el.textContent = kind.toUpperCase();
  el.style.color = `var(--${kind})`;
  el.style.textShadow = `0 0 20px var(--${kind})`;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  const cb = $('combo');
  cb.innerHTML = state.combo >= 2 ? `${state.combo}<small>COMBO</small>` : '';
  cb.classList.remove('show'); void cb.offsetWidth; if (state.combo >= 2) cb.classList.add('show');
  updateHUD();
}

function accuracy() {
  const c = state.counts, total = c.perfect + c.great + c.good + c.miss;
  if (!total) return 100;
  return ((c.perfect * 300 + c.great * 200 + c.good * 100) / (total * 300)) * 100;
}
function updateHUD() {
  $('score').textContent = Math.round(state.score).toLocaleString();
  $('acc').textContent = accuracy().toFixed(2) + '%';
}

function press(lane) {
  if (!state || state.paused) return;
  state.pressed[lane] = true;
  state.flashes[lane] = 1;
  const now = songTime();
  let best = null, bestDt = Infinity;
  for (const n of state.notes) {
    if (n.hit || n.missed || n.lane !== lane) continue;
    const dt = Math.abs(n.t - now);
    if (dt < bestDt) { bestDt = dt; best = n; }
    if (n.t - now > WINDOWS.good) break;
  }
  if (best && bestDt <= WINDOWS.good) {
    best.hit = true;
    hitSound();
    judge(bestDt <= WINDOWS.perfect ? 'perfect' : bestDt <= WINDOWS.great ? 'great' : 'good', lane);
  } else if (now > 0) {
    // 헛누름: -100점
    state.score = Math.max(0, state.score - 100);
    const el = $('judge');
    el.textContent = '-100';
    el.style.color = 'var(--miss)';
    el.style.textShadow = '0 0 20px var(--miss)';
    el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
    updateHUD();
  }
}

function spawnParticles(lane, kind) {
  const x = lane * LANE_W + LANE_W / 2;
  const n = kind === 'perfect' ? 18 : 10;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 150 + Math.random() * 300;
    state.particles.push({ x, y: HIT_Y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 150, life: 1, c: LANE_COLORS[lane] });
  }
}

// ---------- Render loop ----------
let lastFrame = performance.now();
function loop() {
  rafId = requestAnimationFrame(loop);
  const nowMs = performance.now(), dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  if (state.paused) return;
  scheduleAudio();
  const now = songTime();

  // auto-miss
  for (const n of state.notes) {
    if (state.ko === null && !n.hit && !n.missed && now - n.t > WINDOWS.good) { n.missed = true; judge('miss', n.lane); }
  }
  draw(now, dt);
  $('progress-bar').style.width = Math.max(0, Math.min(100, (now / state.length) * 100)) + '%';
  if (now > state.length || (state.ko !== null && now - state.ko > 1.5)) endGame();
}

function draw(now, dt) {
  ctx.clearRect(0, 0, W, H);
  const beat = 60 / state.cfg.bpm;
  const pulse = now > 0 ? 1 - ((now % beat) / beat) : 0;

  // lanes
  for (let i = 0; i < LANES; i++) {
    const x = i * LANE_W;
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'transparent');
    g.addColorStop(1, LANE_COLORS[i] + (state.pressed[i] ? '40' : '12'));
    ctx.fillStyle = g; ctx.fillRect(x, 0, LANE_W, H);
    ctx.strokeStyle = '#ffffff10'; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    state.flashes[i] = Math.max(0, state.flashes[i] - dt * 5);
  }

  // beat lines
  ctx.strokeStyle = '#ffffff14';
  for (let b = Math.floor(now / beat); b < now / beat + 4; b++) {
    const y = HIT_Y - (b * beat - now) * state.cfg.speed;
    if (y < MON_Y || y > H) continue;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  // hit line
  ctx.shadowBlur = 20 + pulse * 20; ctx.shadowColor = '#c46bff';
  ctx.fillStyle = `rgba(255,255,255,${0.5 + pulse * 0.4})`;
  ctx.fillRect(0, HIT_Y - 2, W, 4);

  // receptors
  for (let i = 0; i < LANES; i++) {
    const cx = i * LANE_W + LANE_W / 2;
    ctx.shadowColor = LANE_COLORS[i]; ctx.shadowBlur = 15 + state.flashes[i] * 30;
    ctx.strokeStyle = LANE_COLORS[i]; ctx.lineWidth = 3;
    roundRect(cx - 44, HIT_Y - 16, 88, 32, 10); ctx.stroke();
    if (state.pressed[i]) { ctx.fillStyle = LANE_COLORS[i] + '66'; ctx.fill(); }
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff88'; ctx.font = '600 20px Outfit'; ctx.textAlign = 'center';
    ctx.fillText(KEYS[i].toUpperCase(), cx, HIT_Y + 62);
  }

  // 괴물이 던지는 물건(노트)
  const travel = (HIT_Y - MON_Y) / state.cfg.speed;
  let lastThrow = -99;
  for (const n of state.notes) {
    const left = n.t - now;
    if (left > travel) break;
    lastThrow = Math.max(lastThrow, n.t - travel);
    if (n.hit || state.ko !== null) continue;
    const y = HIT_Y - left * state.cfg.speed;
    if (y > H + 30) continue;
    const p = Math.min(1, (y - MON_Y) / (HIT_Y - MON_Y));
    const ease = 1 - Math.pow(1 - Math.min(1, p * 1.6), 2);
    const lx = n.lane * LANE_W + LANE_W / 2;
    const x = W / 2 + (lx - W / 2) * ease;
    const size = 12 + 14 * Math.min(1, p * 1.5);
    drawProjectile(x, y, size, LANE_COLORS[n.lane], n.t * 7 - left * 10, n.missed);
  }
  ctx.shadowBlur = 0;

  drawMonster(now, pulse, now - lastThrow);
  drawHpBar(now);

  // particles
  state.particles = state.particles.filter((p) => (p.life -= dt * 1.8) > 0);
  for (const p of state.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 900 * dt;
    ctx.globalAlpha = p.life; ctx.fillStyle = p.c;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3 * p.life + 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // countdown
  if (now < 0) {
    ctx.fillStyle = '#fff'; ctx.font = '900 96px Outfit'; ctx.textAlign = 'center';
    ctx.shadowColor = '#ff3fb4'; ctx.shadowBlur = 30;
    ctx.fillText(Math.ceil(-now), W / 2, H / 2);
    ctx.shadowBlur = 0;
  }
}
// 난이도별 괴물 외형 & 투사체
const LOOKS = {
  easy:   { scale: 0.8,  body: '#3fdc8a', light: '#b8ffd8', horns: 0, eyes: 1, spikes: 0,  brows: false, crown: false, wings: false, aura: 0,  proj: 'slime' },
  normal: { scale: 1.0,  body: '#7b3fe4', light: '#c9a0ff', horns: 2, eyes: 1, spikes: 0,  brows: false, crown: false, wings: false, aura: 0,  proj: 'bomb' },
  hard:   { scale: 1.15, body: '#e0571f', light: '#ffc08a', horns: 4, eyes: 2, spikes: 8,  brows: true,  crown: false, wings: false, aura: 20, proj: 'fire' },
  expert: { scale: 1.3,  body: '#5a0f2e', light: '#ff4d7a', horns: 4, eyes: 3, spikes: 12, brows: true,  crown: true,  wings: true,  aura: 40, proj: 'skull' },
};
function look() { return LOOKS[(song && song.pack && song.pack.id) || 'normal'] || LOOKS.normal; }

function drawProjectile(x, y, r, color, rot, missed) {
  const type = look().proj;
  const A = missed ? 0.25 : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = A;
  ctx.shadowColor = color; ctx.shadowBlur = 25;
  if (type === 'slime') { // 통통 튀는 슬라임 방울
    const sq = 1 + Math.sin(rot * 2) * 0.12;
    ctx.scale(sq, 2 - sq);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r);
    g.addColorStop(0, '#fff'); g.addColorStop(0.5, color); g.addColorStop(1, '#0d3a26');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#1a0f2e';
    ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.1, r * 0.13, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.3, -r * 0.1, r * 0.13, 0, 7); ctx.fill();
  } else if (type === 'fire') { // 꼬리 달린 불덩이
    for (let i = 4; i >= 1; i--) {
      ctx.globalAlpha = A * 0.4 * (1 - i / 5);
      ctx.fillStyle = i % 2 ? '#ff8a3f' : '#ffd34d';
      ctx.beginPath(); ctx.arc(Math.sin(rot + i) * 3, -i * r * 0.55, r * (1 - i * 0.15), 0, 7); ctx.fill();
    }
    ctx.globalAlpha = A;
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 1.1);
    g.addColorStop(0, '#fff6c0'); g.addColorStop(0.4, '#ffb347'); g.addColorStop(0.75, color); g.addColorStop(1, '#ff2a00');
    ctx.fillStyle = g; ctx.shadowColor = '#ff6a00';
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + rot, rr = r * (i % 2 ? 0.95 : 1.15 + Math.sin(rot * 3 + i) * 0.1);
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  } else if (type === 'skull') { // 번개 두른 해골
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.globalAlpha = A * 0.8;
    for (let i = 0; i < 3; i++) {
      const a = rot * 2 + i * 2.1;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.lineTo(Math.cos(a + 0.3) * r * 1.4, Math.sin(a + 0.3) * r * 1.4);
      ctx.lineTo(Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7); ctx.stroke();
    }
    ctx.globalAlpha = A;
    ctx.rotate(Math.sin(rot) * 0.3);
    ctx.fillStyle = '#f2ecff'; ctx.shadowBlur = 30;
    ctx.beginPath(); ctx.arc(0, -r * 0.15, r * 0.9, 0, Math.PI * 2); ctx.fill();
    roundRect(-r * 0.5, r * 0.4, r, r * 0.5, 4); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#1a0f2e';
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.2, r * 0.25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.35, -r * 0.2, r * 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(-r * 0.35, -r * 0.2, r * 0.09, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.35, -r * 0.2, r * 0.09, 0, 7); ctx.fill();
    ctx.fillStyle = '#1a0f2e';
    ctx.beginPath(); ctx.moveTo(0, r * 0.05); ctx.lineTo(-r * 0.12, r * 0.3); ctx.lineTo(r * 0.12, r * 0.3); ctx.fill();
  } else { // 회전하는 네온 폭탄
    ctx.rotate(rot);
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
    g.addColorStop(0, '#fff'); g.addColorStop(0.4, color); g.addColorStop(1, '#1a0f2e');
    ctx.fillStyle = g;
    ctx.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2, rr = i % 2 ? r : r * 1.25;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawHpBar(now) {
  const ratio = state.hp / state.maxHp, x = 16, y = 10, w = W - 32, h = 12;
  ctx.fillStyle = '#ffffff18'; roundRect(x, y, w, h, 6); ctx.fill();
  const col = ratio <= ENRAGE_AT ? '#ff3344' : ratio <= 0.5 ? '#ffb347' : '#3fffb0';
  ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillStyle = col;
  if (ratio > 0) { roundRect(x, y, Math.max(12, w * ratio), h, 6); ctx.fill(); }
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 1; // 20% 선
  ctx.beginPath(); ctx.moveTo(x + w * ENRAGE_AT, y - 2); ctx.lineTo(x + w * ENRAGE_AT, y + h + 2); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = '800 11px Outfit'; ctx.textAlign = 'left';
  ctx.fillText('MONSTER HP', x, y + h + 14);
  ctx.textAlign = 'right';
  ctx.fillText(Math.ceil(ratio * 100) + '%', x + w, y + h + 14);
  if (state.enraged && state.ko === null) {
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff3344'; ctx.font = '900 14px Outfit';
    ctx.globalAlpha = 0.6 + 0.4 * Math.sin(now * 12);
    ctx.fillText('🔥 ENRAGED ×' + ENRAGE_RATE, W / 2, y + h + 14);
    ctx.globalAlpha = 1;
  }
  const since = now - state.enrageT;
  if (since < 1.5) { // 격노 알림
    ctx.globalAlpha = 1 - since / 1.5;
    ctx.fillStyle = '#ff3344'; ctx.font = '900 44px Outfit'; ctx.textAlign = 'center';
    ctx.shadowColor = '#ff0033'; ctx.shadowBlur = 30;
    ctx.fillText('SPEED UP ×1.2!', W / 2, H / 2 - 40);
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  }
  if (state.ko !== null) {
    ctx.fillStyle = '#ffd34d'; ctx.font = '900 96px Outfit'; ctx.textAlign = 'center';
    ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 40;
    ctx.fillText('K.O.!', W / 2, H / 2);
    ctx.shadowBlur = 0;
  }
}

function drawMonster(now, pulse, sinceThrow) {
  const L = look();
  if (state.ko !== null) { // 쓰러지는 연출
    const k = Math.min(1, (now - state.ko) / 1.2);
    ctx.save(); ctx.globalAlpha = 1 - k;
    ctx.translate(W / 2, 86 + k * 60); ctx.rotate(k * 1.2); ctx.scale(L.scale, L.scale);
    ctx.fillStyle = L.body; ctx.beginPath(); ctx.ellipse(0, 0, 50, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a0a3a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(8, -2); ctx.moveTo(8, -18); ctx.lineTo(-8, -2); ctx.stroke();
    ctx.restore(); return;
  }
  const cx = W / 2, mood = state.mood && now - state.mood.t < 0.4 ? state.mood.type : null;
  const bob = Math.sin(now * 6) * 3 + pulse * 4;
  const shake = mood === 'hurt' ? (Math.random() - 0.5) * 8 : 0;
  const throwK = Math.max(0, 1 - sinceThrow / 0.18);

  // 오라 (강할수록 크고 밝게)
  if (L.aura) {
    const ar = 70 * L.scale + L.aura + Math.sin(now * 4) * 6;
    const ag = ctx.createRadialGradient(cx, 90, 10, cx, 90, ar);
    ag.addColorStop(0, L.light + '66'); ag.addColorStop(1, L.light + '00');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, 90, ar, 0, Math.PI * 2); ctx.fill();
  }

  ctx.save();
  ctx.translate(cx + shake, 86 + bob);
  ctx.scale(L.scale, L.scale);
  const body = mood === 'hurt' ? '#ff5a7a' : state.enraged ? '#c4203a' : L.body;
  ctx.shadowColor = L.aura ? L.light : body; ctx.shadowBlur = 30 + L.aura * 0.5;

  // 날개 (EXPERT)
  if (L.wings) {
    const flap = Math.sin(now * 8) * 0.25;
    ctx.fillStyle = '#2a0a1e';
    [-1, 1].forEach((s) => {
      ctx.save(); ctx.scale(s, 1); ctx.rotate(flap);
      ctx.beginPath(); ctx.moveTo(30, -10);
      ctx.lineTo(95, -50); ctx.lineTo(85, -20); ctx.lineTo(105, -10); ctx.lineTo(85, 5); ctx.lineTo(95, 25); ctx.lineTo(40, 15);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    });
  }

  // 팔
  ctx.strokeStyle = body; ctx.lineWidth = 12 + (L.scale - 1) * 12; ctx.lineCap = 'round';
  const armA = -0.4 - throwK * 1.6;
  ctx.beginPath(); ctx.moveTo(-38, 10); ctx.lineTo(-38 - Math.cos(armA) * 40, 10 + Math.sin(armA) * 40); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(38, 10); ctx.lineTo(38 + Math.cos(armA) * 40, 10 + Math.sin(armA) * 40); ctx.stroke();
  if (L.spikes) { // 발톱
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3;
    [-1, 1].forEach((s) => {
      const ex = s * (38 + Math.cos(armA) * 40), ey = 10 + Math.sin(armA) * 40;
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + s * 9, ey - 8 + k * 7); ctx.stroke(); }
    });
  }

  // 뿔
  ctx.fillStyle = L.crown ? '#ff3f6e' : '#ffd34d';
  const hornSets = L.horns >= 4 ? [[-26, -40, 1], [26, -40, 1], [-42, -24, 0.7], [42, -24, 0.7]] : L.horns ? [[-26, -40, 1], [26, -40, 1]] : [];
  hornSets.forEach(([hx, hy, s]) => {
    const dir = hx < 0 ? -1 : 1;
    ctx.beginPath(); ctx.moveTo(hx - 9 * s, hy + 10); ctx.lineTo(hx + dir * 10 * s, hy - 22 * s); ctx.lineTo(hx + 9 * s, hy + 10); ctx.fill();
  });

  // 등 가시
  if (L.spikes) {
    ctx.fillStyle = body;
    for (let i = 0; i < L.spikes; i++) {
      const a = Math.PI + ((i + 0.5) / L.spikes) * Math.PI, bx = Math.cos(a) * 46, by = Math.sin(a) * 40;
      ctx.beginPath(); ctx.moveTo(bx - 6, by + 4); ctx.lineTo(Math.cos(a) * 60, Math.sin(a) * 54); ctx.lineTo(bx + 6, by + 4); ctx.fill();
    }
  }

  // 몸 (EASY는 말랑한 슬라임 모양)
  const g = ctx.createRadialGradient(-12, -15, 5, 0, 0, 55);
  g.addColorStop(0, L.light); g.addColorStop(1, body);
  ctx.fillStyle = g;
  ctx.beginPath();
  if (L.horns === 0) {
    const wob = Math.sin(now * 5) * 3;
    ctx.moveTo(-52, 32);
    ctx.quadraticCurveTo(-56 - wob, -50, 0, -46);
    ctx.quadraticCurveTo(56 + wob, -50, 52, 32);
    ctx.quadraticCurveTo(0, 46, -52, 32);
  } else ctx.ellipse(0, 0, 50, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // 왕관 (EXPERT)
  if (L.crown) {
    ctx.fillStyle = '#ffd34d'; ctx.shadowColor = '#ffd34d'; ctx.shadowBlur = 15;
    ctx.beginPath(); ctx.moveTo(-22, -40);
    [-22, -14, -7, 0, 7, 14, 22].forEach((px, i) => ctx.lineTo(px, i % 2 ? -50 : -66));
    ctx.lineTo(22, -40); ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#ff3f6e'; ctx.beginPath(); ctx.arc(0, -50, 4, 0, 7); ctx.fill();
  }

  // 눈
  const eyePos = L.eyes === 3 ? [[-20, -6, 11], [20, -6, 11], [0, -24, 9]] : L.eyes === 2 ? [[-17, -10, 13], [17, -10, 13]] : [[0, -10, 17]];
  const pupil = mood === 'laugh' ? '#ff3f6e' : L.eyes >= 2 ? '#d01010' : '#2a0a3a';
  eyePos.forEach(([ex, ey, er]) => {
    ctx.fillStyle = L.eyes === 3 ? '#ffe14d' : '#fff';
    ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
    if (mood === 'hurt') {
      ctx.strokeStyle = '#2a0a3a'; ctx.lineWidth = 3;
      const h = er * 0.5;
      ctx.beginPath(); ctx.moveTo(ex - h, ey - h); ctx.lineTo(ex + h, ey + h); ctx.moveTo(ex + h, ey - h); ctx.lineTo(ex - h, ey + h); ctx.stroke();
    } else {
      ctx.fillStyle = pupil;
      if (L.eyes === 3) { ctx.beginPath(); ctx.ellipse(ex, ey + throwK * 2, er * 0.22, er * 0.75, 0, 0, 7); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(ex, ey + 2 + throwK * 3, er * 0.47, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + er * 0.18, ey - er * 0.1, er * 0.15, 0, Math.PI * 2); ctx.fill();
    }
  });
  if (L.brows) { // 화난 눈썹
    ctx.strokeStyle = '#1a0510'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    const by = L.eyes === 3 ? -18 : -26, bx = L.eyes === 3 ? 20 : 17;
    ctx.beginPath(); ctx.moveTo(-bx - 12, by - 6); ctx.lineTo(-bx + 10, by + 3); ctx.moveTo(bx + 12, by - 6); ctx.lineTo(bx - 10, by + 3); ctx.stroke();
  }

  // 입
  ctx.fillStyle = '#2a0a3a';
  ctx.beginPath();
  const big = L.scale >= 1.15;
  if (mood === 'laugh' || throwK > 0.3) ctx.ellipse(0, 20, big ? 24 : 18, big ? 14 : 11, 0, 0, Math.PI);
  else if (L.horns === 0) ctx.arc(0, 12, 9, 0.15, Math.PI - 0.15); // 귀여운 미소
  else ctx.ellipse(0, 18, big ? 22 : 16, 5, 0, 0, Math.PI);
  ctx.fill();
  if (L.horns) { // 이빨: 강할수록 많고 날카롭게
    ctx.fillStyle = '#fff';
    const n = big ? 5 : 2, w = big ? 40 : 20, th = big ? 11 : 7;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x0 = -w / 2 + (w / n) * i;
      ctx.moveTo(x0, 18); ctx.lineTo(x0 + w / n / 2, 18 + th); ctx.lineTo(x0 + w / n, 18);
    }
    ctx.fill();
  }
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ---------- End / pause ----------
function endGame() {
  cancelAnimationFrame(rafId);
  const acc = accuracy(), c = state.counts, score = Math.round(state.score);
  const rank = acc >= 98 ? 'SS' : acc >= 93 ? 'S' : acc >= 85 ? 'A' : acc >= 75 ? 'B' : acc >= 60 ? 'C' : 'D';
  $('rank').textContent = rank;
  $('final-score').textContent = score.toLocaleString();
  ['perfect', 'great', 'good', 'miss'].forEach((k) => ($('r-' + k).textContent = c[k]));
  $('r-combo').textContent = state.maxCombo;
  $('r-acc').textContent = acc.toFixed(2) + '%';
  const key = 'neonbeat-best-' + diff;
  const best = +localStorage.getItem(key) || 0;
  $('new-best').classList.toggle('hidden', score <= best);
  if (score > best) localStorage.setItem(key, score);
  state = null;
  show('result');
}
function setPaused(p) {
  if (!state) return;
  state.paused = p;
  $('pause').classList.toggle('hidden', !p);
  p ? audio.suspend() : audio.resume();
}
function refreshBest() { renderSongList(); }

function renderSongList() {
  const best = (id) => +localStorage.getItem('neonbeat-best-' + id) || 0;
  // 꾸러미 목록
  const pl = $('pack-list');
  pl.innerHTML = '';
  PACKS.forEach((pk) => {
    const cleared = pk.songs.filter((s) => best(s.id) > 0).length;
    const b = document.createElement('button');
    b.className = 'pack-card' + (pk === pack ? ' selected' : '');
    b.id = 'pack-' + pk.id;
    b.style.setProperty('--sc', pk.color);
    b.innerHTML = `<span class="pack-icon">${pk.icon}</span><b>${pk.name}</b><small>${pk.desc}</small><em>${cleared}/${pk.songs.length} 곡</em>`;
    b.onclick = () => { pack = pk; song = pk.songs[0]; diff = song.id; renderSongList(); };
    pl.appendChild(b);
  });
  // 선택한 꾸러미의 노래
  $('pack-title').textContent = `${pack.icon} ${pack.name} — SONGS`;
  const list = $('song-list');
  list.innerHTML = '';
  pack.songs.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'song-card' + (s === song ? ' selected' : '');
    b.id = 'song-' + s.id;
    b.style.setProperty('--sc', s.color);
    b.innerHTML = `<div class="song-info"><b>${i + 1}. ${s.title}</b><small>${(STYLES[s.style] || STYLES.walk).name} · BPM ${s.bpm} · BEST ${best(s.id).toLocaleString()}</small></div>
      <div class="song-level"><span class="lv">${s.level}</span><span class="stars">${'★'.repeat(s.stars)}${'☆'.repeat(5 - s.stars)}</span></div>`;
    b.onclick = () => { song = s; diff = s.id; renderSongList(); previewSong(s); };
    b.ondblclick = startGame;
    list.appendChild(b);
  });
}

function previewSong(s) {
  initAudio(); audio.resume();
  const t = audio.currentTime + 0.05, beat = 60 / s.bpm;
  for (let i = 0; i < 4; i++) {
    kick(t + i * beat);
    synth(t + i * beat, midi(s.prog[i][0] + 12), beat * 0.9, s.wave, 0.08);
  }
}

// ---------- Input ----------
// e.code 사용: 한글 입력 모드(ㅇ,ㄹ,ㅓ,ㅏ)에서도 물리 키로 인식
function laneOf(e) {
  let lane = CODES.indexOf(e.code);
  if (lane < 0) lane = KEYS.indexOf((e.key || '').toLowerCase());
  if (lane < 0) lane = ['ㅇ', 'ㄹ', 'ㅓ', 'ㅏ'].indexOf(e.key);
  return lane;
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && state) return setPaused(!state.paused);
  if (!state && e.key === 'Enter' && $('menu').classList.contains('active')) return startGame();
  const lane = laneOf(e);
  if (lane >= 0) { e.preventDefault(); if (!e.repeat) press(lane); }
});
window.addEventListener('keyup', (e) => {
  const lane = laneOf(e);
  if (lane >= 0 && state) state.pressed[lane] = false;
});
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const lane = Math.floor(((e.clientX - r.left) / r.width) * LANES);
  press(lane);
  setTimeout(() => state && (state.pressed[lane] = false), 100);
});

$('start-btn').onclick = startGame;
$('retry-btn').onclick = startGame;
$('menu-btn').onclick = () => { refreshBest(); show('menu'); };
$('resume-btn').onclick = () => setPaused(false);
$('quit-btn').onclick = () => { setPaused(false); cancelAnimationFrame(rafId); state = null; refreshBest(); show('menu'); };
// 게임 나가기: 예약된 소리까지 바로 끄고 메뉴로
function exitGame() {
  cancelAnimationFrame(rafId);
  state = null;
  const p = $('pause'); if (p) p.classList.remove('active', 'show');
  if (audio) { audio.close(); audio = null; master = null; }
  refreshBest(); show('menu');
}
$('exit-btn').onclick = (e) => { e.currentTarget.blur(); exitGame(); };
refreshBest();
