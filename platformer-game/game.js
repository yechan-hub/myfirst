// ===== Lumen Leap — Neon Platformer =====
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const T = 40;            // tile size
const ROWS = 14;         // level height in tiles
const GROUND = 12;       // y of ground top row
// 타일: 0 빈칸, 1 벽, 2 발판(위로만), 3 부서지는 블록(내려찍기로 파괴), 4 무너지는 발판
let blinkA = true; // 깜빡이 블록: A그룹(5)과 B그룹(6)이 번갈아 나타남
const isSolid = t => t === 1 || t === 3 || (t === 5 && blinkA) || (t === 6 && !blinkA);
const isPlat = t => t === 2 || t === 4;

// ---------- Audio ----------
let actx = null;
function beep(freq, dur = 0.1, type = 'square', vol = 0.08, slide = 0) {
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
    bullets: [], powers: [], crumbles: {}, winds: [], portals: [], firebars: [], spawn: { x: 2, y: 11 }, goal: null,
  };
  const mk = (x, y, type, extra = {}) => Object.assign({ x: x * T + 5, y: y * T + 14, w: 30, h: 26, vx: 0, vy: 0, alive: true, squish: 0, type }, extra);
  const api = {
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
  { name: '네온 초원', hue: 270, data: () => makeLevel(92, l => {
    l.spawn(2, 11);
    l.ground(0, 14); l.ground(18, 34); l.ground(38, 60); l.ground(66, 91);
    l.sign(4, 9, '공중에서 S = 내려찍기!');
    l.coin(11, 6, 8, 10);
    l.breakable(11, 11, 2, 1); l.coin(11, 11, 12);
    l.plat(14, 9, 5); l.coin(8, 15, 16, 17);
    l.spikes(24, 26); l.coin(8, 24, 25, 26);
    l.enemy(31);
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
    l.enemy(34); l.turret(43, -1);
    l.sign(32, 8, '총알은 S로 앉아서 피하기');
    l.plat(33, 7, 3); l.plat(38, 5, 3); l.coin(4, 38, 39, 40);
    l.bat(48, 7, 3); l.mover(45, 9, 2, 0, -4, 0.7); l.coin(4, 46);
    l.plat(47, 5, 3); l.spikes(54, 55);
    l.check(57);
    l.crumble(59, 10, 11); l.bat(64, 7, 4, 2); l.coin(8, 62, 64, 66);
    l.laser(77, 3, 1.2); l.coin(11, 74, 80);
    l.spiky(82, GROUND - 1, 80);
    l.mover(85, 9, 2, 5, -2, 1.1); l.coin(6, 89);
    l.breakable(96, 8, 1, 4); l.solid(97, 7, 1, 5); l.coin(6, 97);
    l.turret(105, -1, GROUND - 1, 1.4); l.enemy(101);
    l.power(39, 3, 'jump3');
    l.power(16, 9, 'fire'); l.charger(40); l.thwomp(17, 6); l.wind(56, 3, 2, 9);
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
    l.check(63);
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
    l.sign(5, 8, '스프링을 밟아봐!');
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
    l.enemy(32); l.spring(38); l.coin(2, 39, 40);
    l.crumble(43, 8, 3); l.bat(48, 6, 3); l.plat(51, 9, 3); l.coin(8, 51, 52, 53);
    l.check(57); l.laser(61); l.coin(11, 61);
    l.breakable(64, 10, 1, 2); l.coin(11, 64);
    l.turret(69, -1, GROUND - 1, 1.6);
    l.solid(73, 9, 1, 3); l.spring(73, 8); l.plat(76, 3, 4); l.coin(2, 76, 77, 78);
    l.spiky(85); l.laser(90, 3, 1.3); l.bat(95, 7, 3, 2);
    l.check(98); l.spring(102); l.plat(103, 4, 4); l.coin(3, 104, 105);
    l.enemy(110, GROUND - 1, 100); l.turret(114, -1, GROUND - 1, 1.4);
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
    l.spiky(48); l.check(53);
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
    l.sign(5, 8, '마지막 스테이지! 모든 기술을 써봐');
    l.crumble(11, 11, 3); l.crumble(16, 9, 3); l.crumble(21, 7, 3); l.coin(8, 17); l.coin(6, 22);
    l.bat(30, 7, 3, 2.5); l.spiky(34);
    l.breakable(36, GROUND, 2, 1); l.coin(12, 36, 37);
    l.spring(39); l.plat(42, 3, 4); l.coin(2, 43, 44);
    l.plat(44, 8, 2); l.crumble(47, 10, 2);
    l.check(51); l.laser(55, 2, 1.8); l.coin(11, 55);
    l.turret(62, -1, GROUND - 1, 1.0); l.laser(66); l.enemy(70, GROUND - 1, 120);
    l.mover(76, 10, 2, 7, 0, 1.4); l.bat(80, 6, 3, 3); l.coin(8, 79, 82);
    l.spiky(90, GROUND - 1, 100); l.spiky(96, GROUND - 1, 100);
    l.check(100); l.laser(104, 2, 2); l.turret(109, -1, GROUND - 1, 0.9);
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
    l.frog(10); l.frog(15); l.coin(9, 10, 15);
    l.blink(21, 11, 5, 'a'); l.blink(21, 9, 5, 'b'); l.coin(8, 22, 24);
    l.sign(23, 6, '깜빡이 블록! 타이밍 맞춰');
    l.charger(35); l.thwomp(42, 5); l.thwomp(46, 5); l.coin(11, 44);
    l.wind(51, 3, 5, 9); l.coin(5, 52, 54);
    l.portal(58, 11, 72, 4); l.plat(70, 5, 5); l.coin(4, 71, 73);
    l.sign(60, 9, '포탈로 순간이동');
    l.ghost(65, 7); l.firebar(63, 8, 4, 2);
    l.check(77);
    l.blink(81, 11, 7, 'b'); l.blink(81, 9, 7, 'a'); l.bat(84, 6, 3, 2.5);
    l.charger(95); l.frog(100); l.ghost(105, 5); l.turret(109, -1, GROUND - 1, 1.3);
    l.wind(111, 2, 5, 10); l.coin(4, 112, 114);
    l.thwomp(122, 5); l.thwomp(126, 5); l.spiky(132); l.frog(138);
    l.firebar(142, 8, 5, -2.5); l.coin(11, 140, 144);
    l.goal(147);
  })},
];

// ---------- Input ----------
const keys = {};
const pressed = {};
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (!keys[e.code]) pressed[e.code] = true;
  keys[e.code] = true;
});
addEventListener('keyup', e => (keys[e.code] = false));
const down = (...c) => c.some(k => keys[k]);
const hit = (...c) => c.some(k => pressed[k]);

// ---------- State ----------
let state = 'title';
let levelIdx = 0, L, player, cam = { x: 0, y: 0 }, particles = [], rings = [], shake = 0;
let lives = 3, time = 0, totalTime = 0, totalCoins = 0, gameTime = 0;
const stars = Array.from({ length: 120 }, () => ({ x: Math.random() * W * 2, y: Math.random() * H * 0.8, s: Math.random() * 1.8 + 0.3, p: Math.random() * 6 }));

const $ = id => document.getElementById(id);
const hud = $('hud');

const STAND_H = 34, CROUCH_H = 20;

// ---------- 능력 & 저장 ----------
const ABIL = {
  magnet: { icon: '🧲', name: '자석', desc: '근처 별빛이 끌려와요' },
  jump3:  { icon: '🪽', name: '트리플 점프', desc: '공중에서 2번 더 점프!' },
  shield: { icon: '🛡️', name: '방패', desc: '공격을 한 번 막아줘요 (8초 뒤 다시 충전)' },
  dash2:  { icon: '💨', name: '더블 대시', desc: '공중에서 대시 2번!' },
  speed:  { icon: '👟', name: '번개 신발', desc: '더 빨리 달려요' },
  mega:   { icon: '💥', name: '메가 내려찍기', desc: '충격파가 2배로 커져요' },
  bolt:   { icon: '⚡', name: '번개 발사', desc: 'C키로 관통 번개! (Q: 무기 바꾸기)' },
  fire:   { icon: '🔥', name: '불꽃탄', desc: 'C키로 통통 튀는 불덩이 발사' },
  boomerang: { icon: '🪃', name: '부메랑', desc: 'C키로 던지면 적을 뚫고 돌아와요' },
  ice:    { icon: '❄️', name: '얼음 화살', desc: '적을 얼려요. 얼은 적에 닿으면 산산조각!' },
  star:   { icon: '🌟', name: '유도 별', desc: '별 3개가 적을 따라가요' },
  blades: { icon: '🌀', name: '회전 칼날', desc: '칼날 2개가 몸 주위를 돌며 적을 베어요' },
};
let abilities = new Set();
const has = k => abilities.has(k);
const maxDash = () => (has('dash2') ? 2 : 1);
const maxJumps = () => (has('jump3') ? 2 : 1);
let banner = null;
const WEAPONS = ['bolt', 'fire', 'boomerang', 'ice', 'star'];
let shots = [], weaponIdx = 0, fireCd = 0;
const ownedWeapons = () => WEAPONS.filter(has);
const curWeapon = () => { const o = ownedWeapons(); return o.length ? o[weaponIdx % o.length] : null; };
const SAVE_KEY = 'lumen_save';
function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify({ stage: levelIdx, abil: [...abilities], lives, totalTime, totalCoins }));
}
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
function newPlayer() {
  return {
    x: L.spawn.x * T + 7, y: L.spawn.y * T + 6, w: 26, h: STAND_H, vx: 0, vy: 0,
    onGround: false, coyote: 0, buffer: 0, jumps: maxJumps(), face: 1, ride: null,
    dash: 0, dashCd: 0, dashLeft: maxDash(), inv: 0, shield: has('shield'), shieldCd: 0, sx: 1, sy: 1, trail: [],
    pound: 0, windup: 0, crouch: false,
  };
}

function loadLevel(i) {
  levelIdx = i;
  L = LEVELS[i].data();
  L.powers = L.powers.filter(q => !has(q.type));
  player = newPlayer();
  particles = []; rings = []; shots = []; time = 0;
  cam.x = 0; cam.y = (ROWS * T) - H;
  updateHud();
  saveGame();
}

function updateHud() {
  const got = L.coins.filter(c => c.got).length;
  $('hud-level').textContent = `STAGE ${levelIdx + 1} · ${LEVELS[levelIdx].name}`;
  $('hud-coins').textContent = `✦ ${got} / ${L.coins.length}`;
  $('hud-lives').textContent = '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
  $('hud-abil').textContent = abilities.size ? [...abilities].map(k => k === curWeapon() ? `[${ABIL[k].icon}]` : ABIL[k].icon).join(' ') : '능력 없음';
}

function showMessage(title, body, btn, action) {
  $('msg-title').textContent = title;
  $('msg-body').innerHTML = body;
  $('btn-next').textContent = btn;
  $('message').classList.remove('hidden');
  $('btn-next').onclick = () => { $('message').classList.add('hidden'); action(); };
  setTimeout(() => $('btn-next').focus(), 50);
}

function startGame(fresh) {
  const sv = fresh ? null : loadSave();
  $('title').classList.add('hidden');
  hud.classList.remove('hidden');
  if (sv) {
    abilities = new Set(sv.abil || []); lives = sv.lives > 0 ? sv.lives : 3;
    totalTime = sv.totalTime || 0; totalCoins = sv.totalCoins || 0;
    loadLevel(Math.min(sv.stage || 0, LEVELS.length - 1));
  } else {
    localStorage.removeItem(SAVE_KEY);
    abilities = new Set(); lives = 3; totalTime = 0; totalCoins = 0;
    loadLevel(0);
  }
  state = 'play';
  beep(523, 0.1, 'triangle');
}
$('btn-start').onclick = () => startGame(false);
$('btn-new').onclick = () => {
  if (loadSave() && !confirm('저장된 진행과 능력이 모두 지워져요. 처음부터 할까요?')) return;
  startGame(true);
};
(function initTitle() {
  const sv = loadSave();
  if (sv) {
    const icons = (sv.abil || []).map(k => ABIL[k] ? ABIL[k].icon : '').join(' ');
    $('btn-start').textContent = `▶ 이어하기 · STAGE ${(sv.stage || 0) + 1}`;
    $('save-info').textContent = icons ? `보유 능력: ${icons}` : '';
    $('btn-new').classList.remove('hidden');
  }
})();

// ---------- Helpers ----------
const tileAt = (tx, ty) => (tx < 0 || tx >= L.w) ? 1 : (ty < 0 || ty >= ROWS) ? 0 : L.grid[ty][tx];
const overlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function burst(x, y, color, n = 12, spd = 220, life = 0.6, size = 3) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, s = Math.random() * spd;
    particles.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life, max: life, color, size: size * (0.5 + Math.random()) });
  }
}

function hurt(force) {
  if (player.inv > 0) return;
  if (!force && player.shield) { // 방패가 막아줌
    player.shield = false; player.shieldCd = 8; player.inv = 1.2;
    sfx.brk(); shake = 8; burst(player.x + 13, player.y + 17, '#7ef9ff', 26, 300, 0.7, 4);
    L.bullets = [];
    return;
  }
  lives--; sfx.hurt(); shake = 14;
  burst(player.x + 13, player.y + 17, '#ff6b9a', 30, 320, 0.9, 4);
  updateHud();
  if (lives <= 0) {
    state = 'over';
    showMessage('GAME OVER', `${LEVELS[levelIdx].name}에서 빛이 꺼졌습니다…`, '다시 도전', () => {
      lives = 3; loadLevel(levelIdx); state = 'play';
    });
    lives = 3; saveGame();
    return;
  }
  player = newPlayer();
  L.bullets = [];
  player.inv = 1.6;
}

function killEnemy(e, color = '#c08cff') {
  e.alive = false; e.squish = 0.4;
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

function update(dt) {
  time += dt;
  const nb = Math.floor(time / 2.5) % 2 === 0;
  if (nb !== blinkA) { blinkA = nb; beep(blinkA ? 500 : 400, 0.06, 'square', 0.03); }
  const p = player;

  // movers
  for (const m of L.movers) {
    m.t += dt * m.speed;
    const k = (1 - Math.cos(m.t)) / 2;
    const nx = m.ox + m.dx * k, ny = m.oy + m.dy * k;
    m.vx = nx - m.x; m.vy = ny - m.y;
    m.x = nx; m.y = ny;
  }
  // lasers
  for (const z of L.lasers) { z.t += dt * z.speed; if (z.move) z.x = z.ox + Math.sin(z.t) * z.move; }
  // crumbling platforms
  for (const k in L.crumbles) {
    const c = L.crumbles[k];
    c.t -= dt;
    if (!c.gone && c.t <= 0) { c.gone = true; c.t = 3; L.grid[c.ty][c.tx] = 0; burst(c.tx * T + 20, c.ty * T + 6, '#ff7ad9', 8, 120, 0.5, 3); }
    else if (c.gone && c.t <= 0) { L.grid[c.ty][c.tx] = 4; delete L.crumbles[k]; }
  }

  // input
  const dir = (down('ArrowRight', 'KeyD') ? 1 : 0) - (down('ArrowLeft', 'KeyA') ? 1 : 0);
  const sDown = down('KeyS', 'ArrowDown');
  if (dir) p.face = dir;
  if (hit('Space', 'ArrowUp', 'KeyW', 'KeyZ')) p.buffer = 0.13;
  else p.buffer -= dt;
  p.coyote -= dt; p.dashCd -= dt; p.inv -= dt; p.springT = (p.springT || 0) - dt;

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
    p.dash = 0.16; p.dashCd = 0.45; p.dashLeft--; p.vy = 0;
    sfx.dash(); shake = 4;
  }

  // 공격 (C/J), 무기 바꾸기 (Q)
  fireCd -= dt;
  const owned = ownedWeapons();
  if (owned.length) {
    if (hit('KeyQ')) { weaponIdx = (weaponIdx + 1) % owned.length; sfx.windup(); updateHud(); }
    if (down('KeyC', 'KeyJ') && fireCd <= 0) fireWeapon(p, curWeapon());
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
    if (dir) p.vx += dir * ACC * dt * (Math.sign(p.vx) !== dir ? 1.8 : 1);
    else { const f = FRIC * dt * (p.onGround ? 1 : 0.4); p.vx = Math.abs(p.vx) <= f ? 0 : p.vx - Math.sign(p.vx) * f; }
    p.vx = Math.max(-maxSpd, Math.min(maxSpd, p.vx));

    // jump
    if (p.buffer > 0) {
      if ((p.onGround || p.coyote > 0) && (!p.crouch || canStand(p))) {
        setCrouch(p, false);
        p.vy = -JUMP; p.buffer = 0; p.coyote = 0; p.onGround = false; p.ride = null;
        p.sx = 0.7; p.sy = 1.35; sfx.jump();
        burst(p.x + 13, p.y + p.h, '#9ff', 8, 120, 0.35, 2);
      } else if (!p.onGround && p.jumps > 0) {
        p.vy = -DJUMP; p.buffer = 0; p.jumps--;
        p.sx = 0.75; p.sy = 1.3; sfx.djump();
        burst(p.x + 13, p.y + p.h, '#d9a6ff', 16, 200, 0.5, 3);
      }
    }
    if (!down('Space', 'ArrowUp', 'KeyW', 'KeyZ') && p.vy < -250 && !(p.springT > 0)) p.vy = -250; // variable jump (스프링 점프는 제외)
    p.vy = Math.min(MAXFALL, p.vy + GRAV * dt);
  }

  // ride mover
  if (p.ride) { p.x += p.ride.vx; p.y += p.ride.vy; }

  // move X
  p.x += p.vx * dt;
  collideX(p);
  // move Y
  const prevBottom = p.y + p.h - (p.ride ? p.ride.vy : 0);
  p.y += p.vy * dt;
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
    p.coyote = 0.1; p.jumps = maxJumps(); p.dashLeft = maxDash();
    if (!wasGround) { p.sx = 1.3; p.sy = 0.75; burst(p.x + 13, p.y + p.h, '#7ef9ff', 6, 90, 0.3, 2); }
  }
  p.sx += (1 - p.sx) * Math.min(1, dt * 12);
  p.sy += (1 - p.sy) * Math.min(1, dt * 12);

  // fell
  if (p.y > ROWS * T + 60) { player.inv = 0; hurt(true); return; }

  // coins
  if (p.shieldCd > 0) { p.shieldCd -= dt; if (p.shieldCd <= 0 && has('shield')) { p.shield = true; sfx.check(); } }
  for (const q of L.powers) {
    if (!q.got && Math.abs(p.x + 13 - q.x) < 28 && Math.abs(p.y + p.h / 2 - q.y) < 32) {
      q.got = true; abilities.add(q.type);
      if (q.type === 'shield') p.shield = true;
      p.jumps = maxJumps(); p.dashLeft = maxDash();
      banner = { icon: ABIL[q.type].icon, title: ABIL[q.type].name + ' 획득!', sub: ABIL[q.type].desc, t: 3 };
      sfx.win(); shake = 8; burst(q.x, q.y, '#ffe27a', 50, 380, 1, 4);
      updateHud(); saveGame();
    }
  }
  if (has('magnet')) for (const c of L.coins) {
    if (c.got) continue;
    const dx = p.x + 13 - c.x, dy = p.y + p.h / 2 - c.y, d = Math.hypot(dx, dy);
    if (d < 180 && d > 1) { c.x += dx / d * 420 * dt; c.y += dy / d * 420 * dt; }
  }
  for (const c of L.coins) {
    if (!c.got && Math.abs(p.x + 13 - c.x) < 24 && Math.abs(p.y + p.h / 2 - c.y) < 28) {
      c.got = true; sfx.coin(); burst(c.x, c.y, '#ffd76b', 14, 180, 0.5, 3); updateHud();
    }
  }
  // checkpoints
  for (const c of L.checks) {
    if (!c.on && Math.abs(p.x + 13 - (c.tx * T + 20)) < 24 && p.y + p.h > c.ty * T - 20) {
      c.on = true; L.spawn = { x: c.tx, y: c.ty }; sfx.check();
      burst(c.tx * T + 20, c.ty * T, '#3fffb0', 30, 260, 0.8, 3);
    }
  }
  // spikes
  const hb = { x: p.x + 3, y: p.y + 4, w: p.w - 6, h: p.h - 4 };
  for (const s of L.spikes) if (overlap(hb, { x: s.x + 8, y: s.y + 20, w: T - 16, h: 20 })) hurt();
  // lasers
  for (const z of L.lasers) if (overlap(hb, { x: z.x, y: 0, w: z.w, h: z.bottom })) hurt();

  // enemies
  for (const e of L.enemies) {
    if (!e.alive) { e.squish -= dt; continue; }
    if (e.frozen > 0) { // 얼어있는 적: 닿으면 산산조각
      e.frozen -= dt;
      if (overlap(p, e)) { killEnemy(e, '#bfefff'); if (p.vy > 0) p.vy = -500; }
      continue;
    }
    if (e.type === 'bat') {
      e.t += dt * e.speed;
      const nx = e.ox + Math.sin(e.t * 0.6) * e.range;
      e.vx = nx - e.x; e.x = nx;
      e.y = e.oy + Math.sin(e.t * 2.2) * 26;
    } else if (e.type === 'turret') {
      e.cd -= dt;
      const dx = p.x - e.x;
      if (Math.abs(dx) < 560) e.dir = Math.sign(dx) || e.dir;
      if (e.cd <= 0 && Math.abs(dx) < 560) {
        e.cd = e.rate; sfx.shoot();
        // 총알 높이: 서 있으면 맞고, 앉으면 머리 위로 지나감
        const groundY = e.y + e.h;
        L.bullets.push({ x: e.x + (e.dir > 0 ? e.w : -10), y: groundY - 34, w: 12, h: 8, vx: e.dir * 270, life: 4 });
      }
    } else if (e.type === 'frog') {
      enemyGround(e, dt, false);
      if (e.onG) {
        e.vx = 0; e.cd -= dt;
        if (e.cd <= 0 && Math.abs(p.x - e.x) < 520) { e.cd = 1.3; e.vy = -760; e.vx = Math.sign(p.x - e.x) * 180; }
      }
    } else if (e.type === 'charger') {
      const dx = p.x - e.x;
      if (!(e.charge > 0) && Math.abs(dx) < 340 && Math.abs(p.y - e.y) < 50 && Math.sign(dx) === Math.sign(e.vx)) {
        e.charge = 1.3; e.vx = Math.sign(dx) * 400; beep(200, 0.2, 'sawtooth', 0.05, 200);
      }
      if (e.charge > 0) { e.charge -= dt; if (e.charge <= 0) e.vx = Math.sign(e.vx) * 50; }
      enemyGround(e, dt, true);
    } else if (e.type === 'ghost') {
      e.shy = Math.sign(e.x - p.x) === p.face; // 쳐다보면 멈춤
      if (!e.shy) {
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.hypot(dx, dy) || 1;
        e.x += dx / d * 85 * dt; e.y += dy / d * 85 * dt; e.vx = dx;
      }
    } else if (e.type === 'thwomp') {
      if (e.st === 'wait') {
        if (Math.abs(p.x + 13 - (e.x + 20)) < 60 && p.y > e.y) { e.st = 'fall'; e.vy = 0; }
      } else if (e.st === 'fall') {
        e.vy = Math.min(1200, e.vy + 3200 * dt); e.y += e.vy * dt;
        const by = Math.floor((e.y + e.h) / T);
        if ([Math.floor(e.x / T), Math.floor((e.x + 39) / T)].some(tx => isSolid(tileAt(tx, by))) || e.y > ROWS * T) {
          e.y = Math.min(e.y, by * T - e.h); e.st = 'land'; e.t = 0.8; shake = 12; sfx.pound();
          burst(e.x + 20, e.y + 40, '#bbb', 16, 200, 0.5, 4);
        }
      } else if (e.st === 'land') { e.t -= dt; if (e.t <= 0) e.st = 'rise'; }
      else { e.y -= 150 * dt; if (e.y <= e.oy) { e.y = e.oy; e.st = 'wait'; } }
    } else {
      enemyGround(e, dt, true);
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
  updateShots(dt, p);
  // 회전 불꽃 막대
  for (const f of L.firebars) {
    f.a += f.speed * dt;
    for (let i = 1; i <= f.len; i++) {
      const bx = f.cx + Math.cos(f.a) * i * 15, by = f.cy + Math.sin(f.a) * i * 15;
      if (overlap(hb, { x: bx - 7, y: by - 7, w: 14, h: 14 })) hurt();
    }
  }
  // 상승 바람
  for (const w of L.winds) if (overlap(p, w)) { p.vy = Math.max(-560, p.vy - 3600 * dt); if (p.pound) p.pound = 0; }
  // 포탈
  p.warpCd = (p.warpCd || 0) - dt;
  if (p.warpCd <= 0) for (const q of L.portals) {
    const pcx = p.x + p.w / 2, pcy = p.y + p.h / 2;
    let to = null;
    if (Math.hypot(pcx - q.ax, pcy - q.ay) < 26) to = [q.bx, q.by];
    else if (Math.hypot(pcx - q.bx, pcy - q.by) < 26) to = [q.ax, q.ay];
    if (to) {
      burst(pcx, pcy, '#ffb347', 24, 260, 0.6, 3);
      p.x = to[0] - p.w / 2; p.y = to[1] - p.h / 2; p.vx = 0; p.vy = 0; p.warpCd = 0.9;
      sfx.warp(); burst(to[0], to[1], '#5fc8ff', 24, 260, 0.6, 3); break;
    }
  }
  // bullets
  for (const b of L.bullets) {
    b.x += b.vx * dt; b.life -= dt;
    if (isSolid(tileAt(Math.floor((b.x + b.w / 2) / T), Math.floor((b.y + 4) / T)))) b.life = 0;
    if (b.life > 0 && overlap(hb, b)) { b.life = 0; hurt(); }
  }
  L.bullets = L.bullets.filter(b => b.life > 0);

  // goal
  if (L.goal && Math.abs(p.x + 13 - L.goal.x) < 26 && p.y + p.h > L.goal.y - 30 && p.y < L.goal.y + T) {
    finishLevel();
  }

  // trail & particles
  p.trail.forEach(t => (t.life -= dt)); p.trail = p.trail.filter(t => t.life > 0);
  for (const q of particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; q.vx *= 0.98; }
  particles = particles.filter(q => q.life > 0);
  for (const r of rings) { r.life -= dt; r.r += 520 * dt; }
  rings = rings.filter(r => r.life > 0);
  for (const s of L.springs) s.anim = Math.max(0, s.anim - dt);
  if (Math.random() < 0.5) particles.push({ x: p.x + 13 + (Math.random() - 0.5) * 16, y: p.y + p.h / 2, vx: 0, vy: -30, life: 0.5, max: 0.5, color: '#7ef9ff', size: 2 });

  // camera
  const tx = Math.max(0, Math.min(L.w * T - W, p.x + 13 - W / 2 + p.face * 60));
  const ty = Math.max(0, Math.min(ROWS * T - H, p.y - H / 2 + 40));
  cam.x += (tx - cam.x) * Math.min(1, dt * 6);
  cam.y += (ty - cam.y) * Math.min(1, dt * 4);
  shake *= 0.88;

  $('hud-time').textContent = time.toFixed(1) + 's';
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
  if (type === 'bolt') { shots.push({ ...base, vx: f * 980, r: 12, life: 0.55, pierce: true }); fireCd = 0.35; sfx.zap(); }
  else if (type === 'fire') { shots.push({ ...base, vx: f * 430, vy: -160, life: 2.4 }); fireCd = 0.3; beep(300, 0.1, 'sawtooth', 0.05, -100); }
  else if (type === 'boomerang') {
    if (shots.some(s => s.type === 'boomerang')) return;
    shots.push({ ...base, vx: f * 780, dir: f, r: 14, life: 3, pierce: true }); fireCd = 0.2; beep(500, 0.15, 'triangle', 0.05, 200);
  } else if (type === 'ice') { shots.push({ ...base, vx: f * 680, life: 0.9 }); fireCd = 0.45; sfx.frz(); }
  else if (type === 'star') {
    for (const vy of [-260, 0, 260]) shots.push({ ...base, vx: f * 320, vy, life: 2.2 });
    fireCd = 0.9; beep(1200, 0.15, 'triangle', 0.05, 400);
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
      let best = null, bd = 650;
      for (const e of L.enemies) if (e.alive && !e.immune) { const d = Math.hypot(e.x + e.w / 2 - s.x, e.y + e.h / 2 - s.y); if (d < bd) { bd = d; best = e; } }
      if (best && s.age > 0.12) {
        const dx = best.x + best.w / 2 - s.x, dy = best.y + best.h / 2 - s.y, d = Math.hypot(dx, dy) || 1;
        s.vx += (dx / d * 560 - s.vx) * Math.min(1, dt * 6); s.vy += (dy / d * 560 - s.vy) * Math.min(1, dt * 6);
      } else s.vy *= 0.95;
      s.x += s.vx * dt; s.y += s.vy * dt;
    } else {
      s.x += s.vx * dt;
      if (isSolid(tileAt(Math.floor(s.x / T), Math.floor(s.y / T)))) { s.life = 0; burst(s.x, s.y, s.type === 'ice' ? '#bfefff' : '#ffe14d', 8, 150, 0.3, 3); }
    }
    const box = { x: s.x - s.r, y: s.y - s.r, w: s.r * 2, h: s.r * 2 };
    for (const b of L.bullets) if (overlap(box, b)) b.life = 0; // 적 총알도 막음
    for (const e of L.enemies) {
      if (s.life <= 0) break;
      if (!e.alive || e.immune || s.hit.has(e) || !overlap(box, e)) continue;
      if (s.type === 'ice') { e.frozen = 4; s.life = 0; sfx.frz(); burst(s.x, s.y, '#bfefff', 14, 200, 0.5, 3); continue; }
      const col = { bolt: '#ffe14d', fire: '#ff8a3f', boomerang: '#7ef9ff', star: '#fff6a0' }[s.type];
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
    if (s.type === 'bolt') {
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
  state = 'clear'; sfx.win();
  const got = L.coins.filter(c => c.got).length;
  totalTime += time; totalCoins += got;
  if (levelIdx < LEVELS.length - 1) { levelIdx++; saveGame(); levelIdx--; } else localStorage.removeItem(SAVE_KEY);
  burst(L.goal.x, L.goal.y, '#7ef9ff', 60, 400, 1.2, 4);
  const perfect = got === L.coins.length ? '<br>🌟 모든 별빛 수집! 🌟' : '';
  if (levelIdx < LEVELS.length - 1) {
    showMessage('STAGE CLEAR', `✦ ${got} / ${L.coins.length} &nbsp;·&nbsp; ⏱ ${time.toFixed(1)}s${perfect}`, '다음 스테이지 →', () => {
      loadLevel(levelIdx + 1); state = 'play';
    });
  } else {
    const best = +(localStorage.getItem('lumen_best') || Infinity);
    const isBest = totalTime < best;
    if (isBest) localStorage.setItem('lumen_best', totalTime);
    showMessage('🏆 ALL CLEAR!', `총 별빛 ✦ ${totalCoins} &nbsp;·&nbsp; 총 시간 ⏱ ${totalTime.toFixed(1)}s<br>${isBest ? '🎉 신기록!' : `최고 기록: ${best.toFixed(1)}s`}`, '처음부터 다시', () => {
      lives = 3; totalTime = 0; totalCoins = 0; loadLevel(0); state = 'play';
    });
  }
}

// ---------- Render ----------
function render() {
  const hue = L ? LEVELS[levelIdx].hue : 270;
  // sky
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, `hsl(${hue}, 60%, 8%)`);
  g.addColorStop(0.6, `hsl(${hue + 20}, 55%, 14%)`);
  g.addColorStop(1, `hsl(${hue + 40}, 60%, 22%)`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

  // stars
  for (const s of stars) {
    const x = ((s.x - cam.x * 0.1) % (W * 2) + W * 2) % (W * 2) - W / 2;
    ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(gameTime * 1.5 + s.p));
    ctx.fillStyle = '#fff'; ctx.fillRect(x, s.y, s.s, s.s);
  }
  ctx.globalAlpha = 1;

  // moon
  ctx.save();
  ctx.shadowColor = `hsl(${hue + 60}, 100%, 80%)`; ctx.shadowBlur = 60;
  ctx.fillStyle = `hsl(${hue + 60}, 100%, 88%)`;
  ctx.beginPath(); ctx.arc(W * 0.78 - cam.x * 0.03, 110, 46, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // parallax mountains
  drawHills(0.2, 330, 70, `hsla(${hue + 10}, 50%, 18%, 1)`, 0.004);
  drawHills(0.45, 400, 50, `hsla(${hue + 25}, 45%, 12%, 1)`, 0.008);

  if (!L) return;
  ctx.save();
  const sx = (Math.random() - 0.5) * shake, sy = (Math.random() - 0.5) * shake;
  ctx.translate(Math.round(-cam.x + sx), Math.round(-cam.y + sy));

  // signs
  ctx.font = '700 15px Outfit'; ctx.textAlign = 'center';
  for (const s of L.signs) {
    const w = ctx.measureText(s.text).width + 22;
    ctx.fillStyle = 'rgba(10,6,30,.7)'; roundRect(s.x - w / 2, s.y - 14, w, 28, 8); ctx.fill();
    ctx.strokeStyle = '#7ef9ff88'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#bffcff'; ctx.fillText(s.text, s.x, s.y + 5);
  }

  drawTiles(hue);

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

  // movers
  for (const m of L.movers) {
    ctx.save(); ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 18;
    const mg = ctx.createLinearGradient(m.x, 0, m.x + m.w, 0);
    mg.addColorStop(0, '#7ef9ff'); mg.addColorStop(1, '#b18cff');
    ctx.fillStyle = mg; roundRect(m.x, m.y, m.w, m.h, 7); ctx.fill();
    ctx.restore();
  }

  // coins
  for (const c of L.coins) {
    if (c.got) continue;
    const bob = Math.sin(gameTime * 3 + c.x * 0.05) * 4;
    const w = Math.abs(Math.cos(gameTime * 2.5 + c.x)) * 10 + 2;
    ctx.save(); ctx.shadowColor = '#ffd76b'; ctx.shadowBlur = 16; ctx.fillStyle = '#ffe27a';
    ctx.beginPath();
    ctx.moveTo(c.x, c.y - 12 + bob); ctx.lineTo(c.x + w, c.y + bob); ctx.lineTo(c.x, c.y + 12 + bob); ctx.lineTo(c.x - w, c.y + bob);
    ctx.fill(); ctx.restore();
  }

  drawGimmicks();
  // enemies
  for (const e of L.enemies) {
    if (!e.alive && e.squish <= 0) continue;
    drawEnemy(e);
  }

  // bullets
  for (const b of L.bullets) {
    ctx.save(); ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffd34d';
    roundRect(b.x, b.y, b.w, b.h, 4); ctx.fill();
    ctx.globalAlpha = 0.4; ctx.fillRect(b.x - Math.sign(b.vx) * 14, b.y + 2, 14, 4);
    ctx.restore();
  }

  drawShots();
  // goal portal
  if (L.goal) {
    const { x, y } = L.goal;
    ctx.save();
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `hsla(${(gameTime * 120 + i * 60) % 360}, 100%, 70%, ${0.9 - i * 0.25})`;
      ctx.lineWidth = 4; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 22 + i * 6 + Math.sin(gameTime * 4 + i) * 2, 38 + i * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(200,240,255,.25)';
    ctx.beginPath(); ctx.ellipse(x, y + 2, 20, 36, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // shockwave rings
  for (const r of rings) {
    ctx.save(); ctx.globalAlpha = r.life / 0.4;
    ctx.strokeStyle = '#7ef9ff'; ctx.lineWidth = 5; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 20;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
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
    if (q.got) continue;
    const bob = Math.sin(gameTime * 3 + q.x) * 5;
    ctx.save();
    const glow = ctx.createRadialGradient(q.x, q.y + bob, 2, q.x, q.y + bob, 34);
    glow.addColorStop(0, '#ffffffcc'); glow.addColorStop(0.4, `hsla(${(gameTime * 90) % 360},100%,70%,.6)`); glow.addColorStop(1, '#0000');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(q.x, q.y + bob, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `hsl(${(gameTime * 90) % 360},100%,75%)`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(q.x, q.y + bob, 18, gameTime * 3, gameTime * 3 + Math.PI * 1.5); ctx.stroke();
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(ABIL[q.type].icon, q.x, q.y + bob + 1);
    ctx.textBaseline = 'alphabetic';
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

  // 능력 획득 배너
  if (banner && banner.t > 0) {
    banner.t -= 1 / 60;
    const a = Math.min(1, banner.t * 2, (3 - banner.t) * 4);
    ctx.save(); ctx.globalAlpha = Math.max(0, a);
    ctx.fillStyle = 'rgba(10,6,30,.8)'; roundRect(W / 2 - 230, 70, 460, 110, 18); ctx.fill();
    ctx.strokeStyle = '#ffe27a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = '40px sans-serif'; ctx.fillText(banner.icon, W / 2, 118);
    ctx.fillStyle = '#ffe27a'; ctx.font = '800 26px Outfit'; ctx.fillText(banner.title, W / 2, 150);
    ctx.fillStyle = '#e6d9ff'; ctx.font = '400 16px Outfit'; ctx.fillText(banner.sub, W / 2, 172);
    ctx.restore();
  }

  // pause overlay
  if (state === 'pause') {
    ctx.fillStyle = 'rgba(5,3,15,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#7ef9ff'; ctx.font = '800 56px Outfit'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', W / 2, H / 2); ctx.font = '400 18px Outfit';
    ctx.fillText('P 키로 계속', W / 2, H / 2 + 36);
  }
}

function drawEnemy(e) {
  ctx.save();
  ctx.globalAlpha = e.alive ? 1 : Math.max(0, e.squish / 0.4);
  const face = e.type === 'turret' ? e.dir : (e.vx > 0 ? 1 : -1);
  if (e.type === 'frog') {
    const air = !e.onG, sq = air ? 1.2 : 1 + Math.sin(gameTime * 8 + e.x) * 0.05;
    const h = e.h * sq, cx = e.x + e.w / 2;
    ctx.shadowColor = '#3fffb0'; ctx.shadowBlur = 12; ctx.fillStyle = '#2bbf6a';
    ctx.beginPath(); ctx.ellipse(cx, e.y + e.h - h / 2, e.w / 2 + 2, h / 2, 0, 0, 7); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - 7, e.y + e.h - h, 6, 0, 7); ctx.arc(cx + 7, e.y + e.h - h, 6, 0, 7); ctx.fill();
    ctx.fillStyle = '#10082a'; ctx.beginPath(); ctx.arc(cx - 7 + face * 2, e.y + e.h - h, 3, 0, 7); ctx.arc(cx + 7 + face * 2, e.y + e.h - h, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#10082a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, e.y + e.h - h / 2, 7, 0.2, Math.PI - 0.2); ctx.stroke();
  } else if (e.type === 'charger') {
    const ch = e.charge > 0;
    ctx.shadowColor = ch ? '#ff3344' : '#c08060'; ctx.shadowBlur = ch ? 20 : 8;
    ctx.fillStyle = '#7a4a2a'; roundRect(e.x, e.y + 4, e.w, e.h - 4, 9); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#5a3218';
    for (let i = 0; i < 4; i++) { const px = e.x + 6 + i * 7; ctx.beginPath(); ctx.moveTo(px, e.y + 6); ctx.lineTo(px + 3, e.y - 3); ctx.lineTo(px + 6, e.y + 6); ctx.fill(); }
    const hx = face > 0 ? e.x + e.w - 4 : e.x + 4;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(hx, e.y + 18); ctx.lineTo(hx + face * 10, e.y + 10); ctx.lineTo(hx, e.y + 22); ctx.fill();
    ctx.fillStyle = ch ? '#ff2a2a' : '#ffd34d'; ctx.fillRect(hx - face * 8 - 2, e.y + 10, 4, 4);
    if (ch && Math.random() < 0.5) burst(e.x + e.w / 2 - face * 16, e.y + e.h, '#aa8866', 1, 60, 0.3, 3);
  } else if (e.type === 'ghost') {
    ctx.globalAlpha *= e.shy ? 0.35 : 0.9;
    const cx = e.x + e.w / 2, top = e.y;
    ctx.shadowColor = '#e6d9ff'; ctx.shadowBlur = 18; ctx.fillStyle = '#f2ecff';
    ctx.beginPath(); ctx.arc(cx, top + 13, 15, Math.PI, 0); ctx.lineTo(cx + 15, top + e.h);
    for (let i = 0; i < 3; i++) ctx.lineTo(cx + 15 - (i + 0.5) * 10, top + e.h - 6 + Math.sin(gameTime * 8 + i) * 2), ctx.lineTo(cx + 15 - (i + 1) * 10, top + e.h);
    ctx.closePath(); ctx.fill(); ctx.shadowBlur = 0;
    if (e.shy) { ctx.fillStyle = '#c9b8f0'; ctx.fillRect(cx - 12, top + 9, 24, 6); }
    else { ctx.fillStyle = '#10082a'; ctx.beginPath(); ctx.arc(cx - 6 + face * 2, top + 12, 3, 0, 7); ctx.arc(cx + 6 + face * 2, top + 12, 3, 0, 7); ctx.fill();
      ctx.fillStyle = '#ff4fa0'; ctx.beginPath(); ctx.ellipse(cx + face * 2, top + 21, 4, 3, 0, 0, 7); ctx.fill(); }
  } else if (e.type === 'thwomp') {
    const angry = e.st !== 'wait';
    ctx.shadowColor = angry ? '#ff3344' : '#8888aa'; ctx.shadowBlur = angry ? 20 : 8;
    ctx.fillStyle = '#5a5a78'; roundRect(e.x, e.y, 40, 40, 6); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#3a3a52';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(e.x + i * 10, e.y + 40); ctx.lineTo(e.x + i * 10 + 5, e.y + 47); ctx.lineTo(e.x + i * 10 + 10, e.y + 40); ctx.fill(); }
    ctx.fillStyle = angry ? '#ff3344' : '#fff'; ctx.fillRect(e.x + 8, e.y + 13, 8, 7); ctx.fillRect(e.x + 24, e.y + 13, 8, 7);
    ctx.strokeStyle = '#10082a'; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(e.x + 6, e.y + (angry ? 8 : 11)); ctx.lineTo(e.x + 18, e.y + 12); ctx.moveTo(e.x + 34, e.y + (angry ? 8 : 11)); ctx.lineTo(e.x + 22, e.y + 12);
    ctx.moveTo(e.x + 10, e.y + 30); ctx.lineTo(e.x + 30, e.y + 30); ctx.stroke();
  } else if (e.type === 'bat') {
    const cx = e.x + e.w / 2, cy = e.y + e.h / 2, flap = Math.sin(gameTime * 18) * 10;
    ctx.shadowColor = '#ff7ad9'; ctx.shadowBlur = 14; ctx.fillStyle = '#4a1a5e';
    [-1, 1].forEach(s => {
      ctx.beginPath(); ctx.moveTo(cx + s * 6, cy);
      ctx.lineTo(cx + s * 24, cy - 8 - flap); ctx.lineTo(cx + s * 20, cy + 2); ctx.lineTo(cx + s * 26, cy + 6 - flap * 0.5); ctx.closePath(); ctx.fill();
    });
    ctx.fillStyle = '#7b2a9e'; ctx.beginPath(); ctx.arc(cx, cy, 11, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0; ctx.fillStyle = '#ffe14d';
    ctx.fillRect(cx - 6, cy - 4, 4, 4); ctx.fillRect(cx + 2, cy - 4, 4, 4);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(cx - 4, cy + 4); ctx.lineTo(cx - 2, cy + 8); ctx.lineTo(cx, cy + 4); ctx.fill();
  } else if (e.type === 'turret') {
    ctx.shadowColor = '#ffb347'; ctx.shadowBlur = 14;
    ctx.fillStyle = '#3a3550'; roundRect(e.x, e.y + 8, e.w, e.h - 8, 6); ctx.fill();
    ctx.fillStyle = '#5a5378'; ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + 10, 13, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#ffb347';
    const bx = face > 0 ? e.x + e.w - 4 : e.x - 10;
    ctx.fillRect(bx, e.y + e.h - 37 + 30 - 30 + 2, 14, 7);
    const charge = 1 - Math.max(0, e.cd) / e.rate;
    ctx.shadowBlur = 0; ctx.fillStyle = `rgba(255,${80 + 120 * (1 - charge)},60,1)`;
    ctx.beginPath(); ctx.arc(e.x + e.w / 2, e.y + 6, 4 + charge * 2, 0, Math.PI * 2); ctx.fill();
  } else {
    const squ = e.alive ? 1 + Math.sin(gameTime * 10 + e.x) * 0.06 : Math.max(0.1, e.squish / 0.4) * 0.4;
    const hgt = e.h * squ;
    const spiky = e.type === 'spiky';
    const col = spiky ? '#c4203a' : '#7b3fe4';
    ctx.shadowColor = spiky ? '#ff4f6e' : '#c08cff'; ctx.shadowBlur = 14;
    if (spiky && e.alive) { // 등 가시
      ctx.fillStyle = '#ffd34d';
      for (let i = 0; i < 5; i++) {
        const px = e.x + 3 + i * 6;
        ctx.beginPath(); ctx.moveTo(px, e.y + e.h - hgt + 6); ctx.lineTo(px + 3, e.y + e.h - hgt - 9); ctx.lineTo(px + 6, e.y + e.h - hgt + 6); ctx.fill();
      }
    }
    ctx.fillStyle = col;
    roundRect(e.x, e.y + e.h - hgt, e.w, hgt, 12); ctx.fill();
    ctx.shadowBlur = 0;
    if (e.alive) {
      const ex = face * 4;
      ctx.fillStyle = '#fff';
      ctx.fillRect(e.x + 8 + ex, e.y + 8, 5, 7); ctx.fillRect(e.x + 18 + ex, e.y + 8, 5, 7);
      ctx.fillStyle = spiky ? '#ffd34d' : '#ff4fa0';
      ctx.fillRect(e.x + 6 + ex, e.y + 5, 8, 2); ctx.fillRect(e.x + 17 + ex, e.y + 5, 8, 2);
    }
  }
  if (e.frozen > 0 && e.alive) { // 얼음 덮개
    ctx.globalAlpha = 0.65; ctx.fillStyle = '#bfefff'; ctx.shadowColor = '#7ef9ff'; ctx.shadowBlur = 14;
    roundRect(e.x - 3, e.y - 3, e.w + 6, e.h + 6, 6); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
}

function drawHills(par, base, amp, color, freq) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(0, H);
  const off = cam.x * par;
  for (let x = 0; x <= W; x += 8) {
    const wx = x + off;
    ctx.lineTo(x, base - (cam.y - (ROWS * T - H)) * par * 0.5 - Math.sin(wx * freq) * amp - Math.sin(wx * freq * 2.7) * amp * 0.4);
  }
  ctx.lineTo(W, H); ctx.fill();
}

function drawTiles(hue) {
  const x0 = Math.max(0, Math.floor(cam.x / T) - 1), x1 = Math.min(L.w - 1, Math.ceil((cam.x + W) / T) + 1);
  for (let y = 0; y < ROWS; y++) for (let x = x0; x <= x1; x++) {
    const t = L.grid[y][x]; if (!t) continue;
    const px = x * T, py = y * T;
    if (t === 1) {
      ctx.fillStyle = `hsl(${hue + 10}, 35%, ${y >= GROUND + 1 ? 9 : 13}%)`;
      ctx.fillRect(px, py, T, T);
      ctx.fillStyle = `hsla(${hue + 30}, 60%, 40%, .15)`;
      ctx.fillRect(px + 4, py + 4, T - 8, T - 8);
      if (!tileAt(x, y - 1)) {
        ctx.save(); ctx.shadowColor = `hsl(${hue - 90}, 100%, 70%)`; ctx.shadowBlur = 12;
        ctx.fillStyle = `hsl(${hue - 90}, 100%, 72%)`; ctx.fillRect(px, py, T, 4); ctx.restore();
      }
    } else if (t === 3) { // 부서지는 블록
      ctx.fillStyle = '#5a2e14'; ctx.fillRect(px + 1, py + 1, T - 2, T - 2);
      ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 2; ctx.strokeRect(px + 3, py + 3, T - 6, T - 6);
      ctx.beginPath(); ctx.moveTo(px + 8, py + 6); ctx.lineTo(px + 18, py + 18); ctx.lineTo(px + 14, py + 28); ctx.moveTo(px + 18, py + 18); ctx.lineTo(px + 32, py + 22); ctx.stroke();
    } else if (t === 5 || t === 6) { // 깜빡이 블록
      const on = isSolid(t), col = t === 5 ? '#ff7ad9' : '#5fc8ff';
      const warn = on && (time % 2.5) > 2.0 && Math.floor(gameTime * 12) % 2;
      ctx.save();
      if (on && !warn) { ctx.fillStyle = col + 'aa'; ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillRect(px + 2, py + 2, T - 4, T - 4); }
      ctx.setLineDash([5, 4]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.strokeRect(px + 3, py + 3, T - 6, T - 6);
      ctx.restore();
    } else if (t === 4) { // 무너지는 발판
      const c = L.crumbles[x + ',' + y];
      const jit = c && !c.gone ? (Math.random() - 0.5) * 4 : 0;
      ctx.save(); ctx.shadowColor = '#ff7ad9'; ctx.shadowBlur = 10;
      ctx.fillStyle = c ? '#ff9fe0' : '#ff7ad9';
      ctx.fillRect(px + 2 + jit, py, 16, 8); ctx.fillRect(px + 22 + jit, py, 16, 8);
      ctx.restore();
      ctx.fillStyle = 'rgba(255,122,217,.18)'; ctx.fillRect(px + 2 + jit, py + 8, T - 4, 6);
    } else {
      ctx.save(); ctx.shadowColor = `hsl(${hue + 50}, 100%, 70%)`; ctx.shadowBlur = 10;
      ctx.fillStyle = `hsl(${hue + 50}, 90%, 70%)`; ctx.fillRect(px + 1, py, T - 2, 5);
      ctx.restore();
      ctx.fillStyle = `hsla(${hue + 50}, 90%, 70%, .15)`; ctx.fillRect(px + 1, py + 5, T - 2, 8);
    }
  }
}

function drawPlayer() {
  const p = player;
  for (const t of p.trail) {
    ctx.globalAlpha = Math.max(0, t.life * 2); ctx.fillStyle = p.pound ? '#7ef9ff' : '#b18cff';
    roundRect(t.x, t.y, p.w, p.h, 10); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (p.inv > 0 && Math.floor(p.inv * 15) % 2) return;
  const cx = p.x + p.w / 2, by = p.y + p.h;
  const w = p.w * p.sx * (p.crouch ? 1.15 : 1), h = p.h * p.sy;
  ctx.save();
  ctx.shadowColor = p.pound ? '#ffffff' : '#7ef9ff'; ctx.shadowBlur = 24;
  const pg = ctx.createLinearGradient(0, by - h, 0, by);
  pg.addColorStop(0, '#bffcff'); pg.addColorStop(1, '#5fc8ff');
  ctx.fillStyle = pg;
  roundRect(cx - w / 2, by - h, w, h, Math.min(11, h / 2)); ctx.fill();
  ctx.shadowBlur = 0;
  // eyes
  const ey = by - h * (p.crouch ? 0.7 : 0.68), ex = cx + p.face * 4;
  const blink = p.pound ? 2 : Math.sin(gameTime * 2.3) > 0.97 ? 1 : Math.min(6, h * 0.2);
  ctx.fillStyle = '#10082a';
  ctx.fillRect(ex - 6, ey, 4, blink); ctx.fillRect(ex + 3, ey, 4, blink);
  // scarf
  ctx.fillStyle = '#ff7ad9';
  ctx.fillRect(cx - w / 2, by - h * 0.38, w, 4);
  const flap = Math.sin(gameTime * 14) * 3;
  ctx.beginPath();
  ctx.moveTo(cx - p.face * w / 2, by - h * 0.38);
  ctx.lineTo(cx - p.face * (w / 2 + 12), by - h * 0.38 + 2 + flap);
  ctx.lineTo(cx - p.face * (w / 2 + 10), by - h * 0.38 + 7 + flap);
  ctx.lineTo(cx - p.face * w / 2, by - h * 0.38 + 4);
  ctx.fill();
  ctx.restore();
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

// ---------- Loop ----------
let last = performance.now();
function loop(now) {
  const dt = Math.min(1 / 40, (now - last) / 1000); last = now;
  gameTime += dt;
  if (state === 'play' && hit('KeyP', 'Escape')) state = 'pause';
  else if (state === 'pause' && hit('KeyP', 'Escape')) state = 'play';
  if (state === 'play') update(dt);
  else if (L && state !== 'pause') {
    for (const q of particles) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 500 * dt; }
    particles = particles.filter(q => q.life > 0);
  }
  render();
  for (const k in pressed) delete pressed[k];
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
