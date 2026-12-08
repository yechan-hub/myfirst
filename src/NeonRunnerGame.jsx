import React, { useState, useRef, useEffect } from 'react';

// === Synthesized Web Audio Manager for Neon Runner ===
class SoundSynthesizer {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (e) {
      console.warn("AudioContext failed:", e);
    }
  }
  playJump() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(700, t + 0.15);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }
  playCoin() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(987.77, t);
    osc.frequency.setValueAtTime(1318.51, t + 0.08);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }
  playFever() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(880, t + 0.3);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.3);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.3);
  }
  playHit() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.2);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }
  playGacha() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, t);
    osc.frequency.setValueAtTime(659.25, t + 0.1);
    osc.frequency.setValueAtTime(783.99, t + 0.2);
    osc.frequency.setValueAtTime(1046.50, t + 0.3);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  }
}

const sfx = new SoundSynthesizer();

// === 특수 아이템 상점 목록 (SHOP_ITEMS) ===
const SHOP_ITEMS = [
  {
    id: 'heaven_fever_wings',
    name: '☁️ [특수] 하늘 천상 피버 날개',
    desc: '구매 1개 당 1회 사용권! 주행 중 [F키] 또는 [HUD 피버 버튼] 누르면 하늘로 올라가 10초 동안 천상 피버타임 (10배 골드 & 무한 무적 & 황금 보석 소나기)!',
    price: 3000,
    icon: '☁️'
  },
  {
    id: 'full_heal_potion',
    name: '❤️ [특수] 완부 생명 포션',
    desc: '주행 중 장애물 피격 시 1회 즉시 생명 완전 부활',
    price: 1000,
    icon: '❤️'
  },
  {
    id: 'mega_magnet_stone',
    name: '🧲 [특수] 전장 황금 자성석',
    desc: '주행 중 전장의 모든 코인과 보석을 플레이어에게 영구 자동 끌어당김',
    price: 1500,
    icon: '🧲'
  },
  {
    id: 'god_invincible_shield',
    name: '🛡️ [특수] 신성 무적 장막',
    desc: '주행 시작 시 30초 동안 완벽한 피격 무적 방어막 가동',
    price: 2000,
    icon: '🛡️'
  }
];

// === 캐릭터 등급 및 풀 명세 (Normal 8, Rare 7, Epic 8, Legendary 8, God 8 = 총 50종) ===
const CHARACTERS_DB = {
  // --- Normal 등급 (8종) ---
  starter: { id: 'starter', name: '🏃‍♂️ 훈련용 러너', grade: 'Normal', gradeColor: '#94a3b8', color: '#c084fc', desc: '기본형 러너입니다.', maxJumps: 2, coinMult: 1.0, feverMult: 1.0, hasShield: false, isGod: false },
  rookie: { id: 'rookie', name: '🔰 루키 스플린터', grade: 'Normal', gradeColor: '#94a3b8', color: '#38bdf8', desc: '점프력 +10% 상승.', maxJumps: 2, coinMult: 1.1, feverMult: 1.0, hasShield: false, isGod: false },
  scout: { id: 'scout', name: '👁️ 수색대 러너', grade: 'Normal', gradeColor: '#94a3b8', color: '#34d399', desc: '코인 감지 범위 증가.', maxJumps: 2, coinMult: 1.2, feverMult: 1.0, hasShield: false, isGod: false },
  cadet: { id: 'cadet', name: '🎖️ 나노 사관생도', grade: 'Normal', gradeColor: '#94a3b8', color: '#facc15', desc: '골드 획득량 1.2배.', maxJumps: 2, coinMult: 1.2, feverMult: 1.1, hasShield: false, isGod: false },
  tinker: { id: 'tinker', name: '🔧 테크 정비공', grade: 'Normal', gradeColor: '#94a3b8', color: '#fb923c', desc: '피버 게이지 1.2배.', maxJumps: 2, coinMult: 1.1, feverMult: 1.2, hasShield: false, isGod: false },
  tracker: { id: 'tracker', name: '🐕 사이버 트래커', grade: 'Normal', gradeColor: '#94a3b8', color: '#a855f7', desc: '기본 속도 5% 안정화.', maxJumps: 2, coinMult: 1.1, feverMult: 1.1, hasShield: false, isGod: false },
  neon_boy: { id: 'neon_boy', name: '👦 네온 스트리트', grade: 'Normal', gradeColor: '#94a3b8', color: '#ec4899', desc: '공중 체류시간 증가.', maxJumps: 2, coinMult: 1.2, feverMult: 1.0, hasShield: false, isGod: false },
  pixel_cat: { id: 'pixel_cat', name: '🐱 픽셀 냥이', grade: 'Normal', gradeColor: '#94a3b8', color: '#f472b6', desc: '사뿐한 점프 착지.', maxJumps: 2, coinMult: 1.3, feverMult: 1.0, hasShield: false, isGod: false },

  // --- Rare 등급 (7종) ---
  speedy: { id: 'speedy', name: '⚡ 퀀텀 스피더', grade: 'Rare', gradeColor: '#38bdf8', color: '#38bdf8', desc: '이속 +15% & 골드 1.5배!', maxJumps: 2, coinMult: 1.5, feverMult: 1.2, hasShield: false, isGod: false },
  greedy: { id: 'greedy', name: '💰 골드 드론', grade: 'Rare', gradeColor: '#38bdf8', color: '#facc15', desc: '획득 코인 가치 2배 (x2).', maxJumps: 2, coinMult: 2.0, feverMult: 1.1, hasShield: false, isGod: false },
  booster: { id: 'booster', name: '🚀 하이퍼 부스터', grade: 'Rare', gradeColor: '#38bdf8', color: '#ef4444', desc: '시작 3초 무적 돌진!', maxJumps: 2, coinMult: 1.5, feverMult: 1.4, hasShield: false, isGod: false },
  blade: { id: 'blade', name: '⚔️ 네온 블레이드', grade: 'Rare', gradeColor: '#38bdf8', color: '#c084fc', desc: '장애물 1회 파괴 실드.', maxJumps: 2, coinMult: 1.6, feverMult: 1.2, hasShield: true, isGod: false },
  bouncing: { id: 'bouncing', name: '🏀 튕기는 고무공', grade: 'Rare', gradeColor: '#38bdf8', color: '#f59e0b', desc: '점프 높이 +30%.', maxJumps: 2, coinMult: 1.5, feverMult: 1.2, hasShield: false, isGod: false },
  magnet: { id: 'magnet', name: '🧲 자석 드론', grade: 'Rare', gradeColor: '#38bdf8', color: '#06b6d4', desc: '주변 코인 자동 끌어당김.', maxJumps: 2, coinMult: 1.7, feverMult: 1.3, hasShield: false, isGod: false },
  shadow_walker: { id: 'shadow_walker', name: '👣 그림자 걸음', grade: 'Rare', gradeColor: '#38bdf8', color: '#818cf8', desc: '슬라이딩 시 무적.', maxJumps: 2, coinMult: 1.6, feverMult: 1.3, hasShield: false, isGod: false },

  // --- Epic 등급 (8종) ---
  shadow: { id: 'shadow', name: '🔮 섀도우 체이서', grade: 'Epic', gradeColor: '#a855f7', color: '#a855f7', desc: '3단 점프 (Triple Jump) 시전!', maxJumps: 3, coinMult: 1.8, feverMult: 1.4, hasShield: false, isGod: false },
  guardian: { id: 'guardian', name: '🛡️ 사이버 가디언', grade: 'Epic', gradeColor: '#a855f7', color: '#34d399', desc: '시작 시 실드 방어막 지급.', maxJumps: 2, coinMult: 1.8, feverMult: 1.3, hasShield: true, isGod: false },
  storm: { id: 'storm', name: '🌪️ 볼텍스 스톰', grade: 'Epic', gradeColor: '#a855f7', color: '#38bdf8', desc: '점프 시 전방 코인 자석 흡수.', maxJumps: 3, coinMult: 2.0, feverMult: 1.5, hasShield: false, isGod: false },
  valkyrie: { id: 'valkyrie', name: '🧚‍♀️ 사이버 발키리', grade: 'Epic', gradeColor: '#a855f7', color: '#f472b6', desc: '공중 천천히 낙하 슬로우.', maxJumps: 3, coinMult: 1.9, feverMult: 1.4, hasShield: false, isGod: false },
  cyborg: { id: 'cyborg', name: '🤖 메카 사이보그', grade: 'Epic', gradeColor: '#a855f7', color: '#64748b', desc: '피격 시 50% 확률 데미지 무효.', maxJumps: 2, coinMult: 2.0, feverMult: 1.3, hasShield: true, isGod: false },
  phantom: { id: 'phantom', name: '👻 팬텀 고스트', grade: 'Epic', gradeColor: '#a855f7', color: '#e2e8f0', desc: '슬라이딩 시 모든 장애물 투과.', maxJumps: 3, coinMult: 2.0, feverMult: 1.4, hasShield: false, isGod: false },
  laser_fox: { id: 'laser_fox', name: '🦊 레이저 구미호', grade: 'Epic', gradeColor: '#a855f7', color: '#f97316', desc: '골드 획득 3배 & 네온 잔상.', maxJumps: 3, coinMult: 3.0, feverMult: 1.6, hasShield: false, isGod: false },
  overclock: { id: 'overclock', name: '⚙️ 오버클럭 노바', grade: 'Epic', gradeColor: '#a855f7', color: '#fbbf24', desc: '피버 게이지 충전 2배.', maxJumps: 3, coinMult: 2.2, feverMult: 2.0, hasShield: false, isGod: false },

  // --- Legendary 등급 (8종) ---
  phoenix: { id: 'phoenix', name: '🔥 불사조 피닉스', grade: 'Legendary', gradeColor: '#f97316', color: '#fb923c', desc: '피버 2.5배 & 무적 2배 지속!', maxJumps: 3, coinMult: 2.5, feverMult: 2.5, hasShield: true, isGod: false },
  dragon: { id: 'dragon', name: '🐉 사이버 드래곤', grade: 'Legendary', gradeColor: '#f97316', color: '#ef4444', desc: '골드 3.5배 & 파괴 시 피버 100%.', maxJumps: 3, coinMult: 3.5, feverMult: 2.2, hasShield: true, isGod: false },
  titan: { id: 'titan', name: '🗿 메카 타이탄', grade: 'Legendary', gradeColor: '#f97316', color: '#b45309', desc: '2회 연속 충돌 방어 방어막.', maxJumps: 3, coinMult: 3.0, feverMult: 2.0, hasShield: true, isGod: false },
  starlight: { id: 'starlight', name: '🌟 스타라이트 엔젤', grade: 'Legendary', gradeColor: '#f97316', color: '#facc15', desc: '4단 점프 가능 & 골드 4배!', maxJumps: 4, coinMult: 4.0, feverMult: 2.2, hasShield: true, isGod: false },
  astral: { id: 'astral', name: '🌌 아스트랄 워커', grade: 'Legendary', gradeColor: '#f97316', color: '#a855f7', desc: '장애물 속도 30% 둔화 시공 필드.', maxJumps: 3, coinMult: 3.2, feverMult: 2.4, hasShield: true, isGod: false },
  cyber_samurai: { id: 'cyber_samurai', name: '🗡️ 사이버 사무라이', grade: 'Legendary', gradeColor: '#f97316', color: '#06b6d4', desc: '파괴 시 +500점 폭발!', maxJumps: 3, coinMult: 3.5, feverMult: 2.2, hasShield: true, isGod: false },
  solar_core: { id: 'solar_core', name: '☀️ 솔라 코어', grade: 'Legendary', gradeColor: '#f97316', color: '#f97316', desc: '시작 10초 무적 태양 광선!', maxJumps: 3, coinMult: 3.8, feverMult: 2.5, hasShield: true, isGod: false },
  infinity_runner: { id: 'infinity_runner', name: '♾️ 인피니티 러너', grade: 'Legendary', gradeColor: '#f97316', color: '#ec4899', desc: '모든 골드 4배 & 무한 게이지.', maxJumps: 4, coinMult: 4.0, feverMult: 2.8, hasShield: true, isGod: false },

  // --- God 👑 갓 등급 (8종 - 뽑기 확률 1%) ---
  zeus: { id: 'zeus', name: '⚡ [GOD] 뇌제 제우스', grade: 'God', gradeColor: '#eab308', color: '#fde047', desc: '👑 [갓 등급] 무한 4단 점프 + 골드 5배 + 무적 돌진!', maxJumps: 4, coinMult: 5.0, feverMult: 3.5, hasShield: true, isGod: true },
  chronos_prime: { id: 'chronos_prime', name: '🌌 [GOD] 시공신 크로노스', grade: 'God', gradeColor: '#eab308', color: '#ec4899', desc: '👑 [갓 등급] 장애물 충돌 시 소멸시키고 1,000점!', maxJumps: 4, coinMult: 6.0, feverMult: 4.0, hasShield: true, isGod: true },
  odin_allfather: { id: 'odin_allfather', name: '👁️ [GOD] 최고신 오딘', grade: 'God', gradeColor: '#eab308', color: '#38bdf8', desc: '👑 [갓 등급] 무적 4단 점프 + 골드 6배 + 자석 흡수!', maxJumps: 4, coinMult: 6.0, feverMult: 4.0, hasShield: true, isGod: true },
  poseidon_ocean: { id: 'poseidon_ocean', name: '🌊 [GOD] 해신 포세이돈', grade: 'God', gradeColor: '#eab308', color: '#0284c7', desc: '👑 [갓 등급] 해일 파도로 모든 장애물 파괴!', maxJumps: 4, coinMult: 6.5, feverMult: 4.2, hasShield: true, isGod: true },
  anubis_death: { id: 'anubis_death', name: '⚖️ [GOD] 명왕 아누비스', grade: 'God', gradeColor: '#eab308', color: '#a855f7', desc: '👑 [갓 등급] 충돌 사망 3회 무효화 & 부활!', maxJumps: 4, coinMult: 7.0, feverMult: 4.5, hasShield: true, isGod: true },
  amaterasu_sun: { id: 'amaterasu_sun', name: '☀️ [GOD] 태양신 아마테라스', grade: 'God', gradeColor: '#eab308', color: '#ef4444', desc: '👑 [갓 등급] 무한 피버 & 초광속 서킷 주행!', maxJumps: 5, coinMult: 7.5, feverMult: 5.0, hasShield: true, isGod: true },
  bahamut_god: { id: 'bahamut_god', name: '🐉 [GOD] 종언신 바하무트', grade: 'God', gradeColor: '#eab308', color: '#8b5cf6', desc: '👑 [갓 등급] 종언 폭발 파동 & 골드 8배 폭발!', maxJumps: 5, coinMult: 8.0, feverMult: 5.0, hasShield: true, isGod: true },
  creator_akasha: { id: 'creator_akasha', name: '📖 [GOD] 창조신 아카샤', grade: 'God', gradeColor: '#eab308', color: '#10b981', desc: '👑 [갓 등급] 데이터 완전 무적! 점수 10배 폭발!', maxJumps: 5, coinMult: 10.0, feverMult: 5.0, hasShield: true, isGod: true },

  // --- 🌟 Epic 신규 추가 (3종) ---
  epic_frost_dragon: { id: 'epic_frost_dragon', name: '🧊 [에픽] 아이스 드래곤', grade: 'Epic', gradeColor: '#a855f7', color: '#38bdf8', desc: '장애물 빙결 둔화 & 골드 3.2배!', maxJumps: 3, coinMult: 3.2, feverMult: 2.0, hasShield: true, isGod: false },
  epic_plasma_blade: { id: 'epic_plasma_blade', name: '⚔️ [에픽] 플라즈마 듀얼 검성', grade: 'Epic', gradeColor: '#a855f7', color: '#00ffcc', desc: '회전 검기로 장애물 1회 절단 파괴!', maxJumps: 3, coinMult: 3.0, feverMult: 1.8, hasShield: true, isGod: false },
  epic_hyper_drone: { id: 'epic_hyper_drone', name: '👾 [에픽] 하이퍼 메가 드론', grade: 'Epic', gradeColor: '#a855f7', color: '#facc15', desc: '전방 코인 3배 자동 수집 부유 드론!', maxJumps: 3, coinMult: 3.5, feverMult: 1.9, hasShield: false, isGod: false },

  // --- 🔥 Legendary 신규 추가 (3종) ---
  legend_golem: { id: 'legend_golem', name: '🗿 [전설] 메카 골렘 베히모스', grade: 'Legendary', gradeColor: '#f97316', color: '#10b981', desc: '충돌 3회 완충 무효화 & 골드 4.5배!', maxJumps: 4, coinMult: 4.5, feverMult: 2.5, hasShield: true, isGod: false },
  legend_vampire: { id: 'legend_vampire', name: '🩸 [전설] 룬마도 뱀파이어', grade: 'Legendary', gradeColor: '#f97316', color: '#ef4444', desc: '장애물 흡수 체력 회복 & 골드 5.0배!', maxJumps: 4, coinMult: 5.0, feverMult: 2.8, hasShield: true, isGod: false },
  legend_wind_sniper: { id: 'legend_wind_sniper', name: '🎯 [전설] 윈드 하이퍼 스나이퍼', grade: 'Legendary', gradeColor: '#f97316', color: '#06b6d4', desc: '초장거리 가속 비행 & 코인 흡수 5배!', maxJumps: 4, coinMult: 4.8, feverMult: 2.6, hasShield: true, isGod: false },

  // --- 👑 God / Supreme 신규 추가 (5종) ---
  god_hades_prime: { id: 'god_hades_prime', name: '💀 [GOD] 명계의 멸망신 하데스', grade: 'God', gradeColor: '#eab308', color: '#a855f7', desc: '👑 [갓 등급] 충돌 장애물 영구 소멸 + 골드 12배 & 상시 자성!', maxJumps: 6, coinMult: 12.0, feverMult: 6.0, hasShield: true, isGod: true },
  god_thor_prime: { id: 'god_thor_prime', name: '⚡ [GOD] 뇌신 토르 인피니티', grade: 'God', gradeColor: '#eab308', color: '#3b82f6', desc: '👑 [갓 등급] 5단 점프 + 장애물 벼락 소멸 + 골드 15배!', maxJumps: 5, coinMult: 15.0, feverMult: 6.0, hasShield: true, isGod: true },
  god_sun_apollo: { id: 'god_sun_apollo', name: '☀️ [GOD] 초신성 아폴론 갓', grade: 'God', gradeColor: '#eab308', color: '#f59e0b', desc: '👑 [갓 등급] 태양 초신성 노바 펄스 무적 주행 & 골드 20배!', maxJumps: 6, coinMult: 20.0, feverMult: 7.0, hasShield: true, isGod: true },
  god_vulcan_iron: { id: 'god_vulcan_iron', name: '🔥 [GOD] 갓 불카누스 메카', grade: 'God', gradeColor: '#eab308', color: '#ef4444', desc: '👑 [갓 등급] 화염 충격파로 전방 장애물 연쇄 대폭발!', maxJumps: 5, coinMult: 12.0, feverMult: 6.0, hasShield: true, isGod: true },
  god_valkyrie_queen: { id: 'god_valkyrie_queen', name: '👑 [GOD SUPREME] 주신 여왕 발키리 갓', grade: 'God', gradeColor: '#eab308', color: '#eab308', desc: '👑 [GOD SUPREME] 무한 6단 점프 & 골드 25배 & 천상 보호막!', maxJumps: 6, coinMult: 25.0, feverMult: 8.0, hasShield: true, isGod: true }

};

export default function NeonRunnerGame() {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // 'menu', 'playing', 'gameover'
  const [activeTab, setActiveTab] = useState('shop'); // 'shop', 'heroes', 'gacha'
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [userCoins, setUserCoins] = useState(() => {
    const saved = localStorage.getItem('neon_runner_coins');
    return saved ? parseInt(saved, 10) : 500000;
  });
  const [unlockedChars, setUnlockedChars] = useState(() => {
    const saved = localStorage.getItem('neon_runner_unlocked');
    return saved ? JSON.parse(saved) : Object.keys(CHARACTERS_DB);
  });
  const [selectedCharId, setSelectedCharId] = useState(() => {
    const saved = localStorage.getItem('neon_runner_selected');
    return saved && CHARACTERS_DB[saved] ? saved : 'starter';
  });

  // Purchased Items Inventory State
  const [inventory, setInventory] = useState(() => {
    try {
      const saved = localStorage.getItem('neon_runner_inventory');
      return saved ? JSON.parse(saved) : { heaven_fever_wings: 3 };
    } catch (e) {
      return { heaven_fever_wings: 3 };
    }
  });

  const [fever, setFever] = useState(0);
  const [isFeverActive, setIsFeverActive] = useState(false);
  const [isBagOpen, setIsBagOpen] = useState(false);

  // UI Modals & Filters
  const [activeModal, setActiveModal] = useState(null); // null, 'admin'
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('ALL');
  const [adminCodeInput, setAdminCodeInput] = useState('');
  const [gachaResult, setGachaResult] = useState(null);

  const selectedChar = CHARACTERS_DB[selectedCharId] || CHARACTERS_DB.starter;

  useEffect(() => {
    localStorage.setItem('neon_runner_coins', userCoins.toString());
  }, [userCoins]);

  useEffect(() => {
    localStorage.setItem('neon_runner_unlocked', JSON.stringify(unlockedChars));
  }, [unlockedChars]);

  useEffect(() => {
    localStorage.setItem('neon_runner_selected', selectedCharId);
  }, [selectedCharId]);

  useEffect(() => {
    localStorage.setItem('neon_runner_inventory', JSON.stringify(inventory));
  }, [inventory]);

  const stateRef = useRef({
    player: {
      x: 80,
      y: 280,
      width: 32,
      height: 48,
      vy: 0,
      isGrounded: true,
      jumpCount: 0,
      isSliding: false,
      slideTimer: 0,
      shield: false
    },
    obstacles: [],
    coins: [],
    particles: [],
    speed: 6,
    distance: 0,
    feverTimeLeft: 0,
    scoreVal: 0,
    feverVal: 0,
    collectedGoldThisRun: 0,
    collectedCoinsCountThisRun: 0,
    feverCharges: 3,
    isHeavenFever: false,
    heavenFeverTimer: 0,
    shieldTimer: 0,
    revivePotion: false,
    hasMagnetStone: false
  });

  // Buy Shop Item Handler
  const buyShopItem = (item) => {
    if (userCoins < item.price) {
      alert(`골드가 부족합니다! (필요: ${item.price.toLocaleString()}G)`);
      return;
    }
    setUserCoins((g) => g - item.price);
    setInventory((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
    sfx.playCoin();
  };

  const startGame = () => {
    const char = CHARACTERS_DB[selectedCharId] || CHARACTERS_DB.starter;
    stateRef.current = {
      player: {
        x: 80,
        y: 280,
        width: 32,
        height: 48,
        vy: 0,
        isGrounded: true,
        jumpCount: 0,
        isSliding: false,
        slideTimer: 0,
        shield: char.hasShield
      },
      obstacles: [],
      coins: [],
      particles: [],
      speed: 6,
      distance: 0,
      feverTimeLeft: 0,
      scoreVal: 0,
      feverVal: 0,
      collectedGoldThisRun: 0,
      collectedCoinsCountThisRun: 0,
      feverCharges: inventory['heaven_fever_wings'] || 0,
      isHeavenFever: false,
      heavenFeverTimer: 0,
      shieldTimer: (inventory['god_invincible_shield'] || 0) > 0 ? 30.0 : 0,
      revivePotion: (inventory['full_heal_potion'] || 0) > 0,
      hasMagnetStone: (inventory['mega_magnet_stone'] || 0) > 0
    };

    setScore(0);
    setFever(0);
    setIsFeverActive(false);
    setGameState('playing');
  };

  const triggerHeavenFeverTime = () => {
    if (gameState !== 'playing') return;
    const s = stateRef.current;
    if (s.isHeavenFever) return;
    if ((s.feverCharges || 0) <= 0) {
      alert('⚠️ [하늘 천상 피버 날개] 아이템이 없습니다! 로비 아이템 상점에서 구매하세요.');
      return;
    }
    s.feverCharges -= 1;
    setInventory((prev) => ({
      ...prev,
      heaven_fever_wings: Math.max(0, (prev.heaven_fever_wings || 0) - 1)
    }));
    s.isHeavenFever = true;
    s.heavenFeverTimer = 600; // 600 frames = 10s
    sfx.playFever();
  };

  const triggerJump = () => {
    const p = stateRef.current.player;
    const char = CHARACTERS_DB[selectedCharId] || CHARACTERS_DB.starter;
    const maxJumps = char.maxJumps || 2;

    if (p.isSliding) {
      p.isSliding = false;
      p.height = 48;
    }
    if (p.isGrounded || stateRef.current.isHeavenFever) {
      p.vy = -12.5;
      p.isGrounded = false;
      p.jumpCount = 1;
      sfx.playJump();
    } else if (p.jumpCount < maxJumps) {
      p.vy = -11;
      p.jumpCount++;
      sfx.playJump();
    }
  };

  const triggerSlide = () => {
    const p = stateRef.current.player;
    if (p.isGrounded && !p.isSliding) {
      p.isSliding = true;
      p.height = 24;
      p.slideTimer = 35;
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return;
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        triggerSlide();
      } else if (e.code === 'KeyF') {
        triggerHeavenFeverTime();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, selectedCharId]);

  // Gacha Draw
  const drawGacha = () => {
    const GACHA_COST = 100;
    if (userCoins < GACHA_COST) {
      alert('🚨 골드가 부족합니다! (필요: 100 골드)');
      return;
    }

    setUserCoins((prev) => prev - GACHA_COST);
    sfx.playGacha();

    const rand = Math.random() * 100;
    let pickedGrade = 'Normal';
    if (rand < 1.0) pickedGrade = 'God';
    else if (rand < 12.0) pickedGrade = 'Legendary';
    else if (rand < 35.0) pickedGrade = 'Epic';
    else if (rand < 70.0) pickedGrade = 'Rare';

    const eligible = Object.values(CHARACTERS_DB).filter((c) => c.grade === pickedGrade);
    const resultChar = eligible[Math.floor(Math.random() * eligible.length)] || CHARACTERS_DB.starter;

    if (!unlockedChars.includes(resultChar.id)) {
      setUnlockedChars((prev) => [...prev, resultChar.id]);
    }
    setGachaResult(resultChar);
  };

  // Admin Code Handler
  const handleAdminCode = () => {
    const cleanCode = adminCodeInput.trim().toUpperCase();
    const validCodes = ['ADMIN', 'GOD', '0317', 'CHRONOS', 'ALL'];

    if (validCodes.includes(cleanCode)) {
      const allIds = Object.keys(CHARACTERS_DB);
      setUnlockedChars(allIds);
      setUserCoins((prev) => prev + 9999999);
      setInventory((prev) => ({
        ...prev,
        heaven_fever_wings: (prev.heaven_fever_wings || 0) + 10,
        full_heal_potion: (prev.full_heal_potion || 0) + 5,
        mega_magnet_stone: 1,
        god_invincible_shield: 1
      }));
      setSelectedCharId('zeus');
      sfx.playCoin();
      alert('👑 [관리자 인증 성공!] 50종 캐릭터 전원 해금 & ☁️ 하늘 천상 피버 날개 10개 & +9,999,999 골드가 주입되었습니다!');
      setAdminCodeInput('');
      setActiveModal(null);
    } else {
      alert('❌ 유효하지 않은 관리자 비밀 코드입니다.');
    }
  };

  
  // Use Item From Bag Modal
  const useItemFromBag = (itemId) => {
    if ((inventory[itemId] || 0) <= 0) {
      alert('⚠️ 해당 아이템의 보유 수량이 부족합니다!');
      return;
    }
    const s = stateRef.current;
    if (itemId === 'heaven_fever_wings') {
      setInventory((prev) => ({ ...prev, heaven_fever_wings: Math.max(0, (prev.heaven_fever_wings || 0) - 1) }));
      s.isHeavenFever = true;
      s.heavenFeverTimer = 600;
      sfx.playFever();
      setIsBagOpen(false);
    } else if (itemId === 'full_heal_potion') {
      setInventory((prev) => ({ ...prev, full_heal_potion: Math.max(0, (prev.full_heal_potion || 0) - 1) }));
      s.player.shield = true;
      s.revivePotion = true;
      sfx.playCoin();
      alert('❤️ [완부 생명 포션] 사용 완료! (피격 1회 무효화 생명 방어막 가동)');
    } else if (itemId === 'god_invincible_shield') {
      setInventory((prev) => ({ ...prev, god_invincible_shield: Math.max(0, (prev.god_invincible_shield || 0) - 1) }));
      s.shieldTimer = 30.0;
      sfx.playCoin();
      alert('🛡️ [신성 무적 장막] 사용 완료! (30초간 완벽 무적 보호막)');
    } else if (itemId === 'mega_magnet_stone') {
      setInventory((prev) => ({ ...prev, mega_magnet_stone: Math.max(0, (prev.mega_magnet_stone || 0) - 1) }));
      s.hasMagnetStone = true;
      sfx.playCoin();
      alert('🧲 [전장 황금 자성석] 사용 완료! (모든 코인/보석 영구 자동 흡수)');
    }
  };

  // Main Game Loop
  useEffect(() => {
    if (gameState !== 'playing') return;
    let animId;
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;

    const GROUND_Y = 320;
    const currentChar = CHARACTERS_DB[selectedCharId] || CHARACTERS_DB.starter;

    const gameLoop = () => {
      if (isBagOpen) {
        animId = requestAnimationFrame(gameLoop);
        return;
      }
      const s = stateRef.current;
      const p = s.player;

      // Handle Shield Timer Item
      if (s.shieldTimer > 0) {
        s.shieldTimer -= 1 / 60;
      }

      // ☁️ HEAVEN FEVER TIME MECHANIC (Ascend to Sky, Invincible, 10x Gold)
      if (s.isHeavenFever) {
        s.heavenFeverTimer--;
        if (s.heavenFeverTimer <= 0) {
          s.isHeavenFever = false;
        }

        // Float up into the sky!
        const TARGET_SKY_Y = 100;
        p.y += (TARGET_SKY_Y - p.y) * 0.1;
        p.vy = 0;
        p.isGrounded = false;

        // Rain Golden Stars from top of the sky
        if (Math.random() < 0.4) {
          s.coins.push({
            x: 680,
            y: Math.random() * 160 + 30,
            radius: 12,
            isGoldenStar: true
          });
        }
      } else {
        // Normal Gravity
        p.vy += 0.65;
        p.y += p.vy;

        if (p.isSliding) {
          p.slideTimer--;
          if (p.slideTimer <= 0) {
            p.isSliding = false;
            p.height = 48;
          }
        }

        const pHeight = p.isSliding ? 24 : 48;
        if (p.y + pHeight >= GROUND_Y) {
          p.y = GROUND_Y - pHeight;
          p.vy = 0;
          p.isGrounded = true;
          p.jumpCount = 0;
        }
      }

      const pHeight = p.isSliding ? 24 : 48;

      // Speed Management
      if (s.isHeavenFever || s.feverTimeLeft > 0) {
        s.speed = 14;
        if (s.feverTimeLeft > 0) s.feverTimeLeft--;
      } else {
        s.speed = (6 + Math.min(6, s.distance / 1200)) * (currentChar.id === 'speedy' ? 1.15 : 1.0);
      }

      s.distance += s.speed;
      const distInMeters = Math.floor(s.distance / 10);
      s.scoreVal = distInMeters * (currentChar.id === 'creator_akasha' ? 10 : 1);
      setScore(s.scoreVal);

      // Spawn Obstacles (Only on ground)
      if (Math.random() < 0.022 && !s.isHeavenFever) {
        const lastObstacle = s.obstacles[s.obstacles.length - 1];
        if (!lastObstacle || lastObstacle.x < 550) {
          const type = Math.random() < 0.5 ? 'low' : 'high';
          s.obstacles.push({
            x: 700,
            y: type === 'low' ? GROUND_Y - 36 : GROUND_Y - 75,
            width: type === 'low' ? 24 : 30,
            height: type === 'low' ? 36 : 28,
            type: type
          });
        }
      }

      // Spawn Coins
      if (Math.random() < 0.035) {
        const coinY = s.isHeavenFever ? (Math.random() * 160 + 40) : (Math.random() < 0.5 ? GROUND_Y - 40 : GROUND_Y - 90);
        s.coins.push({ x: 720, y: coinY, radius: 10 });
      }

      // Update Obstacles & Collisions
      for (let i = s.obstacles.length - 1; i >= 0; i--) {
        const obs = s.obstacles[i];
        obs.x -= s.speed;

        const pLeft = p.x;
        const pRight = p.x + p.width;
        const pTop = p.y;
        const pBottom = p.y + pHeight;

        const oLeft = obs.x;
        const oRight = obs.x + obs.width;
        const oTop = obs.y;
        const oBottom = obs.y + obs.height;

        const isInvincible = s.isHeavenFever || s.shieldTimer > 0 || s.feverTimeLeft > 0 || currentChar.isGod;

        if (pRight > oLeft && pLeft < oRight && pBottom > oTop && pTop < oBottom) {
          if (isInvincible) {
            s.obstacles.splice(i, 1);
            sfx.playHit();
            s.scoreVal += 1000;
          } else if (p.shield) {
            p.shield = false;
            s.obstacles.splice(i, 1);
            sfx.playHit();
          } else if (s.revivePotion) {
            s.revivePotion = false;
            p.shield = true;
            s.obstacles.splice(i, 1);
            sfx.playHit();
          } else {
            sfx.playHit();
            setHighScore((prev) => Math.max(prev, s.scoreVal));
            setUserCoins((prev) => prev + s.collectedGoldThisRun);
            setGameState('gameover');
            return;
          }
        } else if (obs.x + obs.width < 0) {
          s.obstacles.splice(i, 1);
        }
      }

      // Update Coins & Ultra Magnet
      const isUltraMagnet = s.isHeavenFever || s.hasMagnetStone || currentChar.id === 'odin_allfather' || currentChar.id === 'magnet' || currentChar.isGod;

      for (let i = s.coins.length - 1; i >= 0; i--) {
        const c = s.coins[i];
        
        if (isUltraMagnet) {
          const dx = (p.x + 16) - c.x;
          const dy = (p.y + pHeight / 2) - c.y;
          c.x += dx * 0.3;
          c.y += dy * 0.3;
        } else {
          c.x -= s.speed;
        }

        const dist = Math.hypot(p.x + 16 - c.x, p.y + pHeight / 2 - c.y);
        if (dist < c.radius + 20) {
          s.coins.splice(i, 1);
          sfx.playCoin();

          const feverMult = s.isHeavenFever ? 10 : 1;
          const coinGained = Math.round(10 * currentChar.coinMult * feverMult * (c.isGoldenStar ? 5 : 1));
          s.collectedGoldThisRun += coinGained;
          s.collectedCoinsCountThisRun += 1;
          s.scoreVal += 50;

          if (!s.isHeavenFever && s.feverTimeLeft <= 0) {
            s.feverVal = Math.min(100, s.feverVal + 15 * currentChar.feverMult);
            setFever(s.feverVal);
            if (s.feverVal >= 100) {
              s.feverTimeLeft = Math.round(240 * (currentChar.feverMult >= 2 ? 2 : 1));
              setIsFeverActive(true);
              sfx.playFever();
            }
          }
        } else if (c.x < -20) {
          s.coins.splice(i, 1);
        }
      }

      // Update Particles
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const pt = s.particles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        if (pt.life <= 0) s.particles.splice(i, 1);
      }

      // ================= RENDER CANVAS =================
      if (ctx) {
        if (s.isHeavenFever) {
          // Heavenly Sky Background
          const skyGrad = ctx.createLinearGradient(0, 0, 0, 360);
          skyGrad.addColorStop(0, '#38bdf8');
          skyGrad.addColorStop(0.5, '#bae6fd');
          skyGrad.addColorStop(1, '#fef08a');
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, 640, 360);

          // Sunburst Glow
          ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
          ctx.beginPath();
          ctx.arc(320, 0, 200, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = currentChar.isGod ? '#0f051d' : (isFeverActive ? '#090d16' : '#030712');
          ctx.fillRect(0, 0, 640, 360);
        }

        // Cyber Grid Lines
        ctx.strokeStyle = s.isHeavenFever ? 'rgba(255, 255, 255, 0.4)' : (currentChar.isGod ? 'rgba(234, 179, 8, 0.35)' : 'rgba(168, 85, 247, 0.15)');
        ctx.lineWidth = 1;
        const gridOffset = s.distance % 40;
        for (let x = -gridOffset; x < 640; x += 40) {
          ctx.beginPath();
          ctx.moveTo(x, GROUND_Y);
          ctx.lineTo(x - 60, 360);
          ctx.stroke();
        }

        // Ground Line
        ctx.strokeStyle = s.isHeavenFever ? '#facc15' : (currentChar.isGod ? '#eab308' : '#ec4899');
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 12;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, GROUND_Y);
        ctx.lineTo(640, GROUND_Y);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Render Obstacles
        s.obstacles.forEach((obs) => {
          ctx.fillStyle = obs.type === 'low' ? '#ef4444' : '#f59e0b';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 15;
          ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
          ctx.shadowBlur = 0;
        });

        // Render Coins & Golden Stars
        s.coins.forEach((c) => {
          ctx.fillStyle = c.isGoldenStar ? '#facc15' : '#fde047';
          ctx.shadowColor = c.isGoldenStar ? '#f59e0b' : '#facc15';
          ctx.shadowBlur = c.isGoldenStar ? 15 : 8;
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        });

        // Render Angel Wings during Heaven Fever
        if (s.isHeavenFever) {
          ctx.save();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#f59e0b';
          ctx.shadowBlur = 15;

          // Left Wing
          ctx.beginPath();
          ctx.moveTo(p.x - 5, p.y + 10);
          ctx.bezierCurveTo(p.x - 35, p.y - 30, p.x - 45, p.y + 20, p.x - 10, p.y + 25);
          ctx.stroke();

          // Right Wing
          ctx.beginPath();
          ctx.moveTo(p.x + 5, p.y + 10);
          ctx.bezierCurveTo(p.x + 35, p.y - 30, p.x + 45, p.y + 20, p.x + 10, p.y + 25);
          ctx.stroke();
          ctx.restore();
        }

        // Render Player Body
        ctx.save();
        ctx.shadowColor = currentChar.color;
        ctx.shadowBlur = 20;
        ctx.fillStyle = currentChar.color;
        ctx.fillRect(p.x, p.y, p.width, pHeight);

        if (p.shield) {
          ctx.strokeStyle = '#34d399';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(p.x + p.width / 2, p.y + pHeight / 2, pHeight * 0.7, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(p.x + (p.isSliding ? 18 : 20), p.y + (p.isSliding ? 4 : 8), 10, 5);
        ctx.restore();

        // HEAVEN FEVER BANNER OVERLAY
        if (s.isHeavenFever) {
          ctx.save();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(140, 10, 360, 30);
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2;
          ctx.strokeRect(140, 10, 360, 30);

          ctx.fillStyle = '#facc15';
          ctx.font = '900 13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`☁️✨ [천상 피버 10배 골드 & 무적!] (${(s.heavenFeverTimer / 60).toFixed(1)}s) ✨☁️`, 320, 30);
          ctx.restore();
        }
      }

      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [gameState, selectedCharId, isBagOpen]);

  const filteredCharacters = Object.values(CHARACTERS_DB).filter((c) => {
    if (selectedGradeFilter === 'ALL') return true;
    return c.grade === selectedGradeFilter;
  });

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', textAlign: 'center', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* HUD Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '0 8px' }}>
        <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '900', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
          ⚡ 네온 서킷 러너 <span style={{ fontSize: '11px', color: selectedChar.gradeColor, padding: '2px 8px', border: `1px solid ${selectedChar.gradeColor}`, borderRadius: '12px', fontWeight: '900' }}>{selectedChar.grade.toUpperCase()}</span>
        </h2>
        <div style={{ fontSize: '14px', fontWeight: 'bold', display: 'flex', gap: '16px' }}>
          <span>💰 보유 골드: <span style={{ color: '#facc15' }}>{userCoins.toLocaleString()}</span> G</span>
          <span>🏆 최고 기록: <span style={{ color: '#38bdf8' }}>{highScore}</span>m</span>
        </div>
      </div>

      {/* Main Canvas Frame */}
      <div style={{ position: 'relative', width: '640px', height: '360px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', border: `2px solid ${selectedChar.color}`, boxShadow: `0 0 25px ${selectedChar.color}` }}>
        <canvas ref={canvasRef} onClick={triggerJump} width={640} height={360} style={{ display: 'block', background: '#030712', cursor: 'pointer' }} />

        {/* In-Game HUD Overlay */}
        {gameState === 'playing' && (
          <div style={{ position: 'absolute', top: '14px', left: '16px', right: '16px', zIndex: 50, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, marginRight: '15px' }}>
              <span style={{ fontWeight: '900', fontSize: '12px', color: isFeverActive ? '#38bdf8' : '#ec4899' }}>
                {isFeverActive ? '⚡ OVERDRIVE!' : '🔥 FEVER BAR'}
              </span>
              <div style={{ flex: 1, height: '8px', background: 'rgba(15, 23, 42, 0.8)', borderRadius: '4px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
                <div style={{ height: '100%', width: `${fever}%`, background: isFeverActive ? 'linear-gradient(90deg, #38bdf8, #818cf8)' : 'linear-gradient(90deg, #ec4899, #f43f5e)' }} />
              </div>
              <span style={{ fontWeight: '800', fontSize: '14px', color: '#ffffff' }}>{score}m</span>
            </div>

            {/* HEAVEN FEVER TRIGGER BUTTON ON HUD */}
            
            {/* 🎒 BAG / INVENTORY HUD BUTTON */}
            <button
              onClick={() => setIsBagOpen(true)}
              style={{
                padding: '6px 12px',
                background: 'linear-gradient(135deg, #00ffcc, #0284c7)',
                border: 'none',
                color: '#000000',
                fontWeight: '900',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                pointerEvents: 'auto',
                boxShadow: '0 0 12px rgba(0, 255, 204, 0.6)'
              }}
            >
              🎒 가방 (인벤토리)
            </button>

            <button
              onClick={triggerHeavenFeverTime}
              style={{
                padding: '6px 14px',
                background: stateRef.current.isHeavenFever ? 'linear-gradient(135deg, #facc15, #f59e0b)' : 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
                border: 'none',
                color: '#ffffff',
                fontWeight: '900',
                borderRadius: '6px',
                cursor: 'pointer',
                fontSize: '11px',
                pointerEvents: 'auto',
                boxShadow: '0 0 12px rgba(250, 204, 21, 0.6)'
              }}
            >
              ☁️ 하늘 천상 피버 (F키) [{stateRef.current.feverCharges || 0}개]
            </button>
          </div>
        )}

        {/* MENU LOBBY SCREEN */}
        {gameState === 'menu' && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 50, pointerEvents: 'auto', background: 'rgba(3, 7, 18, 0.88)', backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '24px', color: '#c084fc', textShadow: '0 0 15px #a855f7' }}>⚡ 네온 서킷 러너</h1>
            <p style={{ fontSize: '11px', color: '#94a3b8', margin: '0 0 12px 0' }}>
              🛒 상점에서 <strong>☁️ 하늘 천상 피버 날개</strong>를 구매하고 [F키]를 누르면 하늘로 가서 10초 무적 & 10배 골드 피버타임이 실행됩니다!
            </p>

            {/* TAB NAVIGATION BAR */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
              <button
                onClick={() => setActiveTab('shop')}
                style={{
                  padding: '8px 18px',
                  background: activeTab === 'shop' ? 'linear-gradient(135deg, #00ffcc, #0284c7)' : '#1e293b',
                  color: activeTab === 'shop' ? '#000000' : '#ffffff',
                  fontWeight: '900',
                  fontSize: '13px',
                  border: `2px solid ${activeTab === 'shop' ? '#00ffcc' : '#334155'}`,
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                🛒 [특수 아이템 상점]
              </button>
              <button
                onClick={() => setActiveTab('heroes')}
                style={{
                  padding: '8px 18px',
                  background: activeTab === 'heroes' ? 'linear-gradient(135deg, #ff00ff, #8b5cf6)' : '#1e293b',
                  color: '#ffffff',
                  fontWeight: '900',
                  fontSize: '13px',
                  border: `2px solid ${activeTab === 'heroes' ? '#ff00ff' : '#334155'}`,
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                🎮 [50종 캐릭터 도감]
              </button>
              <button
                onClick={() => setActiveTab('gacha')}
                style={{
                  padding: '8px 18px',
                  background: activeTab === 'gacha' ? 'linear-gradient(135deg, #facc15, #f59e0b)' : '#1e293b',
                  color: activeTab === 'gacha' ? '#000000' : '#ffffff',
                  fontWeight: '900',
                  fontSize: '13px',
                  border: `2px solid ${activeTab === 'gacha' ? '#facc15' : '#334155'}`,
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                🎰 [캐릭터 가챠 뽑기]
              </button>
            </div>

            {/* TAB 1: 🛒 DEDICATED ITEM SHOP VIEW */}
            {activeTab === 'shop' && (
              <div style={{ background: '#131c2e', border: '2px solid #00ffcc', padding: '14px', borderRadius: '12px', width: '560px', maxHeight: '180px', overflowY: 'auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                  {SHOP_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        background: '#1e293b',
                        border: '1px solid #00ffcc',
                        borderRadius: '8px',
                        padding: '10px',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        justify: 'space-between'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#ffffff', marginBottom: '2px' }}>{item.name}</div>
                        <div style={{ fontSize: '9px', color: '#94a3b8', lineHeight: '1.2', marginBottom: '6px' }}>{item.desc}</div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: '#00ffcc', fontWeight: '900' }}>보유: {inventory[item.id] || 0}개</span>
                        <button
                          onClick={() => buyShopItem(item)}
                          style={{
                            padding: '4px 10px',
                            background: 'linear-gradient(135deg, #00ffcc, #3b82f6)',
                            color: '#000',
                            fontWeight: '900',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '10px'
                          }}
                        >
                          구매 ({item.price.toLocaleString()}G)
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: 🎮 39 CHARACTERS SELECTION VIEW */}
            {activeTab === 'heroes' && (
              <div style={{ width: '560px', maxHeight: '180px', overflowY: 'auto' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: '8px' }}>
                  {filteredCharacters.map((c) => {
                    const isUnlocked = unlockedChars.includes(c.id);
                    const isSelected = selectedCharId === c.id;
                    return (
                      <div
                        key={c.id}
                        onClick={() => {
                          if (isUnlocked) setSelectedCharId(c.id);
                          else alert('🔒 가챠 상점에서 뽑아보세요!');
                        }}
                        style={{
                          background: isSelected ? 'rgba(0, 255, 204, 0.2)' : '#1e293b',
                          border: `1px solid ${isSelected ? '#00ffcc' : (isUnlocked ? c.gradeColor : '#334155')}`,
                          borderRadius: '8px',
                          padding: '8px',
                          opacity: isUnlocked ? 1 : 0.4,
                          cursor: isUnlocked ? 'pointer' : 'not-allowed',
                          textAlign: 'left'
                        }}
                      >
                        <div style={{ fontSize: '11px', fontWeight: '900', color: c.color }}>{c.name}</div>
                        <div style={{ fontSize: '9px', color: c.gradeColor }}>[{c.grade}]</div>
                        <div style={{ fontSize: '8px', color: '#cbd5e1' }}>{c.desc}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 3: 🎰 GACHA DRAW VIEW */}
            {activeTab === 'gacha' && (
              <div style={{ background: '#1e1b4b', border: '2px solid #facc15', padding: '16px', borderRadius: '12px', width: '560px' }}>
                <div style={{ fontSize: '13px', color: '#facc15', fontWeight: 'bold', marginBottom: '10px' }}>
                  🎰 1회 캐릭터 무작위 가챠 뽑기 (100 Gold)
                </div>
                <button
                  onClick={drawGacha}
                  style={{
                    padding: '10px 24px',
                    fontSize: '14px',
                    fontWeight: '900',
                    color: '#ffffff',
                    background: 'linear-gradient(135deg, #facc15, #f59e0b)',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    boxShadow: '0 0 15px rgba(250, 204, 21, 0.5)'
                  }}
                >
                  🎲 뽑기 실행하기 (100G)
                </button>
                {gachaResult && (
                  <div style={{ marginTop: '10px', fontSize: '12px', color: gachaResult.color, fontWeight: 'bold' }}>
                    🎉 획득: [{gachaResult.grade}] {gachaResult.name}
                  </div>
                )}
              </div>
            )}

            {/* START GAME BUTTON */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
              <button
                onClick={startGame}
                style={{
                  padding: '10px 28px',
                  fontSize: '14px',
                  fontWeight: '900',
                  color: '#ffffff',
                  background: 'linear-gradient(135deg, #a855f7, #ec4899)',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  boxShadow: '0 0 15px rgba(236, 72, 153, 0.6)'
                }}
              >
                🚀 서킷 주행 시작! (START RUN)
              </button>
              <button
                onClick={() => setActiveModal('admin')}
                style={{ padding: '10px 14px', fontSize: '11px', fontWeight: 'bold', color: '#38bdf8', background: 'rgba(15, 23, 42, 0.8)', border: '1px solid #38bdf8', borderRadius: '8px', cursor: 'pointer' }}
              >
                🔑 치트 코드
              </button>
            </div>
          </div>
        )}

        {/* Game Over Screen */}
        {gameState === 'gameover' && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(15, 23, 42, 0.92)', backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <h2 style={{ color: '#ef4444', fontSize: '28px', margin: '0 0 10px 0' }}>💥 충돌! GAME OVER</h2>
            <p style={{ color: '#cbd5e1', fontSize: '15px', margin: '0 0 6px 0' }}>
              주행 거리: <strong style={{ color: '#38bdf8', fontSize: '18px' }}>{score}m</strong>
            </p>
            <p style={{ color: '#facc15', fontSize: '14px', margin: '0 0 16px 0', fontWeight: 'bold' }}>
              획득 골드: +{stateRef.current.collectedGoldThisRun} Gold
            </p>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={startGame}
                style={{ padding: '10px 20px', fontSize: '14px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                🔄 재도전 (RETRY)
              </button>
              <button
                onClick={() => setGameState('menu')}
                style={{ padding: '10px 18px', fontSize: '13px', fontWeight: 'bold', color: '#cbd5e1', background: '#334155', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                🚪 로비로
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Control Guide */}
      <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'center', gap: '16px', fontSize: '12px', color: '#94a3b8' }}>
        <div style={{ background: '#0f172a', padding: '6px 12px', borderRadius: '6px', border: '1px solid #334155' }}>
          <b style={{ color: '#38bdf8' }}>점프:</b> <code style={{ color: '#f1f5f9' }}>Space</code> / <code style={{ color: '#f1f5f9' }}>↑</code>
        </div>
        <div style={{ background: '#0f172a', padding: '6px 12px', borderRadius: '6px', border: '1px solid #334155' }}>
          <b style={{ color: '#ec4899' }}>슬라이딩:</b> <code style={{ color: '#f1f5f9' }}>↓</code>
        </div>
        <div style={{ background: '#0f172a', padding: '6px 12px', borderRadius: '6px', border: '1px solid #334155' }}>
          <b style={{ color: '#facc15' }}>하늘 피버:</b> <code style={{ color: '#f1f5f9' }}>F키</code>
        </div>
      </div>

      {/* Admin Code Modal */}
      {activeModal === 'admin' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.85)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#0f172a', border: '2px solid #38bdf8', borderRadius: '16px', padding: '24px', maxWidth: '420px', width: '100%', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#38bdf8', fontSize: '20px', fontWeight: '900' }}>
              🔑 관리자 비밀 코드 입력
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.5', marginBottom: '16px' }}>
              치트키 코드를 입력하시면 50종 전원 해금 및 ☁️ 하늘 천상 피버 날개 10개가 즉시 무료 주입됩니다.
            </p>
            <input
              type="text"
              placeholder="비밀 코드 입력 (예: ADMIN, GOD, 0317)"
              value={adminCodeInput}
              onChange={(e) => setAdminCodeInput(e.target.value)}
              style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px', border: '1px solid #38bdf8', background: '#1e293b', color: '#ffffff', marginBottom: '16px', boxSizing: 'border-box' }}
            />
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={handleAdminCode}
                style={{ padding: '10px 24px', fontSize: '14px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                ✅ 승인 적용
              </button>
              <button
                onClick={() => setActiveModal(null)}
                style={{ padding: '10px 18px', fontSize: '14px', fontWeight: 'bold', color: '#cbd5e1', background: '#334155', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
