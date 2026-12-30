// ===== Lumen Leap — 빛의 여정 =====
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
canvas.width = Math.round(W * scale); canvas.height = Math.round(H * scale);
ctx.scale(scale, scale);
const T = 40;            // tile size
const ROWS = 14;         // level height in tiles
const GROUND = 12;       // y of ground top row
// 타일: 0 빈칸, 1 벽, 2 발판(위로만), 3 부서지는 블록(내려찍기로 파괴), 4 무너지는 발판
let blinkA = true; // 깜빡이 블록: A그룹(5)과 B그룹(6)이 번갈아 나타남
const isSolid = t => t === 1 || t === 3 || (t === 5 && blinkA) || (t === 6 && !blinkA);
const isPlat = t => t === 2 || t === 4;

// ---------- Audio ----------
let actx = null;
let muted = false, noiseBuffer;
function impact(strength, stone = false) {
  if (muted || !actx || strength < 0.12) return;
  if (!noiseBuffer) {
    noiseBuffer = actx.createBuffer(1, Math.floor(actx.sampleRate * .2), actx.sampleRate);
    const samples = noiseBuffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const src = actx.createBufferSource(), filter = actx.createBiquadFilter(), gain = actx.createGain();
  src.buffer = noiseBuffer; filter.type = 'lowpass';
  filter.frequency.value = stone ? 1550 : 680;
  gain.gain.setValueAtTime(strength * .26, actx.currentTime);
  gain.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + .08 + strength * .11);
  src.connect(filter).connect(gain).connect(actx.destination); src.start();
  if (strength > .55) beep(115, .11, 'sine', .045 * strength, -60);
}
function beep(freq, dur = 0.1, type = 'square', vol = 0.08, slide = 0) {
  if (muted) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), actx.currentTime + dur);
    g.gain.setValueAtTime(vol, actx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
    o.connect(g).connect(actx.destination);
    o.start(); o.stop(actx.currentTime + dur);
  } catch (e) {}
}
const sfx = {
  jump: () => beep(420, 0.12, 'square', 0.05, 300),
  djump: () => beep(620, 0.14, 'triangle', 0.07, 500),
  coin: () => { beep(988, 0.07, 'square', 0.05); setTimeout(() => beep(1319, 0.1, 'square', 0.05), 60); },
  stomp: () => beep(220, 0.15, 'sawtooth', 0.07, -150),
  hurt: () => beep(160, 0.35, 'sawtooth', 0.09, -100),
  dash: () => beep(300, 0.15, 'triangle', 0.06, -200),
  pound: () => { beep(90, 0.3, 'sawtooth', 0.12, -50); beep(60, 0.35, 'square', 0.08, -20); },
  windup: () => beep(700, 0.1, 'triangle', 0.05, 400),
  spring: () => beep(300, 0.25, 'triangle', 0.08, 900),
  brk: () => beep(140, 0.18, 'square', 0.08, -80),
  check: () => [660, 880, 1100].forEach((f, i) => setTimeout(() => beep(f, 0.1, 'triangle', 0.06), i * 70)),
  shoot: () => beep(880, 0.08, 'square', 0.03, -400),
  zap: () => beep(1400, 0.12, 'sawtooth', 0.05, -1100),
  frz: () => beep(1800, 0.15, 'sine', 0.06, 600),
  warp: () => beep(300, 0.3, 'sine', 0.07, 1200),
  win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'triangle', 0.08), i * 110)),
};

// ---------- Level builder ----------
function makeLevel(width, build) {
  const L = {
    w: width, grid: Array.from({ length: ROWS }, () => new Array(width).fill(0)),
    coins: [], spikes: [], enemies: [], movers: [], springs: [], lasers: [], checks: [], signs: [],
    bullets: [], powers: [], crumbles: {}, winds: [], portals: [], firebars: [], devices: [], spawn: { x: 2, y: 11 }, goal: null,
  };
  const mk = (x, y, type, extra = {}) => Object.assign({ x: x * T + 5, y: y * T + 14, w: 30, h: 26, vx: 0, vy: 0, alive: true, squish: 0, type }, extra);
  const api = {
    device: (kind,x,y,size) => L.devices.push(mechanism(kind,x,y,size)),
    beast: (n,x,y) => {
      const lib=window.LumenBestiary;
      const type=typeof n==='string'?n:lib.types[n%lib.types.length];
      L.enemies.push(lib.create(type,x,y ?? (lib.info(type).flying?8:11)));
    },
    ground: (x0, x1) => { for (let x = x0; x <= x1; x++) for (let y = GROUND; y < ROWS; y++) L.grid[y][x] = 1; },
    solid: (x, y, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) L.grid[y + j][x + i] = 1; },
    plat: (x, y, w) => { for (let i = 0; i < w; i++) L.grid[y][x + i] = 2; },
    breakable: (x, y, w = 1, h = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) L.grid[y + j][x + i] = 3; },
    crumble: (x, y, w) => { for (let i = 0; i < w; i++) L.grid[y][x + i] = 4; },
    coin: (y, ...xs) => xs.forEach(x => L.coins.push({ x: x * T + T / 2, y: y * T + T / 2, got: false })),
    spikes: (x0, x1, y = GROUND - 1) => { for (let x = x0; x <= x1; x++) L.spikes.push({ x: x * T, y: y * T }); },
    // 걷는 적 (밟으면 처치)
    enemy: (x, y = GROUND - 1, speed = 70) => L.enemies.push(mk(x, y, 'walker', { vx: -speed })),
    // 가시 고슴도치: 밟으면 아픔! 내려찍기나 대시로만 처치
    spiky: (x, y = GROUND - 1, speed = 60) => L.enemies.push(mk(x, y, 'spiky', { vx: -speed })),
    // 박쥐: 물결치며 날아다님
    bat: (x, y = 8, range = 3, speed = 1.6) => L.enemies.push(mk(x, y, 'bat', { ox: x * T, oy: y * T, range: range * T, speed, t: Math.random() * 6, h: 22 })),
    // 포탑: 머리 높이로 총알 발사 → 앉아서 피하기!
    turret: (x, dir = -1, y = GROUND - 1, rate = 1.8) => L.enemies.push(mk(x, y, 'turret', { dir, rate, cd: rate, y: y * T + 10, h: 30 })),
    mover: (x, y, w, dx, dy, speed = 1) => L.movers.push({ ox: x * T, oy: y * T, x: x * T, y: y * T, w: w * T, h: 14, dx: dx * T, dy: dy * T, speed, t: 0, vx: 0, vy: 0 }),
    spring: (x, y = GROUND - 1) => L.springs.push({ x: x * T + 4, y: y * T + 26, w: 32, h: 14, anim: 0 }),
    // 앉아서 지나가는 레이저 벽 (move > 0 이면 좌우로 움직임)
    laser: (x, move = 0, speed = 1, row = GROUND) => L.lasers.push({ ox: x * T + 12, x: x * T + 12, w: 16, bottom: row * T - 24, move: move * T, speed, t: 0 }),
    check: (x, y = GROUND - 1) => L.checks.push({ tx: x, ty: y, on: false }),
    // 개구리: 플레이어 쪽으로 폴짝
    frog: (x, y = GROUND - 1) => L.enemies.push(mk(x, y, 'frog', { cd: 1 + Math.random() })),
    // 멧돼지: 보이면 돌진
    charger: (x, y = GROUND - 1) => L.enemies.push(mk(x, y, 'charger', { vx: -50, w: 34, x: x * T + 3 })),
    // 유령: 등을 돌리면 다가옴, 벽 통과
    ghost: (x, y = 7) => L.enemies.push(mk(x, y, 'ghost', { h: 28 })),
    // 쿵쿵 바위: 아래로 지나가면 떨어짐 (무적)
    thwomp: (x, y = 5) => L.enemies.push({ type: 'thwomp', x: x * T, y: y * T, oy: y * T, w: 40, h: 40, vx: 0, vy: 0, st: 'wait', t: 0, alive: true, squish: 0, immune: true }),
    // 상승 바람
    wind: (x, y, w, h) => L.winds.push({ x: x * T, y: y * T, w: w * T, h: h * T }),
    // 순간이동 포탈 (양방향)
    portal: (ax, ay, bx, by) => L.portals.push({ ax: ax * T + 20, ay: ay * T + 20, bx: bx * T + 20, by: by * T + 20 }),
    // 회전 불꽃 막대
    firebar: (x, y, len = 4, speed = 2) => { L.grid[y][x] = 1; L.firebars.push({ cx: x * T + 20, cy: y * T + 20, len, speed, a: 0 }); },
    // 깜빡이 블록
    blink: (x, y, w, g = 'a') => { for (let i = 0; i < w; i++) L.grid[y][x + i] = g === 'a' ? 5 : 6; },
    power: (x, y, type) => L.powers.push({ x: x * T + T / 2, y: y * T + T / 2, type }),
    sign: (x, y, text) => L.signs.push({ x: x * T + T / 2, y: y * T, text }),
    spawn: (x, y) => (L.spawn = { x, y }),
    goal: (x, y = GROUND - 1) => (L.goal = { x: x * T + T / 2, y: y * T }),
  };
  build(api);
  return L;
}

const LEVELS = [
  { name: '이끼 낀 성소', hue: 270, data: () => makeLevel(92, l => {
    l.spawn(2, 11);
    l.ground(0, 14); l.ground(18, 34); l.ground(38, 60); l.ground(66, 91);
    l.sign(4, 9, '공중에서 ↓ 내려찍기');
    l.device('ring',16,8); l.sign(15,6,'고리로 점프와 대시 충전!');
    l.coin(11, 6, 10); l.power(8, 11, 'glide');
    l.breakable(11, 11, 2, 1); l.coin(11, 11, 12);
    l.plat(14, 9, 5); l.coin(8, 15, 16, 17);
    l.spikes(24, 26); l.coin(8, 24, 25, 26);
    l.beast('scarab',31);
    l.sign(36, 8, '땅에서 S = 앉기');
    l.laser(41); l.coin(11, 41);
    l.plat(43, 9, 4); l.plat(48, 6, 4); l.coin(5, 49, 50);
    l.solid(54, 10, 2, 2); l.enemy(58);
    l.mover(60, 10, 3, 3, 0, 0.8); l.coin(8, 62, 63);
    l.spring(68); l.coin(4, 68); l.coin(3, 69);
    l.check(70);
    l.spikes(73, 74); l.coin(9, 73, 74);
    l.spiky(80); l.coin(11, 83, 84, 85);
    l.power(51, 5, 'magnet');
    l.power(21, 9, 'bolt'); l.frog(50);
    l.goal(88);
  })},
  { name: '크리스탈 협곡', hue: 200, data: () => makeLevel(110, l => {
    l.spawn(2, 11);
    l.ground(0, 10); l.ground(15, 22); l.ground(30, 44); l.ground(52, 58); l.ground(70, 84); l.ground(92, 109);
    l.coin(11, 5, 7);
    l.crumble(11, 10, 4); l.coin(9, 12, 13);
    l.solid(19, 9, 2, 3); l.coin(8, 19, 20);
    l.mover(23, 10, 3, 4, 0, 0.9); l.coin(7, 26);
    l.beast('sentinel',34); l.turret(43, -1);
    l.sign(32, 8, '총알은 S로 앉아서 피하기');
    l.plat(33, 7, 3); l.plat(38, 5, 3); l.coin(4, 38, 39, 40);
    l.bat(48, 7, 3); l.mover(45, 9, 2, 0, -4, 0.7); l.coin(4, 46);
    l.plat(47, 5, 3); l.spikes(54, 55);
    l.check(57); l.device('pool',23,9,7);
    l.crumble(59, 10, 11); l.bat(64, 7, 4, 2); l.coin(8, 62, 64, 66);
    l.laser(77, 3, 1.2); l.coin(11, 74, 80);
    l.spiky(82, GROUND - 1, 80);
    l.mover(85, 9, 2, 5, -2, 1.1); l.coin(6, 89);
    l.breakable(96, 8, 1, 4); l.solid(97, 7, 1, 5); l.coin(6, 97);
    l.turret(105, -1, GROUND - 1, 1.4); l.enemy(101);
    l.power(39, 3, 'jump3');
    l.power(16, 9, 'fire'); l.charger(40); l.thwomp(17, 6); l.wind(59, 3, 2, 9);
    l.goal(107);
  })},
  { name: '심연의 탑', hue: 320, data: () => makeLevel(124, l => {
    l.spawn(2, 11);
    l.ground(0, 8); l.ground(13, 16); l.ground(21, 24); l.ground(29, 40); l.ground(58, 64); l.ground(80, 90); l.ground(104, 123);
    l.coin(9, 10, 11); l.coin(9, 18, 19); l.coin(9, 26, 27);
    l.crumble(9, 11, 4); l.crumble(17, 11, 4); l.crumble(25, 11, 4);
    l.spikes(33, 34); l.spiky(37, GROUND - 1, 100);
    l.plat(41, 9, 2); l.plat(45, 7, 2); l.plat(49, 5, 2); l.coin(4, 49, 50);
    l.bat(46, 4, 4, 2.2);
    l.mover(52, 6, 2, 4, 4, 0.9); l.spikes(60, 61); l.coin(10, 60, 61);
    l.check(63); l.device('ring',53,7);
    l.mover(65, 10, 2, 0, -5, 0.8); l.plat(68, 4, 4); l.coin(3, 69, 70); l.enemy(70, 3, 60);
    l.mover(73, 6, 2, 6, 0, 1.2); l.bat(77, 5, 3, 2.4);
    l.laser(83, 2, 1.5); l.turret(89, -1, GROUND - 1, 1.3); l.coin(11, 84, 85);
    l.mover(91, 10, 2, 5, -3, 1.3); l.mover(98, 7, 2, 4, 3, 1.1); l.coin(5, 97, 98);
    l.spikes(107, 109); l.spiky(113, GROUND - 1, 130); l.laser(116, 0);
    l.spring(110); l.coin(4, 110, 111);
    l.coin(9, 107, 108, 109);
    l.power(71, 3, 'shield');
    l.power(62, 8, 'boomerang'); l.ghost(35, 6); l.firebar(86, 7, 4, 2);
    l.goal(120);
  })},
  { name: '기믹 공장', hue: 160, data: () => makeLevel(132, l => {
    l.spawn(2, 11);
    l.ground(0, 20); l.ground(24, 46); l.ground(50, 70); l.ground(76, 102); l.ground(106, 131);
    l.sign(5, 8, '스프링을 밟아봐!'); l.device('jet',25,11);
    l.spring(8); l.plat(9, 5, 4); l.coin(4, 9, 10, 11, 12);
    l.laser(15); l.laser(17); l.coin(11, 16);
    l.crumble(21, 11, 3); l.coin(10, 21, 22, 23);
    l.spiky(28); l.coin(9, 28);
    l.turret(36, -1, GROUND - 1, 1.5);
    l.breakable(40, 9, 2, 3); l.coin(11, 40, 41);
    l.sign(43, 8, '바닥도 부술 수 있어');
    l.breakable(44, GROUND, 2, 1); l.coin(12, 44, 45);
    l.crumble(47, 11, 3);
    l.check(52);
    l.laser(58, 3, 1.1); l.bat(62, 8, 4, 2); l.coin(11, 58, 60);
    l.spring(67); l.plat(66, 3, 4); l.coin(2, 67, 68);
    l.crumble(71, 11, 5); l.bat(73, 8, 2, 2.5); l.coin(9, 72, 74);
    l.enemy(80, GROUND - 1, 90); l.spiky(85, GROUND - 1, 70);
    l.turret(92, -1, GROUND - 1, 1.2); l.laser(95); l.coin(11, 95);
    l.check(99);
    l.mover(102, 11, 2, 3, 0, 1.2);
    l.laser(110, 4, 1.4); l.bat(116, 7, 3, 2.6); l.spiky(120, GROUND - 1, 90);
    l.turret(126, -1, GROUND - 1, 1.6);
    l.coin(11, 112, 118);
    l.breakable(30, GROUND, 1, 1); l.power(30, 12, 'dash2');
    l.power(60, 9, 'ice'); l.frog(34); l.charger(88);
    l.goal(129);
  })},
  { name: '스프링 하늘섬', hue: 30, data: () => makeLevel(120, l => {
    l.spawn(2, 11);
    l.ground(0, 12); l.ground(28, 40); l.ground(56, 70); l.ground(80, 119);
    l.sign(6, 8, '스프링으로 하늘섬까지!');
    l.spring(10); l.plat(14, 4, 5); l.coin(3, 15, 16, 17);
    l.plat(20, 8, 3); l.crumble(24, 6, 3); l.coin(5, 24, 25);
    l.beast('urn',32); l.spring(38); l.coin(2, 39, 40);
    l.crumble(43, 8, 3); l.bat(48, 6, 3); l.plat(51, 9, 3); l.coin(8, 51, 52, 53);
    l.check(57); l.laser(61); l.coin(11, 61);
    l.breakable(64, 10, 1, 2); l.coin(11, 64);
    l.turret(69, -1, GROUND - 1, 1.6);
    l.solid(73, 9, 1, 3); l.spring(73, 8); l.plat(76, 3, 4); l.coin(2, 76, 77, 78);
    l.spiky(85); l.laser(90, 3, 1.3); l.bat(95, 7, 3, 2);
    l.check(98); l.spring(102); l.plat(103, 4, 4); l.coin(3, 104, 105);
    l.device('ring',45,6); l.enemy(110, GROUND - 1, 100); l.turret(114, -1, GROUND - 1, 1.4);
    l.power(79, 2, 'speed');
    l.power(33, 8, 'blades'); l.wind(42, 2, 2, 10); l.ghost(90, 6);
    l.goal(117);
  })},
  { name: '레이저 요새', hue: 0, data: () => makeLevel(130, l => {
    l.spawn(2, 11);
    l.ground(0, 25); l.ground(30, 55); l.ground(60, 90); l.ground(95, 129);
    l.sign(5, 8, '레이저 연속! 계속 앉아서 가기');
    l.laser(8); l.laser(10); l.laser(12); l.coin(11, 9, 11);
    l.laser(17); l.turret(22, -1, GROUND - 1, 1.2);
    l.crumble(26, 11, 4); l.coin(10, 27, 28);
    l.laser(36, 2, 1.5); l.laser(43, 2, 1.5); l.coin(11, 39, 40);
    l.spiky(48); l.check(53); l.device('seal',51,11);
    l.crumble(56, 11, 4); l.bat(58, 8, 2, 2.4);
    l.breakable(64, 9, 2, 3); l.coin(11, 64, 65);
    l.turret(72, -1, GROUND - 1, 1.0); l.laser(76); l.spiky(80, GROUND - 1, 80);
    l.spring(86); l.plat(84, 4, 4); l.coin(3, 85, 86);
    l.mover(91, 11, 2, 3, 0, 1.3);
    l.check(97);
    l.laser(101, 3, 1.6); l.bat(105, 7, 3, 2.8); l.laser(109, 3, 1.6);
    l.spiky(115, GROUND - 1, 90); l.turret(121, -1, GROUND - 1, 1.1);
    l.breakable(118, GROUND, 2, 1); l.coin(12, 118, 119);
    l.power(87, 3, 'mega');
    l.power(50, 9, 'star'); l.thwomp(68, 6); l.charger(112);
    l.goal(126);
  })},
  { name: '별의 정상', hue: 50, data: () => makeLevel(140, l => {
    l.spawn(2, 11);
    l.ground(0, 10); l.ground(26, 40); l.ground(50, 75); l.ground(86, 110); l.ground(118, 139);
    l.sign(5, 8, '무너지는 발판을 뛰어넘어 봐!');
    l.crumble(11, 11, 3); l.crumble(16, 9, 3); l.crumble(21, 7, 3); l.coin(8, 17); l.coin(6, 22);
    l.bat(30, 7, 3, 2.5); l.spiky(34);
    l.breakable(36, GROUND, 2, 1); l.coin(12, 36, 37);
    l.spring(39); l.plat(42, 3, 4); l.coin(2, 43, 44);
    l.plat(44, 8, 2); l.crumble(47, 10, 2);
    l.check(51); l.laser(55, 2, 1.8); l.coin(11, 55);
    l.turret(62, -1, GROUND - 1, 1.0); l.laser(66); l.enemy(70, GROUND - 1, 120);
    l.mover(76, 10, 2, 7, 0, 1.4); l.bat(80, 6, 3, 3); l.coin(8, 79, 82);
    l.spiky(90, GROUND - 1, 100); l.spiky(96, GROUND - 1, 100);
    l.device('fall',31,11); l.check(100); l.laser(104, 2, 2); l.turret(109, -1, GROUND - 1, 0.9);
    l.crumble(111, 11, 7); l.bat(114, 8, 3, 3); l.coin(10, 112, 114, 116);
    l.laser(122); l.laser(125); l.coin(11, 123, 124);
    l.spring(130); l.coin(4, 130); l.coin(2, 131);
    l.ghost(60, 5); l.frog(93); l.thwomp(120, 6); l.firebar(70, 6, 4, -2.2);
    l.goal(137);
  })},
  { name: '괴물 소굴', hue: 290, data: () => makeLevel(150, l => {
    l.spawn(2, 11);
    l.ground(0, 20); l.ground(26, 50); l.ground(56, 80); l.ground(88, 110); l.ground(116, 149);
    l.sign(4, 8, '새 괴물 소굴! C로 공격, Q로 무기 바꾸기');
    l.beast('jackal',10); l.frog(15); l.coin(9, 10, 15);
    l.blink(21, 11, 5, 'a'); l.blink(21, 9, 5, 'b'); l.coin(8, 22, 24);
    l.sign(23, 6, '깜빡이 블록! 타이밍 맞춰');
    l.charger(35); l.thwomp(42, 5); l.thwomp(46, 5); l.coin(11, 44);
    l.wind(51, 3, 5, 9); l.coin(5, 52, 54);
    l.portal(58, 11, 72, 4); l.plat(70, 5, 5); l.coin(4, 71, 73);
    l.sign(60, 9, '포탈로 순간이동');
    l.ghost(65, 7); l.firebar(63, 8, 4, 2);
    l.check(77); l.device('belt',75,11,2);
    l.blink(81, 11, 7, 'b'); l.blink(81, 9, 7, 'a'); l.bat(84, 6, 3, 2.5);
    l.charger(95); l.frog(100); l.ghost(105, 5); l.turret(109, -1, GROUND - 1, 1.3);
    l.wind(111, 2, 5, 10); l.coin(4, 112, 114);
    l.thwomp(122, 5); l.thwomp(126, 5); l.spiky(132); l.frog(138);
    l.firebar(142, 8, 5, -2.5); l.coin(11, 140, 144);
    l.goal(147);
  })},
  ...expeditionLevels(makeLevel),
  ...ruinsLevels(makeLevel),
].map((stage,i)=>{
  if ((i+1)%5) return stage;
  const index=(i+1)/5-1;
  return {...stage, guardian:index, data:()=>addArena(stage.data(),index)};
});
const biomes = ['pine', 'frost', 'ember', 'mesa', 'pine', 'ember', 'frost', 'mesa'];
const themeOf = i => LEVELS[i].theme || biomes[i] || 'pine';

// ---------- Input ----------
const keys = {};
const pressed = {};
const touchButtons = new Map();
const touchKeys = new Set();
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Escape' && !$('library').classList.contains('hidden')) { closePanel(); return; }
  if (['KeyP','Escape'].includes(e.code) && (state === 'play' || state === 'pause')) {
    if ($('library').classList.contains('hidden')) togglePause();
    return;
  }
  if (state !== 'play') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
});
addEventListener('keyup', e => (keys[e.code] = false));
const down = (...c) => c.some(k => keys[k] || touchKeys.has(k));
const hit = (...c) => c.some(k => pressed[k]);

// ---------- State ----------
let state = 'title';
let levelIdx = 0, L, player, cam = { x: 0, y: 0 }, particles = [], rings = [], shake = 0;
let lives = 3, time = 0, totalTime = 0, totalCoins = 0, gameTime = 0;
let practice = false, bossPractice = false, worldTime = 0, focusLeft = 0, focusCooldown = 0;

const $ = id => document.getElementById(id);
const hud = $('hud');

const STAND_H = 34, CROUCH_H = 20;

// ---------- 능력 & 저장 ----------
const ABIL = {
  ...relics,
  magnet: { name: '자석', desc: '근처 별빛이 끌려와요' },
  jump3:  { name: '트리플 점프', desc: '공중에서 2번 더 점프!' },
  shield: { name: '방패', desc: '공격을 한 번 막아줘요 (8초 뒤 다시 충전)' },
  dash2:  { name: '더블 대시', desc: '공중에서 대시 2번!' },
  speed:  { name: '번개 신발', desc: '더 빨리 달려요' },
  mega:   { name: '메가 내려찍기', desc: '충격파가 2배로 커져요' },
  bolt:   { name: '번개 발사', desc: 'C키로 관통 번개! (Q: 무기 바꾸기)' },
  fire:   { name: '불꽃탄', desc: 'C키로 통통 튀는 불덩이 발사' },
  boomerang: { name: '부메랑', desc: 'C키로 던지면 적을 뚫고 돌아와요' },
  ice:    { name: '얼음 화살', desc: '적을 얼려요. 언 적에 닿으면 산산조각!' },
  star:   { name: '유도 별', desc: '별 3개가 적을 따라가요' },
  blades: { name: '회전 칼날', desc: '칼날 2개가 몸 주위를 돌며 적을 베어요' },
  glide: { name: '바람 날개', desc: '떨어질 때 점프를 누르고 있으면 천천히 활공해요' },
  rebound: { name: '벽차기', desc: '벽에 붙어 점프하면 반대쪽으로 뛰어올라요' },
  pulse: { name: '파동 대시', desc: '대시를 시작할 때 주변의 적과 탄환을 날려요' },
  rescue: { name: '수호 깃털', desc: '낙사할 때 목숨을 지켜요. 새 깃발에서 충전돼요' },
  focus: { name: '시간 집중', desc: 'E로 3초간 적과 함정을 느리게 해요. 12초마다 사용해요' },
  prism: { name: '프리즘', desc: 'C로 세 방향으로 관통하는 빛을 쏴요' },
};
let abilities = new Set();
const has = k => abilities.has(k);
const maxDash = () => (has('dash2') ? 2 : 1) + Number(trait('rogue',2));
const maxJumps = () => (has('jump3') ? 2 : 1) + Number(job==='wanderer' && artTime[0]>0);
let banner = null;
const WEAPONS = ['bolt', 'fire', 'boomerang', 'ice', 'star', 'prism', 'sun', 'reed', 'moon', 'eclipse'];
const abilityIndex = makeAbilityIndex(WEAPONS);
let shots = [], weaponIdx = 0, fireCd = 0;
const ownedWeapons = () => WEAPONS.filter(has);
const curWeapon = () => { const o = ownedWeapons(); return o.length ? o[weaponIdx % o.length] : null; };
const SAVE_KEY = 'lumen_save';
const BEST_KEY = 'lumen_best_50';
let savedOK = true;
function storeProgress(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch { savedOK = false; }
}
function saveGame(next = false) {
  if (practice) return;
  saveMastery();
  const freshStage = next || state === 'over';
  const saved = {
    stage: levelIdx + Number(next), abil: [...abilities], lives: state === 'over' ? 3 : lives, totalTime, totalCoins,
    weapon: curWeapon(), elapsed: freshStage ? 0 : time,
    flag: freshStage ? -1 : L.checks.findIndex(c => c.on && c.tx === L.spawn.x),
    coins: freshStage ? [] : L.coins.flatMap((c,i) => c.got ? [i] : []),
    rescued: !freshStage && L.rescued,
    lastLightUsed: !freshStage && L.lastLightUsed,
    jobCooldown: freshStage ? 0 : jobCooldown,
    artCooldown: freshStage ? [] : artCooldown,
    bonusShield: !freshStage && player.shield && !has('shield') && !has('mirror'),
    jobXP: freshStage ? 0 : L.jobXP,
    paidEnemies: freshStage ? [] : [...L.paidEnemies],
    fallCharmUsed: !freshStage && L.fallCharmUsed,
    rebirthUsed: !freshStage && L.rebirthUsed,
    bossHp: freshStage ? undefined : L.boss?.hp,
  };
  storeProgress(SAVE_KEY, JSON.stringify(saved));
}
function loadSave() {
  try {
    const sv = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!Number.isInteger(sv?.stage) || !LEVELS[sv.stage]) return null;
    sv.abil = Array.isArray(sv.abil) ? sv.abil.filter(k => Object.hasOwn(ABIL,k)) : [];
    return sv;
  } catch { return null; }
}
function newPlayer(protectedSpawn = false) {
  const floor = tileAt(L.spawn.x, L.spawn.y + 1);
  return {
    x: L.spawn.x * T + 7, y: L.spawn.y * T + 6, w: 26, h: STAND_H, vx: 0, vy: 0,
    onGround: isSolid(floor) || isPlat(floor), coyote: 0, buffer: 0, jumps: maxJumps(), face: 1, ride: null,
    dash: 0, dashCd: 0, dashLeft: maxDash(), inv: protectedSpawn ? (has('amber') ? 2.4 : 1.6) + (job==='knight' ? .8 : 0) : 0, protectedSpawn,
    shield: has('shield') || has('mirror'), shieldCd: 0, sx: 1, sy: 1, trail: [],
    pound: 0, windup: 0, crouch: false, stride: 0, gliding: false, wallLock: 0,
  };
}
function snapCamera() {
  cam.x = Math.max(0, Math.min(L.w*T-W,player.x-W*.38));
  cam.y = ROWS*T-H;
}
function loadLevel(i, saved = null) {
  levelIdx = i;
  L = LEVELS[i].data();
  loadCareer(saved);
  jobCooldown=Number.isFinite(saved?.jobCooldown) ? Math.max(0,Math.min(MAX_JOB_COOLDOWN,saved.jobCooldown)) : 0;
  L.rooms = LEVELS[i].rooms;
  L.powers = L.powers.filter(q => !has(q.type));
  L.rescued = Boolean(saved?.rescued);
  L.lastLightUsed = Boolean(saved?.lastLightUsed);
  if (L.boss && Number.isInteger(saved?.bossHp) && saved.bossHp>=0 && saved.bossHp<=L.boss.maxHp) {
    L.boss.hp=saved.bossHp;
  }
  const flag = bossPractice ? L.checks.at(-1) : L.checks[saved?.flag];
  if (flag) {
    L.spawn = { x: flag.tx, y: flag.ty };
    for (const c of L.checks) c.on = c.tx <= flag.tx;
  }
  if (Array.isArray(saved?.coins)) for (const n of saved.coins) if (L.coins[n]) L.coins[n].got = true;
  player = newPlayer(Boolean(flag));
  if (saved?.bonusShield === true) player.shield = true;
  particles = []; rings = []; shots = []; time = Number(saved?.elapsed) || 0;
  banner = null; shake = fireCd = focusLeft = focusCooldown = worldTime = 0;
  blinkA = true;
  snapCamera();
  updateHud();
  saveGame();
}

const pad = n => String(n).padStart(2,'0');
function updateHud() {
  updateCareerHud();
  const got = L.coins.filter(c => c.got).length;
  $('hud-level').textContent = (practice ? '연습 ' : '') + pad(levelIdx+1) + ' / ' + LEVELS.length + '  ·  ' + LEVELS[levelIdx].name;
  $('hud-coins').textContent = bossPractice ? '◆ 보스' : '✦ ' + got + ' / ' + L.coins.length;
  $('hud-lives').textContent = '♥'.repeat(Math.max(0,lives)) + '♡'.repeat(Math.max(0,3-lives));
  for (const [key, visible] of [['KeyC',!!curWeapon() || !!L.boss?.active],['KeyQ',ownedWeapons().length>1],['KeyE',canFocus()]]) {
    document.querySelector('[data-key="'+key+'"]').classList.toggle('hidden',!visible);
  }
  updateMeters();
}
function setLabel(id,text) {
  if ($(id).textContent !== text) $(id).textContent = text;
}
function updateMeters() {
  const w = curWeapon();
  const status = [];
  if (w) status.push(ABIL[w].name);
  else if (L.boss?.active) status.push('제단의 활');
  if (player.protectedSpawn) status.push('부활 보호');
  if (has('rescue') && !L.rescued) status.push('깃털');
  if (canFocus()) status.push(focusLeft>0 ? '집중 '+focusLeft.toFixed(1) : focusCooldown>0 ? 'E '+Math.ceil(focusCooldown)+'초' : 'E 집중');
  if (!savedOK) status.push('저장 불가');
  // Keep the same sprite while timers change.
  const weapon = w || (L.boss?.active ? 'altar' : '');
  const bar = $('hud-abil');
  if ((bar.dataset.weapon || '') !== weapon) {
    bar.dataset.weapon = weapon;
    bar.querySelector('canvas')?.remove();
    if (weapon) bar.prepend(abilityImage(weapon,80));
  }
  setLabel('hud-state',status.join(' · '));
  bar.hidden = !status.length;
  setLabel('hud-time',time.toFixed(1)+'s');
  updateJobButton();
  $('distance').style.width = Math.min(100,Math.max(0,(player.x+13)/L.goal.x*100)).toFixed(1)+'%';
}
function clearInput() {
  touchButtons.clear();
  touchKeys.clear();
  for (const group of [keys, pressed]) for (const k in group) delete group[k];
  for (const el of document.querySelectorAll('#touch .active')) el.classList.remove('active');
}
function toPlay() {
  clearInput(); state = 'play';
  if (actx && actx.state !== 'running') actx.resume();
  $('btn-pause').disabled = false;
  $('career-meter').classList.remove('hidden');
  $('message').classList.add('hidden');
  $('touch').classList.remove('hidden');
  document.activeElement?.blur();
}
function showMessage(title, body, btn, action) {
  clearInput();
  $('btn-pause').disabled = true;
  $('career-meter').classList.add('hidden'); $('career-toast').hidden=true;
  $('touch').classList.add('hidden');
  $('btn-change-job').hidden=state!=='pause' && state!=='clear';
  $('btn-change-job').textContent=!practice && readyToPromote() ? '전직 가능' : '직업 변경';
  $('msg-title').textContent = title;
  $('msg-body').innerHTML = body;
  $('btn-next').textContent = btn;
  $('message').classList.remove('hidden');
  $('btn-menu').textContent = bossPractice ? '수호자 선택' : practice ? '스테이지 선택' : '첫 화면';
  $('btn-next').onclick = () => { $('message').classList.add('hidden'); action(); };
  $('btn-next').focus({preventScroll:true});
}
function togglePause() {
  if (state === 'pause') return toPlay();
  if (state !== 'play') return;
  state = 'pause'; saveGame();
  showMessage('일시정지', '', '계속하기', toPlay);
  updatePauseSummary();
}
function updatePauseSummary() {
  $('msg-body').innerHTML=pad(levelIdx+1)+' · '+LEVELS[levelIdx].name+' · 능력 '+abilities.size+' / '+Object.keys(ABIL).length+
    '<br>'+jobName()+' Lv.'+mastery[job].level+' · '+xpBar(job).text;
  $('btn-change-job').textContent=!practice && readyToPromote() ? '전직 가능' : '직업 변경';
}
function titleScreen() {
  clearInput();
  state = 'title'; practice = bossPractice = false; L = null; player = null; cam.x = 0;
  $('message').classList.add('hidden');
  $('career-meter').classList.add('hidden'); $('career-toast').hidden=true;
  hud.classList.add('hidden'); $('touch').classList.add('hidden');
  $('title').classList.remove('hidden'); $('nav').classList.remove('hidden');
  const sv = loadSave();
  job=preferredJob;
  refreshJobName();
  $('btn-start').textContent = sv ? '이어하기' : '모험 시작';
  $('save-info').textContent = sv ? pad(sv.stage+1)+' · '+LEVELS[sv.stage].name+'  /  능력 '+sv.abil.length+'개' :
    LEVELS.length+'개 스테이지 · 수호자 10명 · 능력 '+Object.keys(ABIL).length+'종';
  $('btn-new').classList.toggle('hidden', !sv);
}
function startGame(fresh, practiceIndex = null, guardianOnly = false) {
  practice = practiceIndex !== null;
  bossPractice = practice && guardianOnly && LEVELS[practiceIndex].guardian !== undefined;
  const sv = fresh || practice ? null : loadSave();
  $('title').classList.add('hidden'); $('nav').classList.add('hidden');
  hud.classList.remove('hidden');
  abilities = new Set(sv?.abil || []);
  if (practice) {
    // Practice supplies earlier skills without spending or modifying campaign progress.
    for (const stage of LEVELS.slice(0,practiceIndex)) {
      const prior=stage.data();
      for (const q of prior.powers) abilities.add(q.type);
      if (prior.boss?.gift) abilities.add(prior.boss.gift);
    }
  }
  weaponIdx = Math.max(0,ownedWeapons().indexOf(sv?.weapon || (practice ? 'prism' : null)));
  lives = Number.isInteger(sv?.lives) && sv.lives > 0 && sv.lives <= 3 ? sv.lives : 3;
  totalTime = Number(sv?.totalTime) || 0; totalCoins = Number(sv?.totalCoins) || 0;
  loadLevel(practiceIndex ?? sv?.stage ?? 0, sv);
  toPlay(); beep(523,.1,'triangle');
}
function setPanelOpen(open) {
  $('library').classList.toggle('hidden', !open);
  for (const id of ['title', 'nav', 'message', 'hud', 'career-meter']) $(id).toggleAttribute('inert', open);
}
function closePanel() {
  setPanelOpen(false);
  (state==='title' ? $('btn-start') : $('btn-next')).focus({preventScroll:true});
}
function showPanel(stages) {
  const list = $('panel-list'); list.replaceChildren();
  list.className=stages?'stages':'skills';
  $('panel-name').textContent = stages ? '스테이지 연습' : '조작과 능력';
  const touch = window.matchMedia?.('(any-pointer: coarse), (max-width: 900px)').matches;
  $('panel-note').textContent = stages ? '원하는 구간을 골라 연습하세요. 이전 구간의 능력이 주어지며 본편 기록은 유지됩니다.' :
    touch ? '왼쪽 ◀ ▶로 이동하며 오른쪽 점프를 눌러요. 한 번 더 누르면 공중 점프! ↓는 앉기와 내려찍기, Ⅱ는 일시정지예요. 능력을 얻으면 공격·전환·집중 버튼이 나타나요. 색깔 테두리의 기술 버튼을 눌러 직업 스킬을 써요.' :
    '← → / A D 이동  ·  Space / ↑ 두 번 점프  ·  ↓ / S 앉기와 내려찍기  ·  Shift 대시  ·  C 공격  ·  Q 무기 전환  ·  E 집중  ·  F G R V 직업 기술  ·  P 일시정지';
  if (stages) {
    LEVELS.forEach((level,i) => {
      const btn=document.createElement('button'); btn.className=themeOf(i);
      const boss = window.LumenGuardians.list[level.guardian];
      if (boss) btn.classList.add('guardian');
      btn.innerHTML='<span>'+pad(i+1)+(boss?' ◆ 보스':'')+'</span>'+level.name+(boss?'<small>'+boss.name+'</small>':'');
      btn.onclick=()=>{ closePanel(); startGame(true,i); };
      list.append(btn);
    });
  } else {
    list.append(abilityBook());
  }
  setPanelOpen(true);
  list.scrollTop=0; $('btn-close').focus({preventScroll:true});
}
$('btn-start').onclick=()=>startGame(false);
$('btn-new').onclick=()=>{
  if (!loadSave() || confirm('스테이지 진행도와 수집한 능력을 초기화할까요? 직업 레벨과 전직 기록은 유지됩니다.')) startGame(true);
};
$('btn-atlas').onclick=$('btn-field').onclick=()=>{
  setPanelOpen(true); showAtlas();
};
$('btn-jobs').onclick=()=>showJobs();
$('btn-change-job').onclick=()=>!practice && readyToPromote() ? showCareer(job) : showJobs();
$('career-meter').onclick=()=>{
  if(state!=='play')return;
  togglePause();
  showCareer(job);
};
$('btn-stages').onclick=()=>showPanel(true);
$('btn-guide').onclick=$('btn-skills').onclick=()=>showPanel(false);
$('btn-pause').onclick=togglePause;
$('btn-menu').onclick=()=>{
  const wasPractice=practice, wasBoss=bossPractice;
  titleScreen();
  if(wasBoss){ setPanelOpen(true); showAtlas(1); }
  else if(wasPractice)showPanel(true);
};
$('btn-close').onclick=closePanel;
$('sound').onclick=()=>{
  muted=!muted;
  $('waves').classList.toggle('hidden',muted); $('mute').classList.toggle('hidden',!muted);
  $('sound').title=muted?'소리 켜기':'소리 끄기';
  $('sound').setAttribute('aria-label',$('sound').title);
  if(!muted)beep(700,.07,'triangle',.04);
};
function holdControl(id, button) {
  const key = button.dataset.key;
  touchButtons.set(id, button);
  touchKeys.add(key);
  pressed[key] = true;
  button.classList.add('active');
}
function releaseControl(id) {
  const button = touchButtons.get(id);
  if (!touchButtons.delete(id) || [...touchButtons.values()].includes(button)) return;
  touchKeys.delete(button.dataset.key);
  button.classList.remove('active');
}
for (const button of document.querySelectorAll('#touch button')) {
  button.addEventListener('pointerdown', e => {
    if (state !== 'play' || e.button > 0) return;
    e.preventDefault();
    button.setPointerCapture(e.pointerId);
    holdControl(e.pointerId, button);
  });
  // Slide the movement thumb across both arrows without releasing jump or attack.
  if (button.dataset.key.startsWith('Arrow')) {
    button.addEventListener('pointermove', e => {
      const current = touchButtons.get(e.pointerId);
      if (!current) return;
      const next = document.elementFromPoint(e.clientX, e.clientY);
      if (next === current || !next?.matches('#touch [data-key^="Arrow"]')) return;
      releaseControl(e.pointerId);
      holdControl(e.pointerId, next);
    });
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    button.addEventListener(type, e => releaseControl(e.pointerId));
  }
  button.addEventListener('contextmenu', e => e.preventDefault());
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state === 'play') togglePause();
});
addEventListener('blur',()=>{clearInput(); if(state==='play')togglePause()});
addEventListener('pagehide',()=>{if(state==='play')saveGame()});
titleScreen();

// ---------- Helpers ----------
const tileAt = (tx, ty) => (tx < 0 || tx >= L.w) ? 1 : (ty < 0 || ty >= ROWS) ? 0 : L.grid[ty][tx];
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function burst(x, y, color, n = 12, spd = 220, life = 0.6, size = 3) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = Math.random() * spd;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life, max: life, color, size: size * (0.5 + Math.random()) });
  }
}

function respawn() {
  resetArena(L.boss);
  stopArts();
  player = newPlayer(true);
  L.bullets = []; shots = []; focusLeft = jobTime = 0;
  snapCamera(); updateHud(); saveGame();
}
function hurt(force) {
  if (state!=='play' || player.inv>0 || (!force && (jobProtects() || artProtects(player)))) return;
  if (force && has('rescue') && !L.rescued) {
    L.rescued = true;
    respawn();
    sfx.warp();
    banner={ art:'rescue', title:'수호 깃털 발동', sub:'목숨을 지켰어요. 다음 깃발에서 다시 충전됩니다.', t:3 };
    burst(player.x+13,player.y+16,'#fdf6cd',28);
    return;
  }
  if (force && trait('wanderer',1) && !L.fallCharmUsed) {
    L.fallCharmUsed=true; respawn(); sfx.warp(); announceJob('낙하 부적 · 목숨을 지켰어요');
    return;
  }
  if (!force && player.shield) { // 방패가 막아줌
    player.shield = false; player.shieldCd = has('mirror')?5:8; player.inv = (has('amber')?2:1.2)+(job==='knight'?.8:0);
    sfx.brk(); shake = 8; burst(player.x + 13, player.y + 17, '#7ef9ff', 26, 300, 0.7, 4);
    L.bullets = [];
    if(trait('knight',0))shieldBurst(player);
    return;
  }
  if (lives===1 && has('lastlight') && !L.lastLightUsed) {
    L.lastLightUsed=true; respawn(); sfx.warp();
    banner={art:'lastlight',title:'불멸의 등불',sub:'마지막 생명을 지켰어요.',t:3};
    return;
  }
  if (lives===1 && trait('druid',2) && !L.rebirthUsed) {
    L.rebirthUsed=true; respawn(); sfx.warp(); announceJob('윤회 · 마지막 하트를 지켰어요');
    return;
  }
  lives--; sfx.hurt(); shake = 14;
  burst(player.x + 13, player.y + 17, '#ff6b9a', 30, 320, 0.9, 4);
  updateHud();
  if (lives <= 0) {
    state = 'over';
    showMessage('GAME OVER', `${LEVELS[levelIdx].name}에서 빛이 꺼졌습니다…`, '다시 도전', () => {
      lives = 3; loadLevel(levelIdx); toPlay();
    });
    saveGame();
    return;
  }
  respawn();
}

function killEnemy(e, color = '#c08cff') {
  if(!e.alive)return;
  e.alive = false; e.squish = 0.4;
  careerOnKill(e);
  sfx.stomp(); shake = Math.max(shake, 6);
  burst(e.x + e.w / 2, e.y + e.h / 2, color, 20, 260, 0.6, 3);
}

function breakTile(tx, ty) {
  L.grid[ty][tx] = 0; sfx.brk();
  burst(tx * T + T / 2, ty * T + T / 2, '#ffb36b', 16, 300, 0.7, 5);
}

// 무너지는 발판 밟기
function touchCrumble(tx, ty) {
  const k = tx + ',' + ty;
  if (!L.crumbles[k]) L.crumbles[k] = { tx, ty, t: 0.45, gone: false };
}

// 내려찍기 착지 충격파
function shockwave(p) {
  const cx = p.x + p.w / 2, fy = p.y + p.h;
  sfx.pound(); shake = 16;
  rings.push({ x: cx, y: fy, r: 10, life: has('mega') ? 0.7 : 0.4 });
  burst(cx, fy, '#7ef9ff', 26, 380, 0.5, 4);
  for (const e of L.enemies) {
    if (e.alive && !e.immune && Math.abs(e.x + e.w / 2 - cx) < (has('mega') ? 260 : 130) && Math.abs(e.y + e.h - fy) < 40) killEnemy(e, '#7ef9ff');
  }
}

// ---------- Update ----------
const GRAV = 2300, MAXFALL = 1000, SPEED = 300, ACC = 2600, FRIC = 2200, JUMP = 920, DJUMP = 820, POUND_SPD = 1500;

function canStand(p) {
  const top = p.y - (STAND_H - p.h);
  const ty = Math.floor(top / T);
  const x0 = Math.floor((p.x + 1) / T), x1 = Math.floor((p.x + p.w - 2) / T);
  for (let tx = x0; tx <= x1; tx++) if (isSolid(tileAt(tx, ty))) return false;
  return true;
}
function setCrouch(p, c) {
  if (c === p.crouch) return;
  if (c) { p.y += STAND_H - CROUCH_H; p.h = CROUCH_H; p.crouch = true; }
  else if (canStand(p)) { p.y -= STAND_H - CROUCH_H; p.h = STAND_H; p.crouch = false; }
}

function nearbyWall(p) {
  for(const side of [-1,1]) {
    const tx=Math.floor((p.x+(side<0?-2:p.w+2))/T);
    if(tx<0 || tx>=L.w) continue;
    if([p.y+5,p.y+p.h-6].some(y=>isSolid(tileAt(tx,Math.floor(y/T)))))return side;
  }
  return 0;
}

function dashWave(p) {
  const x=p.x+13, y=p.y+p.h/2;
  rings.push({x,y,r:5,life:.24,pulse:true});
  for(const e of L.enemies) {
    if(Math.hypot(e.x+e.w/2-x,e.y+e.h/2-y)<128) hitEnemy(e,'#ffe5a8');
  }
  L.bullets=L.bullets.filter(b=>Math.hypot(b.x-x,b.y-y)>=128);
  burst(x,y,'#ffe5a8',16,240,.4);
}

function update(dt) {
  time += dt;
  if (banner) banner.t -= dt;
  focusCooldown=Math.max(0,focusCooldown-dt);
  focusLeft=Math.max(0,focusLeft-dt);
  if(hit('KeyE') && canFocus() && focusCooldown<=0) {
    focusLeft=(has('hourglass')?4:3)+Number(trait('mage',0));
    focusCooldown=trait('mage',2)?6:has('hourglass')?8:12;
    sfx.warp(); burst(player.x+13,player.y+17,'#b3ecff',24,200,.6,3);
  }
  // Keep the player, input and clock at real speed while hazards slow down.
  const worldDt=dt*(focusLeft > 0 ? .32 : 1);
  worldTime+=worldDt;
  const nb = Math.floor(worldTime / 2.5) % 2 === 0;
  if (nb !== blinkA) { blinkA = nb; if (L.grid.some(row=>row.includes(5)||row.includes(6))) beep(blinkA ? 500 : 400, 0.06, 'square', 0.03); }
  const p = player;

  // movers
  for (const m of L.movers) {
    m.t += worldDt * m.speed;
    const k = (1 - Math.cos(m.t)) / 2;
    const nx = m.ox + m.dx * k, ny = m.oy + m.dy * k;
    m.vx = nx - m.x; m.vy = ny - m.y;
    m.x = nx; m.y = ny;
  }
  // lasers
  for (const z of L.lasers) { z.t += worldDt * z.speed; if (z.move) z.x = z.ox + Math.sin(z.t) * z.move; }
  // crumbling platforms
  for (const k in L.crumbles) {
    const c = L.crumbles[k];
    c.t -= worldDt;
    if (!c.gone && c.t <= 0) { c.gone = true; c.t = 3; L.grid[c.ty][c.tx] = 0; burst(c.tx * T + 20, c.ty * T + 6, '#ff7ad9', 8, 120, 0.5, 3); }
    else if (c.gone && c.t <= 0) { L.grid[c.ty][c.tx] = 4; delete L.crumbles[k]; }
  }

  // input
  const dir = (down('ArrowRight', 'KeyD') ? 1 : 0) - (down('ArrowLeft', 'KeyA') ? 1 : 0);
  const sDown = down('KeyS', 'ArrowDown');
  p.wallLock -= dt;
  if (dir && p.wallLock<=0 && p.dash<=0) p.face = dir;
  p.gliding = false;
  if (hit('Space', 'ArrowUp', 'KeyW', 'KeyZ')) p.buffer = 0.13;
  else p.buffer -= dt;
  // Don't spend the respawn grace period while waiting at a flag under turret fire.
  if (p.protectedSpawn && (!p.onGround || dir || sDown || down('Space','ArrowUp','KeyW','KeyZ','KeyC','KeyJ') ||
      hit('Space','ArrowUp','KeyW','KeyZ','ShiftLeft','ShiftRight','KeyX','KeyC','KeyJ','KeyE','KeyF','KeyG','KeyR','KeyV'))) {
    p.protectedSpawn = false;
  }
  if (!p.protectedSpawn) p.inv -= dt;
  p.coyote -= dt; p.dashCd -= dt; p.springT = (p.springT || 0) - dt;

  advanceArts(p,dt);
  updateJob(p,dt);

  // 앉기 (땅에서 S)
  if (p.onGround && !p.pound) setCrouch(p, sDown);
  else if (!p.onGround && p.crouch) setCrouch(p, false);

  // 내려찍기 (공중에서 S)
  if (hit('KeyS', 'ArrowDown') && !p.onGround && !p.pound && p.dash <= 0) {
    p.pound = 1; p.windup = 0.12; p.vx = 0; p.vy = 0; p.dash = 0;
    p.sx = 1.3; p.sy = 0.8; sfx.windup();
  }

  // dash
  if (!p.pound && hit('ShiftLeft', 'ShiftRight', 'KeyX') && p.dashLeft > 0 && p.dashCd <= 0) {
    if (p.crouch) setCrouch(p, false);
    p.dash = 0.16; p.dashCd = (has('echo')?.29:.45)*(job==='rogue'?.75:1); p.dashLeft--; p.vy = 0;
    sfx.dash(); shake = 3;
    if (has('pulse')) dashWave(p);
    onArtDash(p);
    if(trait('rogue',0))artCleanse(p,74);
  }

  // 공격 (C/J), 무기 바꾸기 (Q)
  fireCd -= dt;
  const owned = ownedWeapons();
  if (owned.length || L.boss?.active) {
    if (owned.length && hit('KeyQ')) { weaponIdx = (weaponIdx + 1) % owned.length; sfx.windup(); updateHud(); }
    if (fireCd <= 0 && (down('KeyC', 'KeyJ') || hit('KeyC', 'KeyJ'))) fireWeapon(p, curWeapon() || 'altar');
  }

  if (p.pound) {
    if (p.windup > 0) { p.windup -= dt; p.vx = 0; p.vy = 0; }
    else { p.vx = 0; p.vy = POUND_SPD; p.sx = 0.7; p.sy = 1.4; }
    p.trail.push({ x: p.x, y: p.y, life: 0.2 });
  } else if (p.dash > 0) {
    p.dash -= dt;
    p.vx = p.face * 820; p.vy = 0;
    p.trail.push({ x: p.x, y: p.y, life: 0.25 });
  } else {
    // horizontal
    const maxSpd = p.crouch ? 130 : (has('speed') ? 400 : SPEED);
    const icy = p.onGround && themeOf(levelIdx)==='frost' && !p.ride;
    const grip = !p.onGround ? .62 : icy ? .72 : 1;
    if(p.wallLock<=0) {
      const braking = dir && Math.sign(p.vx)!==dir;
      const accel = dir ? ACC*grip*(braking?1.55:1) : FRIC*(p.onGround ? icy ? .46 : 1 : .26);
      const dv = dir*maxSpd-p.vx;
      p.vx += Math.sign(dv)*Math.min(Math.abs(dv),accel*dt);
      if(Math.abs(p.vx)>maxSpd*1.15) p.vx*=Math.exp(-11*dt);
    }
    const wall = has('rebound') && !p.onGround && p.coyote<=0 ? nearbyWall(p) : 0;

    // jump
    if (p.buffer > 0) {
      if ((p.onGround || p.coyote > 0) && (!p.crouch || canStand(p))) {
        setCrouch(p, false);
        const carrier = p.ride;
        p.vy = -JUMP + (carrier ? Math.min(0,carrier.vy/dt)*.55 : 0);
        if (carrier) p.vx += carrier.vx/dt*.5;
        p.buffer = 0; p.coyote = 0; p.onGround = false; p.ride = null;
        p.sx = 0.7; p.sy = 1.35; sfx.jump();
        burst(p.x + 13, p.y + p.h, '#9ff', 8, 120, 0.35, 2);
      } else if(wall) {
        p.vx=-wall*345; p.vy=-JUMP*.93; p.face=-wall; p.wallLock=.14;
        p.buffer=0; p.sx=.82; p.sy=1.15;
        burst(p.x+13+wall*13,p.y+20,'#ffe9b3',10,135,.32,2);
        sfx.djump();
      } else if (!p.onGround && p.jumps > 0) {
        p.vy = -DJUMP; p.buffer = 0; p.jumps--;
        p.sx = 0.75; p.sy = 1.3; sfx.djump();
        burst(p.x + 13, p.y + p.h, '#d9a6ff', 16, 200, 0.5, 3);
      }
    }
    if (!down('Space', 'ArrowUp', 'KeyW', 'KeyZ') && p.vy < -250 && !(p.springT > 0)) p.vy = -250; // variable jump (스프링 점프는 제외)
    p.vy = Math.min(MAXFALL, p.vy + GRAV * dt);
    if (wall && dir===wall && p.vy>0) p.vy=Math.min(p.vy,165);
    if (has('glide') && !p.onGround && p.vy>70 && down('Space','ArrowUp','KeyW','KeyZ')) {
      p.gliding=true;
      // Drag increases with speed and settles at a slow descent.
      p.vy-=Math.min(p.vy-65,GRAV*(p.vy/155)**2*dt);
    }
  }

  // ride mover
  if (p.ride) { p.x += p.ride.vx; p.y += p.ride.vy; }

  // move X
  p.x += p.vx * dt;
  collideX(p);
  // move Y
  const prevBottom = p.y + p.h - (p.ride ? p.ride.vy : 0);
  const landingSpeed = p.vy;
  p.y += p.vy * dt;
  // Keep even a boosted spring jump on screen, below the status bar.
  if (p.y < 56 && p.vy < 0) { p.y = 56; p.vy = 0; p.springT = 0; }
  const wasGround = p.onGround;
  p.onGround = false; p.ride = null;
  // springs: 땅 충돌보다 먼저 검사 (안 그러면 땅에 먼저 닿아 속도가 0이 됨)
  let sprung = false;
  for (const s of L.springs) {
    const horiz = p.x + p.w > s.x && p.x < s.x + s.w;
    if (horiz && p.vy >= 0 && p.y + p.h >= s.y && prevBottom <= s.y + s.h) {
      const big = p.pound && p.windup <= 0;
      if (p.crouch) setCrouch(p, false);
      p.y = s.y - p.h; p.vy = big ? -1750 : -1350; p.pound = 0;
      p.jumps = maxJumps(); p.dashLeft = maxDash(); p.sx = 0.6; p.sy = 1.5; s.anim = 0.35;
      sfx.spring(); burst(s.x + 16, s.y, '#ffe27a', 14, 220, 0.5, 3);
      p.springT = 0.6; sprung = true; break;
    }
  }
  if (!sprung) {
    collideY(p, prevBottom);
    for (const m of L.movers) {
      if (p.vy >= 0 && p.x + p.w > m.x && p.x < m.x + m.w && prevBottom <= m.y - m.vy + 2 && p.y + p.h >= m.y) {
        p.y = m.y - p.h; p.vy = 0; p.onGround = true; p.ride = m;
      }
    }
  }
  if (p.onGround) {
    if (p.pound) { p.pound = 0; shockwave(p); }
    p.coyote = has('leeway')?.18:.1; p.jumps = maxJumps(); p.dashLeft = maxDash();
    p.gliding=false;
    const speed=Math.abs(p.vx);
    const stone=themeOf(levelIdx)!=='pine';
    const dust=themeOf(levelIdx)==='frost'?'#e5fcff':stone?'#d8a377':'#b5bd72';
    if (!wasGround && landingSpeed>85) {
      const force=Math.min(1,landingSpeed/930);
      p.sx=1+.22*force; p.sy=1-.2*force;
      shake=Math.max(shake,force**3*4);
      impact(force,stone);
      burst(p.x+13,p.y+p.h,dust,Math.ceil(10*force),125*force,.32,2.5);
    }
    if (!p.crouch && speed>20 && p.dash<=0) {
      const lastStep=Math.floor(p.stride/Math.PI);
      p.stride+=speed*dt*.069;
      if(Math.floor(p.stride/Math.PI)!==lastStep) {
        impact(.17+speed*.00025,stone);
        burst(p.x+13-p.face*8,p.y+p.h,dust,2,40,.2,1.8);
      }
    }
  }
  p.sx += (1 - p.sx) * Math.min(1, dt * 12);
  p.sy += (1 - p.sy) * Math.min(1, dt * 12);

  // fell
  if (p.y > ROWS * T + 60) { player.inv = 0; hurt(true); return; }

  if (L.devices.length) updateDevices(p,worldDt);
  if (player!==p || state!=='play')return;
  if (L.boss) updateArena(L.boss,p,dt,worldDt);
  if (player!==p || state!=='play')return;
  if (has('echo') && p.dash>0) L.bullets=L.bullets.filter(b=>Math.hypot(b.x-p.x,b.y-p.y)>104);

  // coins
  if (p.shieldCd > 0) { p.shieldCd -= dt; if (p.shieldCd <= 0 && (has('shield')||has('mirror'))) { p.shield = true; sfx.check(); } }
  for (const q of L.powers) {
    if (!q.got && Math.abs(p.x + 13 - q.x) < 28 && Math.abs(p.y + p.h / 2 - q.y) < 32) {
      q.got = true; abilities.add(q.type);
      if (q.type === 'shield') p.shield = true;
      if (WEAPONS.includes(q.type)) weaponIdx=ownedWeapons().indexOf(q.type);
      p.jumps = maxJumps(); p.dashLeft = maxDash();
      banner = { art: q.type, title: ABIL[q.type].name + ' 획득!', sub: ABIL[q.type].desc, t: 3 };
      sfx.win(); shake = 8; burst(q.x, q.y, '#ffe27a', 50, 380, 1, 4);
      updateHud(); saveGame();
    }
  }
  const starPull = job==='wanderer' && jobTime>0;
  const pullRange=starPull ? 420 : (has('lodestar') ? 246 : has('magnet') ? 180 : 0);
  const attraction=trait('wanderer',0) ? Math.max(90,pullRange+40) : pullRange;
  if (attraction) for (const c of L.coins) {
    if (c.got) continue;
    const dx = p.x + 13 - c.x, dy = p.y + p.h / 2 - c.y, d = Math.hypot(dx, dy);
    if (d < attraction && d > 1) {
      const pull=starPull?870:has('lodestar')?580:420;
      c.x+=dx/d*pull*dt;c.y+=dy/d*pull*dt;
    }
  }
  for (const c of L.coins) {
    if (!c.got && Math.abs(p.x + 13 - c.x) < 24 && Math.abs(p.y + p.h / 2 - c.y) < 28) {
      c.got = true;
      careerOnStar();
      if(job==='druid') jobCooldown=Math.max(0,jobCooldown-1);
      if(has('oasis') && lives<3 && L.coins.filter(c=>c.got).length===12) { lives++; sfx.check(); }
      sfx.coin(); burst(c.x, c.y, '#ffd76b', 14, 180, 0.5, 3); updateHud();
    }
  }
  // checkpoints
  for (const c of L.checks) {
    // Spring jumps and gliding can carry the player far above the flag.
    if (!c.on && Math.abs(p.x + 13 - (c.tx * T + 20)) < 24 && p.y < (c.ty + 1) * T) {
      if(c.tx<=L.spawn.x) continue;
      if(job==='wanderer') jobCooldown=0;
      if(trait('knight',1))artShield(p);
      gainJobXP(10);
      c.on = true; L.spawn = { x: c.tx, y: c.ty }; L.rescued=false; sfx.check(); saveGame();
      burst(c.tx * T + 20, c.ty * T, '#3fffb0', 30, 260, 0.8, 3);
    }
  }
  // spikes
  const hb = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
  for (const s of L.spikes) if (overlap(hb, { x: s.x + 8, y: s.y + 20, w: T - 16, h: 20 })) hurt();
  // lasers
  const phaseDash = has('veil') && p.dash>0;
  if (!phaseDash) for (const z of L.lasers) if (overlap(hb, { x: z.x, y: 0, w: z.w, h: z.bottom })) hurt();

  if(player!==p || state!=='play')return;
  // enemies
  for (const e of L.enemies) {
    if (!e.alive) { e.squish -= worldDt; continue; }
    if (e.frozen > 0) { // 얼어있는 적: 닿으면 산산조각
      e.frozen -= worldDt;
      if (overlap(p, e)) { killEnemy(e, '#bfefff'); if (p.vy > 0) p.vy = -500; }
      continue;
    }
    if (L.boss && p.x>=L.boss.left && e.x<L.boss.left) continue;
    if (e.ancient) window.LumenBestiary.update(e,p,worldDt);
    else if (e.type === 'bat') {
      e.t += worldDt * e.speed;
      const nx = e.ox + Math.sin(e.t * 0.6) * e.range;
      e.vx = nx - e.x; e.x = nx;
      e.y = e.oy + Math.sin(e.t * 2.2) * 26;
    } else if (e.type === 'turret') {
      e.cd -= worldDt;
      const dx = p.x - e.x;
      if (Math.abs(dx) < 560) e.dir = Math.sign(dx) || e.dir;
      if (e.cd <= 0 && Math.abs(dx) < 560) {
        e.cd = e.rate; sfx.shoot();
        // 총알 높이: 서 있으면 맞고, 앉으면 머리 위로 지나감
        const groundY = e.y + e.h;
        L.bullets.push({ x: e.x + (e.dir > 0 ? e.w : -10), y: groundY - 34, w: 12, h: 8, vx: e.dir * 270, life: 4 });
      }
    } else if (e.type === 'frog') {
      enemyGround(e, worldDt, false);
      if (e.onG) {
        e.vx = 0; e.cd -= worldDt;
        if (e.cd <= 0 && Math.abs(p.x - e.x) < 520) { e.cd = 1.3; e.vy = -760; e.vx = Math.sign(p.x - e.x) * 180; }
      }
    } else if (e.type === 'charger') {
      const dx = p.x - e.x;
      if (!(e.charge > 0) && Math.abs(dx) < 340 && Math.abs(p.y - e.y) < 50 && Math.sign(dx) === Math.sign(e.vx)) {
        e.charge = 1.3; e.vx = Math.sign(dx) * 400; beep(200, 0.2, 'sawtooth', 0.05, 200);
      }
      if (e.charge > 0) { e.charge -= worldDt; if (e.charge <= 0) e.vx = Math.sign(e.vx) * 50; }
      enemyGround(e, worldDt, true);
    } else if (e.type === 'ghost') {
      e.shy = Math.sign(e.x - p.x) === p.face; // 쳐다보면 멈춤
      if (!e.shy) {
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        e.x += dx / d * 85 * worldDt; e.y += dy / d * 85 * worldDt; e.vx = dx;
      }
    } else if (e.type === 'thwomp') {
      if (e.st === 'wait') {
        if (Math.abs(p.x + 13 - (e.x + 20)) < 60 && p.y > e.y) { e.st = 'fall'; e.vy = 0; }
      } else if (e.st === 'fall') {
        e.vy = Math.min(1200, e.vy + 3200 * worldDt); e.y += e.vy * worldDt;
        const by = Math.floor((e.y + e.h) / T);
        if ([Math.floor(e.x / T), Math.floor((e.x + 39) / T)].some(tx => isSolid(tileAt(tx, by))) || e.y > ROWS * T) {
          e.y = Math.min(e.y, by * T - e.h); e.st = 'land'; e.t = 0.8; shake = 12; sfx.pound();
          burst(e.x + 20, e.y + 40, '#bbb', 16, 200, 0.5, 4);
        }
      } else if (e.st === 'land') { e.t -= worldDt; if (e.t <= 0) e.st = 'rise'; }
      else { e.y -= 150 * worldDt; if (e.y <= e.oy) { e.y = e.oy; e.st = 'wait'; } }
    } else {
      enemyGround(e, worldDt, true);
    }
    if (!e.alive) continue;
    if (overlap(p, e)) {
      const stomp = p.vy > 0 && p.y + p.h - e.y < 22;
      if (e.immune) { if (stomp && e.st !== 'fall') { p.vy = -650; p.y = e.y - p.h; } else hurt(); }
      else if (p.pound) killEnemy(e, '#7ef9ff');
      else if (p.dash > 0) killEnemy(e);
      else if (stomp && e.type !== 'spiky') {
        killEnemy(e); p.vy = -650; p.jumps = maxJumps(); p.dashLeft = maxDash();
      } else hurt();
    }
  }
  if(player!==p || state!=='play')return;
  updateShots(dt, p);
  // 회전 불꽃 막대
  for (const f of L.firebars) {
    f.a += f.speed * worldDt;
    for (let i = 1; i <= f.len; i++) {
      const bx = f.cx + Math.cos(f.a) * i * 15, by = f.cy + Math.sin(f.a) * i * 15;
      if (!phaseDash && overlap(hb, { x: bx - 7, y: by - 7, w: 14, h: 14 })) hurt();
    }
  }
  if(player!==p || state!=='play')return;
  // 상승 바람
  for (const w of L.winds) if (overlap(p, w)) { p.vy = Math.max(-560, p.vy - 3600 * dt); if (p.pound) p.pound = 0; }
  // 포탈
  // A parked player must leave the receiving gate before it can trigger again.
  if (p.arrival && Math.hypot(p.x+p.w/2-p.arrival.x, p.y+p.h/2-p.arrival.y) > 32) {
    p.arrival = null;
  }
  if (!p.arrival) for (const q of L.portals) {
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
    let to = null;
    if (Math.hypot(pcx - q.ax, pcy - q.ay) < 26) to = [q.bx, q.by];
    else if (Math.hypot(pcx - q.bx, pcy - q.by) < 26) to = [q.ax, q.ay];
    if (to) {
      burst(pcx, pcy, '#ffb347', 24, 260, 0.6, 3);
      p.arrival = { x: to[0], y: to[1] };
      p.x = to[0] - p.w / 2; p.y = to[1] - p.h / 2;
      p.vx = p.vy = p.dash = p.pound = p.coyote = p.windup = p.springT = 0;
      p.onGround = p.gliding = false;
      p.ride=null; snapCamera(); sfx.warp(); burst(to[0], to[1], '#5fc8ff', 24, 260, 0.6, 3);
      return;
    }
  }
  // bullets
  for (const b of L.bullets) {
    b.x += b.vx * worldDt; b.life -= worldDt;
    if (isSolid(tileAt(Math.floor((b.x + b.w / 2) / T), Math.floor((b.y + 4) / T)))) b.life = 0;
    if (b.life > 0 && overlap(hb, b)) { b.life = 0; hurt(); }
  }
  L.bullets = L.bullets.filter(b => b.life > 0);

  if(player!==p || state!=='play')return;
  // goal
  if (!L.boss?.hp && L.goal && Math.abs(p.x + 13 - L.goal.x) < 26 && p.y + p.h > L.goal.y - 30 && p.y < L.goal.y + T) {
    finishLevel();
  }

  // trail & particles
  p.trail.forEach(t => (t.life -= dt)); p.trail = p.trail.filter(t => t.life > 0);
  for (const q of particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.vx *= Math.exp(-1.2*dt); }
  particles = particles.filter(q => q.life > 0);
  for (const r of rings) { r.life -= dt; r.r += 520 * dt; }
  rings = rings.filter(r => r.life > 0);
  for (const s of L.springs) s.anim = Math.max(0, s.anim - dt);
  if (Math.random() < dt*12) particles.push({ x: p.x + 13 + (Math.random() - 0.5) * 16, y: p.y + p.h / 2, vx: 0, vy: -30, life: 0.5, max: 0.5, color: '#7ef9ff', size: 2 });

  // camera
  const tx = L.boss?.active ? L.boss.left-120 : Math.max(0, Math.min(L.w * T - W, p.x + 13 - W / 2 + Math.max(-105, Math.min(105,p.vx*.24)) + p.face*24));
  const ty = Math.max(0, Math.min(ROWS * T - H, p.y - H / 2 + 40));
  cam.x += (tx - cam.x) * Math.min(1, dt * 6);
  cam.y += (ty - cam.y) * Math.min(1, dt * 4);
  shake *= Math.exp(-10*dt);
}

function enemyGround(e, dt, edgeTurn) {
  e.vy = Math.min(MAXFALL, e.vy + GRAV * dt);
  e.x += e.vx * dt;
  const front = e.vx > 0 ? e.x + e.w + 1 : e.x - 1;
  const ty = Math.floor((e.y + e.h / 2) / T);
  const footY = Math.floor((e.y + e.h + 4) / T);
  if (isSolid(tileAt(Math.floor(front / T), ty)) || (edgeTurn && tileAt(Math.floor(front / T), footY) === 0)) {
    e.vx = -e.vx; e.x += e.vx * dt * 2;
  }
  e.y += e.vy * dt; e.onG = false;
  const by = Math.floor((e.y + e.h) / T);
  for (const tx of [Math.floor(e.x / T), Math.floor((e.x + e.w - 1) / T)]) {
    if (tileAt(tx, by) && e.vy > 0) { e.y = by * T - e.h; e.vy = 0; e.onG = true; }
  }
  if (e.y > ROWS * T + 100) e.alive = false;
}

function hitEnemy(e, color) {
  if (!e.alive || e.immune) return false;
  killEnemy(e, color); return true;
}

function fireWeapon(p, type) {
  const f = p.face, x = p.x + p.w / 2 + f * 14, y = p.y + p.h * 0.45;
  const base = { type, x, y, vx: 0, vy: 0, r: 10, life: 1, pierce: false, hit: new Set(), age: 0 };
  if (type==='sun' || type==='eclipse' || type==='altar') {
    shots.push({...base,vx:f*(type==='sun'?1100:850),life:1,pierce:type!=='altar',r:10});
    fireCd=type==='eclipse'?.63:.4; sfx.zap();
  } else if (type==='reed') {
    for (const vy of [-310,-155,0,155,310]) shots.push({...base,hit:new Set(),vx:f*740,vy,r:6});
    fireCd=.51; sfx.shoot();
  } else if(type==='moon') {
    for (const side of [-1,1]) shots.push({...base,hit:new Set(),vx:f*720,side,origin:y,pierce:true});
    fireCd=.49; sfx.frz();
  } else if (type === 'prism') {
    for(const vy of [-210,0,210]) shots.push({...base,hit:new Set(),vx:f*700,vy,life:.82,pierce:true,r:7});
    fireCd=.48; beep(1100,.15,'sine',.045,-600);
  } else if (type === 'bolt') { shots.push({ ...base, vx: f * 980, r: 12, life: 0.55, pierce: true }); fireCd = 0.35; sfx.zap(); }
  else if (type === 'fire') { shots.push({ ...base, vx: f * 430, vy: -160, life: 2.4 }); fireCd = 0.3; beep(300, 0.1, 'sawtooth', 0.05, -100); }
  else if (type === 'boomerang') {
    if (shots.some(s => s.type === 'boomerang')) return;
    shots.push({ ...base, vx: f * 780, dir: f, r: 14, life: 3, pierce: true }); fireCd = 0.2; beep(500, 0.15, 'triangle', 0.05, 200);
  } else if (type === 'ice') { shots.push({ ...base, vx: f * 680, life: 0.9 }); fireCd = 0.45; sfx.frz(); }
  else if (type === 'star') {
    for (const vy of [-260, 0, 260]) shots.push({ ...base, vx: f * 320, vy, life: 2.2 });
    fireCd = 0.9; beep(1200, 0.15, 'triangle', 0.05, 400);
  }
  if(has('nova'))fireCd*=.75;
  if(job==='ranger')fireCd*=.82;
  if(trait('ranger',1) && windArrowCooldown<=0){
    artShot(p,'reed',p.face*990,0,.86,true);
    windArrowCooldown=2;
  }
}

function updateShots(dt, p) {
  for (const s of shots) {
    s.life -= dt; s.age += dt;
    if (s.type === 'fire') {
      s.vy += 1700 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const tb = tileAt(Math.floor(s.x / T), Math.floor((s.y + 8) / T));
      if (s.vy > 0 && (isSolid(tb) || isPlat(tb))) { s.y = Math.floor((s.y + 8) / T) * T - 8; s.vy = -430; }
      if (isSolid(tileAt(Math.floor((s.x + Math.sign(s.vx) * 8) / T), Math.floor(s.y / T)))) s.life = 0;
    } else if (s.type === 'boomerang') {
      s.vx -= s.dir * 1500 * dt; s.x += s.vx * dt;
      if (Math.sign(s.vx) !== s.dir) {
        s.y += (p.y + p.h / 2 - s.y) * Math.min(1, dt * 4);
        if (Math.abs(p.x + p.w / 2 - s.x) < 26) s.life = 0; // 잡기
      }
    } else if (s.type === 'star') {
      let best = L.boss?.active ? L.boss : null, bd = 650;
      for (const e of L.enemies) if (e.alive && !e.immune) { const d = Math.hypot(e.x + e.w / 2 - s.x, e.y + e.h / 2 - s.y); if (d < bd) { bd = d; best = e; } }
      if (best && s.age > 0.12) {
        const dx = best.x + best.w / 2 - s.x, dy = best.y + best.h / 2 - s.y, d = Math.hypot(dx, dy) || 1;
        s.vx += (dx / d * 560 - s.vx) * Math.min(1, dt * 6); s.vy += (dy / d * 560 - s.vy) * Math.min(1, dt * 6);
      } else s.vy *= 0.95;
      s.x += s.vx * dt; s.y += s.vy * dt;
    } else {
      s.x += s.vx * dt; s.y += s.vy * dt;
      if(s.type==='moon')s.y=s.origin-48*Math.min(1,s.age*10)+s.side*Math.sin(10*s.age)*48;
      if (isSolid(tileAt(Math.floor(s.x / T), Math.floor(s.y / T)))) { s.life = 0; burst(s.x, s.y, s.type === 'ice' ? '#bfefff' : '#ffe14d', 8, 150, 0.3, 3); }
    }
    const box = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
    const boss=L.boss;
    if(boss?.active && s.life>0 && !s.hit.has(boss) && overlap(box,boss)){
      s.hit.add(boss);
      strikeGuardian(boss,(s.type==='eclipse'?2:1)+Number(trait('ranger',2)));
      s.life=0;
    }
    for (const b of L.bullets) if (overlap(box, b)) b.life = 0; // 적 총알도 막음
    for (const e of L.enemies) {
      if (s.life <= 0) break;
      if (!e.alive || e.immune || s.hit.has(e) || !overlap(box, e)) continue;
      if (s.type === 'ice') { e.frozen = 4; s.life = 0; sfx.frz(); burst(s.x, s.y, '#bfefff', 14, 200, 0.5, 3); continue; }
      const col = { prism:'#acffff', bolt: '#ffe14d', fire: '#ff8a3f', boomerang: '#7ef9ff', star: '#fff6a0' }[s.type];
      hitEnemy(e, col); s.hit.add(e);
      if (!s.pierce) s.life = 0;
    }
  }
  shots = shots.filter(s => s.life > 0);
  // 회전 칼날 (패시브)
  if (has('blades')) for (let i = 0; i < 2; i++) {
    const a = gameTime * 5 + i * Math.PI;
    const bx = p.x + p.w / 2 + Math.cos(a) * 48, by = p.y + p.h / 2 + Math.sin(a) * 48;
    for (const e of L.enemies) if (e.alive && overlap({ x: bx - 12, y: by - 12, w: 24, h: 24 }, e)) hitEnemy(e, '#b18cff');
    for (const b of L.bullets) if (overlap({ x: bx - 12, y: by - 12, w: 24, h: 24 }, b)) b.life = 0;
  }
}

function drawShots() {
  for (const s of shots) {
    ctx.save();
    if(['sun','altar','reed','eclipse','moon'].includes(s.type)) {
      ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.vy,s.vx));
      ctx.shadowColor=ctx.fillStyle=({sun:'#ffcb54',eclipse:'#eea8ff',altar:'#81f9e9',reed:'#bbee86',moon:'#bbdeff'})[s.type];
      ctx.shadowBlur=14;
      if(s.type==='moon'){
        ctx.rotate(s.side*10*s.age);
        ctx.beginPath();ctx.arc(0,0,14,-1.75,1.75);ctx.quadraticCurveTo(13,0,-2,-14);ctx.fill();
      } else {
        const length=s.type==='sun'?46:24;
        ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(-4,-7);ctx.lineTo(-length,0);ctx.lineTo(-4,7);ctx.closePath();ctx.fill();
        ctx.fillStyle='#ffffdc';ctx.fillRect(-length*.75,-1,length*.75+7,2);
      }
    } else if(s.type==='prism') {
      ctx.translate(s.x,s.y); ctx.rotate(Math.atan2(s.vy,s.vx));
      ctx.shadowColor=ctx.fillStyle=s.vy===0?'#fff5a2':s.vy>0?'#87ffff':'#ffc7fd';
      ctx.shadowBlur=13;ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(0,-4);ctx.lineTo(-21,0);ctx.lineTo(0,4);ctx.fill();
      ctx.fillStyle='#fff';ctx.fillRect(-5,-1,10,2);
    } else if (s.type === 'bolt') {
      ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 3; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 20;
      ctx.beginPath(); ctx.moveTo(s.x - Math.sign(s.vx) * 40, s.y);
      for (let i = 1; i <= 5; i++) ctx.lineTo(s.x - Math.sign(s.vx) * (40 - i * 8), s.y + (Math.random() - 0.5) * 16);
      ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s.x, s.y, 5, 0, 7); ctx.fill();
    } else if (s.type === 'fire') {
      ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 18;
      const g = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, 11);
      g.addColorStop(0, '#fff6c0'); g.addColorStop(0.5, '#ffb347'); g.addColorStop(1, '#ff3a00');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, 10, 0, 7); ctx.fill();
    } else if (s.type === 'boomerang') {
      ctx.translate(s.x, s.y); ctx.rotate(gameTime * 20);
      ctx.strokeStyle = '#7ef9ff'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.moveTo(-14, -6); ctx.lineTo(0, 4); ctx.lineTo(14, -6); ctx.stroke();
    } else if (s.type === 'ice') {
      ctx.translate(s.x, s.y); ctx.rotate(s.vx > 0 ? 0 : Math.PI);
      ctx.fillStyle = '#d8f6ff'; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 16;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-6, -6); ctx.lineTo(-12, 0); ctx.lineTo(-6, 6); ctx.fill();
    } else if (s.type === 'star') {
      ctx.translate(s.x, s.y); ctx.rotate(gameTime * 8);
      ctx.fillStyle = '#fff6a0'; ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 16; ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? 4 : 10; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.fill();
    }
    ctx.restore();
  }
  if (has('blades')) for (let i = 0; i < 2; i++) {
    const a = gameTime * 5 + i * Math.PI, p = player;
    const bx = p.x + p.w / 2 + Math.cos(a) * 48, by = p.y + p.h / 2 + Math.sin(a) * 48;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(gameTime * 15);
    ctx.fillStyle = '#e6d9ff'; ctx.shadowColor = '#b18cff'; ctx.shadowBlur = 16; ctx.beginPath();
    for (let k = 0; k < 4; k++) { const b = k * Math.PI / 2; ctx.lineTo(Math.cos(b) * 13, Math.sin(b) * 13); ctx.lineTo(Math.cos(b + 0.6) * 4, Math.sin(b + 0.6) * 4); }
    ctx.fill(); ctx.restore();
  }
}

function drawGimmicks() {
  for (const w of L.winds) {
    ctx.save(); ctx.fillStyle = 'rgba(160,255,230,.07)'; ctx.fillRect(w.x, w.y, w.w, w.h);
    ctx.strokeStyle = 'rgba(190,255,240,.45)'; ctx.lineWidth = 2;
    for (let i = 0; i < w.w / 12; i++) {
      const lx = w.x + 6 + i * 12, ly = w.y + w.h - ((gameTime * 260 + i * 57) % w.h);
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + Math.sin(gameTime * 4 + i) * 3, ly - 18); ctx.stroke();
    }
    ctx.restore();
  }
  for (const q of L.portals) {
    [[q.ax, q.ay, '#ffb347'], [q.bx, q.by, '#5fc8ff']].forEach(([x, y, c]) => {
      ctx.save(); ctx.translate(x, y); ctx.strokeStyle = c; ctx.shadowColor = c; ctx.shadowBlur = 20; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 16 + i * 4, 26 + i * 4, 0, gameTime * 3 + i, gameTime * 3 + i + 4.5); ctx.stroke(); }
      ctx.fillStyle = c + '44'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 24, 0, 0, 7); ctx.fill();
      ctx.restore();
    });
  }
  for (const f of L.firebars) {
    ctx.save(); ctx.shadowColor = '#ff6a00'; ctx.shadowBlur = 16;
    for (let i = 1; i <= f.len; i++) {
      const bx = f.cx + Math.cos(f.a) * i * 15, by = f.cy + Math.sin(f.a) * i * 15;
      ctx.fillStyle = i % 2 ? '#ffb347' : '#ff5a1f'; ctx.beginPath(); ctx.arc(bx, by, 8, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
}

function collideX(p) {
  const y0 = Math.floor(p.y / T), y1 = Math.floor((p.y + p.h - 1) / T);
  if (p.vx > 0 || p.dash > 0 && p.face > 0) {
    const tx = Math.floor((p.x + p.w) / T);
    for (let ty = y0; ty <= y1; ty++) if (isSolid(tileAt(tx, ty))) { p.x = tx * T - p.w; p.vx = 0; p.dash = 0; return; }
  }
  if (p.vx < 0 || p.dash > 0 && p.face < 0) {
    const tx = Math.floor(p.x / T);
    for (let ty = y0; ty <= y1; ty++) if (isSolid(tileAt(tx, ty))) { p.x = (tx + 1) * T; p.vx = 0; p.dash = 0; return; }
  }
}

function collideY(p, prevBottom) {
  const x0 = Math.floor((p.x + 1) / T), x1 = Math.floor((p.x + p.w - 2) / T);
  if (p.vy >= 0) {
    const ty = Math.floor((p.y + p.h) / T);
    // 내려찍기 중이면 부서지는 블록을 뚫고 내려감
    if (p.pound && p.windup <= 0) {
      let broke = false;
      for (let tx = x0; tx <= x1; tx++) if (tileAt(tx, ty) === 3) { breakTile(tx, ty); broke = true; }
      if (broke) { shake = 10; return; }
    }
    for (let tx = x0; tx <= x1; tx++) {
      const t = tileAt(tx, ty);
      if (isSolid(t) || (isPlat(t) && prevBottom <= ty * T + 1)) {
        p.y = ty * T - p.h; p.vy = 0; p.onGround = true;
        for (let k = x0; k <= x1; k++) if (tileAt(k, ty) === 4) touchCrumble(k, ty);
        return;
      }
    }
  } else {
    const ty = Math.floor(p.y / T);
    for (let tx = x0; tx <= x1; tx++) if (isSolid(tileAt(tx, ty))) { p.y = (ty + 1) * T; p.vy = 0; return; }
  }
}

function finishLevel() {
  if(L.boss?.hp || state!=='play')return;
  if(has('lotusHeart') && lives<3)lives++;
  gainJobXP(35);
  saveMastery();
  state = 'clear'; sfx.win();
  const got = L.coins.filter(c => c.got).length;
  totalTime += time; totalCoins += got;
  burst(L.goal.x, L.goal.y, '#7ef9ff', 60, 400, 1.2, 4);
  const growth=practice ? '' : '<br>'+jobName()+' Lv.'+mastery[job].level+' · '+
    (L.jobXP ? '단계 총 경험치 +'+L.jobXP : '최고 레벨');
  const result = (L.boss?window.LumenGuardians.list[L.boss.index].name+' 격파<br>':'')+'✦ '+got+' / '+L.coins.length+'  ·  '+time.toFixed(1)+'초'+(got===L.coins.length?'<br>모든 별빛 수집!':'');
  if (practice) {
    const summary=bossPractice?window.LumenGuardians.list[L.boss.index].name+' 격파 · '+time.toFixed(1)+'초':result;
    showMessage('연습 완료', summary, '다시 연습', () => startGame(true,levelIdx,bossPractice));
  } else if (levelIdx < LEVELS.length - 1) {
    saveGame(true);
    showMessage('스테이지 완료',result+growth+'<br>다음 여정 · '+LEVELS[levelIdx+1].name,'다음 스테이지',()=>{
      loadLevel(levelIdx+1); toPlay();
    });
  } else {
    storeProgress(SAVE_KEY,null);
    let best = Infinity;
    try { best = Number(localStorage.getItem(BEST_KEY)) || Infinity; } catch {}
    if (totalTime < best) storeProgress(BEST_KEY,totalTime);
    showMessage('모든 여정 완료', '별빛 '+totalCoins+'개 · '+totalTime.toFixed(1)+'초'+growth+'<br>'+
      (totalTime<best?'새로운 최고 기록!':'최고 기록 '+best.toFixed(1)+'초'), '다시 모험하기',()=>startGame(true));
  }
}

// ---------- Render ----------
function render() {
  const theme=L ? themeOf(levelIdx) : 'pine';
  window.LumenLandscape.draw(ctx,theme,L?cam.x:0,gameTime,L?levelIdx:0,!L);
  if (!L) { window.LumenSpirit.title(ctx,gameTime,job,mastery[job].rank); return; }
  if(focusLeft>0) {
    ctx.fillStyle='rgba(28,58,119,.26)';ctx.fillRect(0,0,W,H);
  }
  ctx.save();
  const sx = (Math.random() - 0.5) * shake, sy = (Math.random() - 0.5) * shake;
  ctx.translate(Math.round(-cam.x + sx), Math.round(-cam.y + sy));

  // signs
  ctx.font = '600 15px system-ui'; ctx.textAlign = 'center';
  for (const s of L.signs) {
    if (L.boss?.active || (L.boss && !L.boss.hp && s.x>L.boss.left-100)) continue;
    const w = ctx.measureText(s.text).width + 22;
    ctx.fillStyle = 'rgba(4,27,34,.78)'; roundRect(s.x - w / 2, s.y - 14, w, 28, 8); ctx.fill();
    ctx.strokeStyle = '#ffde8e88'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#fff5d8'; ctx.fillText(s.text, s.x, s.y + 5);
  }

  window.LumenTerrain.draw(ctx,theme,L,cam.x,worldTime,blinkA);

  // checkpoints
  for (const c of L.checks) {
    const x = c.tx * T + 20, y = c.ty * T + T;
    ctx.save();
    ctx.fillStyle = '#ddd'; ctx.fillRect(x - 2, y - 56, 4, 56);
    const col = c.on ? '#3fffb0' : '#666a88';
    ctx.shadowColor = col; ctx.shadowBlur = c.on ? 18 : 0; ctx.fillStyle = col;
    const wv = Math.sin(gameTime * 6) * 3;
    ctx.beginPath(); ctx.moveTo(x + 2, y - 56); ctx.lineTo(x + 28, y - 48 + wv); ctx.lineTo(x + 2, y - 38); ctx.fill();
    ctx.restore();
  }

  // springs
  for (const s of L.springs) {
    const comp = s.anim > 0 ? Math.sin((s.anim / 0.35) * Math.PI) * 10 : 0;
    ctx.save();
    ctx.strokeStyle = '#ffd76b'; ctx.lineWidth = 3; ctx.shadowColor = '#ffd76b'; ctx.shadowBlur = 12;
    ctx.beginPath();
    const top = s.y - 6 - comp * -0.5 - (s.anim > 0 ? 8 : 0);
    for (let i = 0; i <= 4; i++) ctx.lineTo(s.x + (i % 2 ? 6 : 26), s.y + s.h - (i / 4) * (s.y + s.h - top - 4));
    ctx.stroke();
    ctx.fillStyle = '#ff7ad9'; roundRect(s.x - 2, top - 2, s.w + 4, 7, 3); ctx.fill();
    ctx.fillStyle = '#555'; ctx.fillRect(s.x, s.y + s.h - 4, s.w, 4);
    ctx.restore();
  }

  // spikes
  for (const s of L.spikes) {
    ctx.save(); ctx.shadowColor = '#ff4fa0'; ctx.shadowBlur = 12;
    ctx.fillStyle = '#ff4fa0';
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(s.x + i * 20 + 2, s.y + T); ctx.lineTo(s.x + i * 20 + 10, s.y + 16); ctx.lineTo(s.x + i * 20 + 18, s.y + T);
      ctx.fill();
    }
    ctx.restore();
  }

  // lasers (앉아서 지나가는 벽)
  for (const z of L.lasers) {
    ctx.save();
    const flick = 0.75 + Math.sin(gameTime * 30 + z.ox) * 0.25;
    ctx.globalAlpha = flick;
    ctx.shadowColor = '#ff3355'; ctx.shadowBlur = 24;
    const lg = ctx.createLinearGradient(z.x, 0, z.x + z.w, 0);
    lg.addColorStop(0, '#ff335533'); lg.addColorStop(0.5, '#ff8899'); lg.addColorStop(1, '#ff335533');
    ctx.fillStyle = lg; ctx.fillRect(z.x, 0, z.w, z.bottom);
    ctx.fillStyle = '#fff'; ctx.fillRect(z.x + z.w / 2 - 1.5, 0, 3, z.bottom);
    // 아래 끝 전기 장치
    ctx.globalAlpha = 1; ctx.fillStyle = '#2a1030'; roundRect(z.x - 6, z.bottom - 8, z.w + 12, 10, 4); ctx.fill();
    ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 4; i++) { const sx2 = z.x - 4 + i * 8; ctx.moveTo(sx2, z.bottom + 2); ctx.lineTo(sx2 + 4, z.bottom + 6 + Math.random() * 4); }
    ctx.stroke();
    ctx.restore();
  }

  // Rails indicate the full path of a moving platform.
  for (const m of L.movers) {
    ctx.save();
    ctx.strokeStyle='#b2faff94'; ctx.setLineDash([2,6]); ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(m.ox+m.w/2,m.oy+6); ctx.lineTo(m.ox+m.w/2+m.dx,m.oy+6+m.dy); ctx.stroke();
    const mg=ctx.createLinearGradient(0,m.y,0,m.y+m.h);
    mg.addColorStop(0,'#bbfff5');mg.addColorStop(.24,'#49bdb8');mg.addColorStop(.29,'#284c56');mg.addColorStop(1,'#142236');
    ctx.fillStyle=mg;roundRect(m.x,m.y,m.w,m.h,5);ctx.fill();
    ctx.fillStyle='#d9ba79';
    for(const edge of [m.x+4,m.x+m.w-10])ctx.fillRect(edge,m.y+1,6,12);
    ctx.shadowColor='#6ffffd';ctx.shadowBlur=9;ctx.fillStyle='#a6fff8';
    ctx.fillRect(m.x+m.w*.32,m.y+8,m.w*.36,2);
    ctx.restore();
  }

  // Faceted starlight stays readable against both dark rock and sunlit mist.
  for (const c of L.coins) {
    if (c.got || c.x<cam.x-25 || c.x>cam.x+W+25) continue;
    const bob = Math.sin(gameTime*3+c.x*.05)*3;
    const w = Math.abs(Math.cos(gameTime*2+c.x))*.52+.48;
    ctx.save();ctx.translate(c.x,c.y+bob);ctx.scale(w,1);
    ctx.shadowColor='#ffcc41';ctx.shadowBlur=12;
    ctx.fillStyle='#ffb733';ctx.lineWidth=1.5;ctx.strokeStyle='#9f5416';
    ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,0);ctx.lineTo(0,13);ctx.lineTo(-10,0);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.shadowBlur=0;
    ctx.fillStyle='#fff8c6';ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(2,-2);ctx.lineTo(-9,0);ctx.fill();
    ctx.fillStyle='#f08311';ctx.beginPath();ctx.moveTo(0,12);ctx.lineTo(2,-2);ctx.lineTo(9,0);ctx.fill();
    ctx.fillStyle='white';ctx.beginPath();ctx.arc(-2,-4,1.7,0,7);ctx.fill();ctx.restore();
  }

  drawGimmicks();
  drawDevices(ctx);
  if(L.boss)drawArena(L.boss);
  // enemies
  for (const e of L.enemies) {
    if (!e.alive && e.squish <= 0) continue;
    if (e.x < cam.x-70 || e.x > cam.x+W+70) continue;
    if (!e.flying && !['ghost','bat','thwomp'].includes(e.type)) drawShadow(e);
    if(e.ancient) window.LumenBestiary.draw(ctx,e,worldTime);
    else window.LumenCreatures.draw(ctx,e,worldTime);
  }

  // bullets
  for (const b of L.bullets) {
    ctx.save(); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffd34d';
    roundRect(b.x, b.y, b.w, b.h, 4); ctx.fill();
    ctx.globalAlpha = 0.4; ctx.fillRect(b.x - Math.sign(b.vx) * 14, b.y + 2, 14, 4);
    ctx.restore();
  }

  drawShots();
  // A stone arch frames the light at the end of the route.
  if (!L.boss?.hp && L.goal && L.goal.x-cam.x < W+80) {
    const { x, y } = L.goal;
    ctx.save();ctx.translate(x,y);
    const light=ctx.createRadialGradient(0,5,3,0,0,62);
    light.addColorStop(0,'#fffde5');light.addColorStop(.43,'#ffd76bb0');light.addColorStop(1,'#ffad2300');
    ctx.fillStyle=light;ctx.fillRect(-62,-62,124,118);
    ctx.beginPath();ctx.moveTo(-28,40);ctx.lineTo(-28,-18);ctx.arc(0,-18,28,Math.PI,2*Math.PI);ctx.lineTo(28,40);
    ctx.strokeStyle='#152e36';ctx.lineWidth=12;ctx.stroke();ctx.strokeStyle='#597575';ctx.lineWidth=8;ctx.stroke();
    ctx.strokeStyle='#ffdb81';ctx.lineWidth=2;ctx.shadowColor='#fff7a8';ctx.shadowBlur=10;ctx.stroke();
    ctx.fillStyle='#ffffdb';
    for(let i=0;i<14;i++){
      const h=(gameTime*36+i*53)%72;
      ctx.globalAlpha=Math.sin(h/72*Math.PI);
      ctx.fillRect(Math.sin(i*1.8+gameTime*.78)*19,35-h,1.8,4);
    }
    ctx.globalAlpha=1;ctx.translate(0,-7+Math.sin(gameTime*2)*4);
    ctx.beginPath();ctx.moveTo(0,-17);ctx.lineTo(4,-3);ctx.lineTo(12,0);ctx.lineTo(4,3);ctx.lineTo(0,17);ctx.lineTo(-4,3);ctx.lineTo(-12,0);ctx.lineTo(-4,-3);ctx.closePath();
    ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#efa82d';ctx.stroke();ctx.restore();
  }

  // shockwave rings
  for (const r of rings) {
    ctx.save(); ctx.globalAlpha = r.life / 0.4;
    ctx.strokeStyle = '#7ef9ff'; ctx.lineWidth = 5; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * (r.pulse?1:.25), 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }

  // particles
  for (const q of particles) {
    ctx.globalAlpha = Math.max(0, q.life / q.max);
    ctx.fillStyle = q.color; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
  }
  ctx.globalAlpha = 1;

  // 숨겨진 능력 구슬
  for (const q of L.powers) {
    if (q.got || q.x < cam.x-50 || q.x>cam.x+W+50) continue;
    const bob = Math.sin(gameTime * 3 + q.x) * 5;
    ctx.save();
    ctx.translate(q.x, q.y + bob);
    const hue = abilityColors[q.type];
    const glow = ctx.createRadialGradient(0,0,17,0,0,36);
    glow.addColorStop(0,hue+'cc'); glow.addColorStop(1,hue+'00');
    ctx.fillStyle=glow; ctx.fillRect(-36,-36,72,72);
    ctx.fillStyle='#0d2439'; ctx.strokeStyle=hue; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(0,0,20,0,Math.PI*2); ctx.fill(); ctx.stroke();
    drawAbility(ctx,q.type,0,0,39);
    ctx.rotate(gameTime*1.45);
    ctx.strokeStyle='#ffdf9e'; ctx.lineWidth=1.4;
    for(let side=0;side<2;side++) {
      ctx.rotate(Math.PI);
      ctx.beginPath(); ctx.arc(0,0,23,0,2.22); ctx.stroke();
      ctx.fillStyle='#fff4c4'; ctx.fillRect(21,-2,4,4);
    }
    ctx.restore();
  }

  drawPlayer();
  if (player.shield) {
    ctx.save(); ctx.strokeStyle = '#7ef9ff'; ctx.lineWidth = 2.5; ctx.globalAlpha = 0.6 + Math.sin(gameTime * 6) * 0.25;
    ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(player.x + player.w / 2, player.y + player.h / 2, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  if(L.boss?.active)drawBossMeter(L.boss);
  // 능력 획득 배너
  if (banner && banner.t > 0) {
    const a = Math.min(1, banner.t * 2, (3 - banner.t) * 4);
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = 'rgba(6,29,39,.9)'; roundRect(W / 2 - 221, 63, 442, 65, 11); ctx.fill();
    ctx.strokeStyle = '#ffe29e9c'; ctx.lineWidth = 1; ctx.stroke();
    ctx.textAlign = 'center';
    drawAbility(ctx, banner.art, W / 2-187, 95, 54);
    ctx.fillStyle = '#ffe27a'; ctx.font = '700 20px system-ui'; ctx.fillText(banner.title, W / 2+18, 89);
    ctx.fillStyle = '#e6d9ff'; ctx.font = '500 15px system-ui'; ctx.fillText(banner.sub, W / 2+18, 114, 370);
    ctx.restore();
  }

}

// Soft contact shadow follows the closest solid surface, even above moving platforms.
function drawShadow(p) {
  const x = p.x+p.w/2, feet=p.y+p.h;
  let floor=Infinity;
  for(let row=Math.ceil((feet-.01)/T);row<ROWS;row++) {
    const type=tileAt(Math.floor(x/T),row);
    if(isSolid(type)||isPlat(type)) { floor=row*T; break; }
  }
  for(const m of L.movers) if(x>=m.x && x<=m.x+m.w && m.y>=feet-.01)floor=Math.min(floor,m.y);
  if(floor-feet>245) return;
  const fade=1-Math.max(0,floor-feet)/260;
  ctx.save();ctx.globalAlpha=.6*fade;
  ctx.fillStyle='#071523';ctx.beginPath();ctx.ellipse(x,floor+1,9+fade*7,3.8,0,0,7);ctx.fill();ctx.restore();
}

function drawPlayer() {
  const p=player;
  drawShadow(p);
  for(const t of p.trail){
    ctx.save(); ctx.globalAlpha=t.life*1.45;
    ctx.fillStyle=p.pound?'#fdf0ae':'#86ffef';
    ctx.beginPath();ctx.ellipse(t.x+13,t.y+p.h*.46,11,14,0,0,7);ctx.fill();ctx.restore();
  }
  const glow=ctx.createRadialGradient(p.x+13,p.y+14,4,p.x+13,p.y+14,43);
  glow.addColorStop(0,p.pound?'#ffe19db5':JOBS[job].hue+'7a');glow.addColorStop(1,JOBS[job].hue+'00');
  ctx.fillStyle=glow;ctx.fillRect(p.x-30,p.y-29,86,86);
  window.LumenSpirit.draw(ctx,p,gameTime,false,job,mastery[job].rank);
  if(artTime.some(t=>t>0)) drawArts(ctx,p,gameTime);
  if(jobTime>0) drawJobEffects(ctx,p,job,jobTime,gameTime);
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// Fixed simulation step keeps jump range, platform contacts and dash distance frame-rate independent.
const STEP = 1/120;
let last = performance.now(), lag = 0;
function advance(dt) {
  if (state==='play') {
    lag+=dt;
    while (lag>=STEP && state==='play') {
      gameTime+=STEP;
      update(STEP);
      lag-=STEP;
      for (const k in pressed) delete pressed[k];
    }
    if(masteryDirty && state==='play') saveGame();
    updateMeters();
  } else {
    lag=0;
    if (state!=='pause') {
      gameTime+=dt;
      if(L) {
        for(const q of particles) {q.life-=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=500*dt;}
        particles=particles.filter(q=>q.life>0);
        shake*=Math.exp(-12*dt);
      }
    }
  }
}
function loop(now) {
  const dt = Math.max(0, Math.min(.1, (now-last)/1000)); last = now;
  advance(dt);
  render();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
