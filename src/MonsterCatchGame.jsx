import React, { useState, useRef, useEffect } from 'react';

// === Synthesized Web Audio Manager for Monster Catch ===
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
  playThrow() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.exponentialRampToValueAtTime(800, t + 0.15);
    gain.gain.setValueAtTime(0.2, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }
  playCatchSuccess() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, t);
    osc.frequency.setValueAtTime(659.25, t + 0.1);
    osc.frequency.setValueAtTime(783.99, t + 0.2);
    osc.frequency.setValueAtTime(1046.50, t + 0.3);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.4);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  }
  playBossSpawn() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, t);
    osc.frequency.exponentialRampToValueAtTime(1200, t + 0.7);
    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.7);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.7);
  }
  playAttack() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(250, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.2);
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }
  playUltimate() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(200, t);
    osc.frequency.exponentialRampToValueAtTime(1600, t + 0.6);
    gain.gain.setValueAtTime(0.4, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.6);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.6);
  }
}

const sfx = new SoundSynthesizer();

// === 기본 100종 몬스터 대형 데이터베이스 ===
const MONSTER_NAMES_PREFIX = ['불꽃', '번개', '얼음', '질풍', '암흑', '빛의', '황금', '다이아', '사이버', '초월', '볼텍스', '아스트랄', '신성', '크로노스', '용의', '천체', '네온', '신화', '해킹', '제로'];
const MONSTER_SPECIES = ['피카냥', '파이몽', '꼬부기', '이상해씨', '썬더폭스', '시베리안', '드래곤', '유니콘', '피닉스', '타이탄', '골렘', '살라만다', '크라켄', '그리폰', '키메라', '히드라', '바실리스크', '베히모스', '루시퍼', '아카샤'];
const MONSTER_EMOJIS = ['🐱', '🐶', '🐢', '🐸', '🦊', '🐺', '🐉', '🦄', '🦅', '🦁', '🤖', '🦖', '🐙', '🦅', '🦄', '🐍', '🦎', '🐘', '👑', '💀'];

const generate100Monsters = () => {
  const list = [];
  for (let i = 1; i <= 100; i++) {
    let grade = 'Normal';
    let color = '#94a3b8';
    let catchRate = 0.8;
    let points = 100;
    let hp = 100 + i * 5;
    let atk = 20 + Math.floor(i * 1.5);

    if (i > 97) {
      grade = 'SuperHacker';
      color = '#22c55e';
      catchRate = 0.05;
      points = 10000;
      hp = 3000;
      atk = 500;
    } else if (i > 90) {
      grade = 'God';
      color = '#eab308';
      catchRate = 0.1;
      points = 4000;
      hp = 1500;
      atk = 260;
    } else if (i > 70) {
      grade = 'Legendary';
      color = '#f97316';
      catchRate = 0.25;
      points = 1500;
      hp = 750;
      atk = 140;
    } else if (i > 45) {
      grade = 'Epic';
      color = '#a855f7';
      catchRate = 0.4;
      points = 800;
      hp = 450;
      atk = 85;
    } else if (i > 25) {
      grade = 'Rare';
      color = '#38bdf8';
      catchRate = 0.6;
      points = 350;
      hp = 250;
      atk = 50;
    }

    const pIdx = (i - 1) % MONSTER_NAMES_PREFIX.length;
    const sIdx = (i - 1) % MONSTER_SPECIES.length;
    const eIdx = (i - 1) % MONSTER_EMOJIS.length;

    const name = (grade === 'SuperHacker' ? '💀 [HACKER] ' : (grade === 'God' ? '👑 [GOD] ' : '')) + MONSTER_NAMES_PREFIX[pIdx] + ' ' + MONSTER_SPECIES[sIdx] + ` #${i}`;
    const emoji = (grade === 'SuperHacker' ? '💀' : (grade === 'God' ? '👑' : '')) + MONSTER_EMOJIS[eIdx];

    list.push({ id: `m_${i}`, num: i, name, emoji, grade, color, catchRate, points, hp, atk });
  }
  return list;
};

// === 🔥 엄청 쎈 몬스터 10마리 (Ultra Boss Monsters #101 ~ #110) ===
const ULTRA_BOSS_MONSTERS = [
  { id: 'b_101', num: 101, name: '🐉 [ULTRA BOSS] 종언룡 바하무트 제로', emoji: '🔥🐉👑', grade: 'UltraBoss', color: '#ff0055', catchRate: 0.02, points: 50000, hp: 10000, atk: 1500 },
  { id: 'b_102', num: 102, name: '💀 [ULTRA BOSS] 심연의 파멸신 루시퍼', emoji: '💀🔮👑', grade: 'UltraBoss', color: '#a855f7', catchRate: 0.02, points: 60000, hp: 12000, atk: 1800 },
  { id: 'b_103', num: 103, name: '⚡ [ULTRA BOSS] 제우스 오버로드 뇌전황', emoji: '⚡👑🐉', grade: 'UltraBoss', color: '#facc15', catchRate: 0.02, points: 70000, hp: 15000, atk: 2000 },
  { id: 'b_104', num: 104, name: '🌌 [ULTRA BOSS] 시공 창조신 크로노스', emoji: '🌌🦄👑', grade: 'UltraBoss', color: '#ec4899', catchRate: 0.015, points: 80000, hp: 20000, atk: 2500 },
  { id: 'b_105', num: 105, name: '☀️ [ULTRA BOSS] 태양의 절대신 아마테라스', emoji: '☀️🔥👑', grade: 'UltraBoss', color: '#f97316', catchRate: 0.015, points: 90000, hp: 25000, atk: 3000 },
  { id: 'b_106', num: 106, name: '🌊 [ULTRA BOSS] 심해의 멸망자 포세이돈', emoji: '🌊🔱👑', grade: 'UltraBoss', color: '#06b6d4', catchRate: 0.01, points: 100000, hp: 30000, atk: 3500 },
  { id: 'b_107', num: 107, name: '⚖️ [ULTRA BOSS] 명계의 징벌자 아누비스', emoji: '⚖️💀👑', grade: 'UltraBoss', color: '#38bdf8', catchRate: 0.01, points: 120000, hp: 35000, atk: 4000 },
  { id: 'b_108', num: 108, name: '👁️ [ULTRA BOSS] 전지전능 오딘 올파더', emoji: '👁️⚡👑', grade: 'UltraBoss', color: '#6366f1', catchRate: 0.01, points: 150000, hp: 40000, atk: 4500 },
  { id: 'b_109', num: 109, name: '🤖 [ULTRA BOSS] 네온 AI 종말의 해커', emoji: '🤖💀⚡', grade: 'UltraBoss', color: '#22c55e', catchRate: 0.005, points: 200000, hp: 50000, atk: 5000 },
  { id: 'b_110', num: 110, name: '📖 [ULTRA BOSS] 아카샤 세계선 파괴자', emoji: '👑📖💥', grade: 'UltraBoss', color: '#00ffcc', catchRate: 0.001, points: 500000, hp: 99999, atk: 9999 }
];

const MONSTERS_DB = [...generate100Monsters(), ...ULTRA_BOSS_MONSTERS];

export default function MonsterCatchGame() {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu');
  const [score, setScore] = useState(0);

  // 도감 110종 영구 저장
  const [caughtCollection, setCaughtCollection] = useState(() => {
    const saved = localStorage.getItem('monster_caught_collection_110');
    return saved ? JSON.parse(saved) : ['m_1', 'm_2', 'm_3'];
  });

  // 내 팀 3마리 & 상대 팀 3마리 지정 상태
  const [teamSelection, setTeamSelection] = useState(['m_1', 'm_2', 'm_3']);
  const [enemyTeamSelection, setEnemyTeamSelection] = useState(['b_101', 'b_104', 'b_110']);

  const [myTeamIndex, setMyTeamIndex] = useState(0);
  const [enemyTeamIndex, setEnemyTeamIndex] = useState(0);

  // 3대3 배틀 체력 상태
  const [myTeamHp, setMyTeamHp] = useState([100, 100, 100]);
  const [enemyTeam, setEnemyTeam] = useState([MONSTERS_DB[100], MONSTERS_DB[103], MONSTERS_DB[109]]);
  const [enemyTeamHp, setEnemyTeamHp] = useState([100, 100, 100]);
  const [battleLog, setBattleLog] = useState([]);

  useEffect(() => {
    localStorage.setItem('monster_caught_collection_110', JSON.stringify(caughtCollection));
  }, [caughtCollection]);

  // 궁극기 게이지
  const [ultGauge, setUltGauge] = useState(0);
  const [isUltActive, setIsUltActive] = useState(false);

  // Balls inventory
  const [balls, setBalls] = useState({
    pokeBall: 99,
    hyperBall: 30,
    masterBall: 10
  });
  const [selectedBall, setSelectedBall] = useState('pokeBall');

  // Modals
  const [activeModal, setActiveModal] = useState(null);
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('ALL');
  const [adminCode, setAdminCode] = useState('');
  const [catchBanner, setCatchBanner] = useState(null);

  const stateRef = useRef({
    currentMonster: null,
    targetRingRadius: 50,
    ringExpanding: true,
    ultParticles: []
  });

  // 🟢 도감에서 '내 팀 엔트리 (1번, 2번, 3번)'에 몬스터를 지정 장착하는 함수!
  const setMyTeamSlot = (slotIndex, monsterId) => {
    const newTeam = [...teamSelection];
    newTeam[slotIndex] = monsterId;
    setTeamSelection(newTeam);
    const mon = MONSTERS_DB.find((m) => m.id === monsterId);
    alert(`🟢 [내 팀 ${slotIndex + 1}번 지정 완료] ${mon ? mon.name : ''}이(가) 내 ${slotIndex + 1}번 엔트리에 장착되었습니다!`);
  };

  // 🔥 몬스터 도감에서 '내가 선택한 상대 몬스터'와 즉시 1v1 맞춤 배틀 시작!
  const startDirectDuelFromDex = (targetMonster) => {
    setActiveModal(null);

    const my1 = MONSTERS_DB.find((m) => m.id === teamSelection[0]) || MONSTERS_DB[0];
    const my2 = MONSTERS_DB.find((m) => m.id === teamSelection[1]) || MONSTERS_DB[1];
    const my3 = MONSTERS_DB.find((m) => m.id === teamSelection[2]) || MONSTERS_DB[2];

    setEnemyTeam([targetMonster, targetMonster, targetMonster]);
    setMyTeamIndex(0);
    setEnemyTeamIndex(0);

    setMyTeamHp([my1.hp, my2.hp, my3.hp]);
    setEnemyTeamHp([targetMonster.hp, targetMonster.hp, targetMonster.hp]);

    setBattleLog([`🎯 [도감 지명 대전!] 내가 직접 선택한 대전 상대: [${targetMonster.name}] 출격!`]);
    setGameState('battle');
  };

  // 🔥 엄청 쎈 몬스터 10마리 소환
  const spawnUltraBossMonster = () => {
    sfx.playBossSpawn();
    const boss = ULTRA_BOSS_MONSTERS[Math.floor(Math.random() * ULTRA_BOSS_MONSTERS.length)];
    stateRef.current.currentMonster = {
      ...boss,
      x: 320,
      y: 180,
      vx: (Math.random() - 0.5) * 5,
      vy: (Math.random() - 0.5) * 4
    };
    setGameState('playing');
    setCatchBanner({ name: `🔥 [ULTRA BOSS 출현!] ${boss.name}`, emoji: boss.emoji, color: boss.color, points: boss.points });
    setTimeout(() => setCatchBanner(null), 1800);
  };

  const spawnMonster = () => {
    const rand = Math.random() * 100;
    let pickedGrade = 'Normal';
    if (rand < 2) pickedGrade = 'UltraBoss';
    else if (rand < 6) pickedGrade = 'SuperHacker';
    else if (rand < 15) pickedGrade = 'God';
    else if (rand < 30) pickedGrade = 'Legendary';
    else if (rand < 55) pickedGrade = 'Epic';
    else if (rand < 75) pickedGrade = 'Rare';

    const eligible = MONSTERS_DB.filter((m) => m.grade === pickedGrade);
    const monster = eligible[Math.floor(Math.random() * eligible.length)] || MONSTERS_DB[0];

    stateRef.current.currentMonster = {
      ...monster,
      x: 320,
      y: 180,
      vx: (Math.random() - 0.5) * (pickedGrade === 'UltraBoss' ? 5 : 3),
      vy: (Math.random() - 0.5) * (pickedGrade === 'UltraBoss' ? 4 : 2)
    };
  };

  const startGame = () => {
    setScore(0);
    setUltGauge(0);
    spawnMonster();
    setGameState('playing');
  };

  // ⚔️ 유저가 지정한 3대3 팀 맞춤 배틀 시작
  const startCustom3v3Battle = () => {
    const my1 = MONSTERS_DB.find((m) => m.id === teamSelection[0]) || MONSTERS_DB[0];
    const my2 = MONSTERS_DB.find((m) => m.id === teamSelection[1]) || MONSTERS_DB[1];
    const my3 = MONSTERS_DB.find((m) => m.id === teamSelection[2]) || MONSTERS_DB[2];

    const e1 = MONSTERS_DB.find((m) => m.id === enemyTeamSelection[0]) || MONSTERS_DB[100];
    const e2 = MONSTERS_DB.find((m) => m.id === enemyTeamSelection[1]) || MONSTERS_DB[103];
    const e3 = MONSTERS_DB.find((m) => m.id === enemyTeamSelection[2]) || MONSTERS_DB[109];

    setEnemyTeam([e1, e2, e3]);
    setMyTeamIndex(0);
    setEnemyTeamIndex(0);

    setMyTeamHp([my1.hp, my2.hp, my3.hp]);
    setEnemyTeamHp([e1.hp, e2.hp, e3.hp]);

    setBattleLog([`⚔️ 유저 지명 3v3 맞춤 대전 개시! [내 팀 1번: ${my1.name}] VS [상대 지명 1번: ${e1.name}]`]);
    setGameState('battle');
  };

  // ⚔️ 3v3 배틀 턴 진행
  const handleBattleAttack = (isUltimate = false) => {
    if (myTeamIndex >= 3 || enemyTeamIndex >= 3) return;

    const myMon = MONSTERS_DB.find((m) => m.id === teamSelection[myTeamIndex]) || MONSTERS_DB[0];
    const enemyMon = enemyTeam[enemyTeamIndex];

    const currentMyHp = myTeamHp[myTeamIndex];
    const currentEnemyHp = enemyTeamHp[enemyTeamIndex];

    if (currentMyHp <= 0 || currentEnemyHp <= 0) return;

    sfx.playAttack();

    const myDmg = Math.round(myMon.atk * (isUltimate ? 3.0 : (0.8 + Math.random() * 0.4)));
    const nextEnemyHp = Math.max(0, currentEnemyHp - myDmg);

    const updatedEnemyHpList = [...enemyTeamHp];
    updatedEnemyHpList[enemyTeamIndex] = nextEnemyHp;
    setEnemyTeamHp(updatedEnemyHpList);

    let logMsg = `🔥 [내 ${myMon.name}]의 ${isUltimate ? '💥 ULTRA 필살기' : '공격'}! 상대 [${enemyMon.name}]에게 ${myDmg} 피해!`;

    if (nextEnemyHp <= 0) {
      if (enemyTeamIndex + 1 >= 3) {
        setBattleLog((prev) => [logMsg, `🎉 3v3 지명 맞춤 배틀 최종 승리! 지명 상대 팀을 완파했습니다! (+20,000 PTS)`, ...prev]);
        setScore((prev) => prev + 20000);
        sfx.playCatchSuccess();
        return;
      } else {
        const nextEIdx = enemyTeamIndex + 1;
        setEnemyTeamIndex(nextEIdx);
        setBattleLog((prev) => [logMsg, `💥 상대 지명 [${enemyMon.name}] 쓰러짐! 다음 지정 상대 [${enemyTeam[nextEIdx].name}] 출격!`, ...prev]);
        return;
      }
    }

    const enemyDmg = Math.round(enemyMon.atk * (0.8 + Math.random() * 0.4));
    const nextMyHp = Math.max(0, currentMyHp - enemyDmg);

    const updatedMyHpList = [...myTeamHp];
    updatedMyHpList[myTeamIndex] = nextMyHp;
    setMyTeamHp(updatedMyHpList);

    let enemyLog = `💥 [상대 ${enemyMon.name}]의 반격! 내 [${myMon.name}]에게 ${enemyDmg} 피해!`;

    if (nextMyHp <= 0) {
      if (myTeamIndex + 1 >= 3) {
        setBattleLog((prev) => [enemyLog, logMsg, `😭 내 3마리 몬스터 팀 전멸... 배틀 패배!`, ...prev]);
      } else {
        const nextMIdx = myTeamIndex + 1;
        const nextMyMon = MONSTERS_DB.find((m) => m.id === teamSelection[nextMIdx]) || MONSTERS_DB[0];
        setMyTeamIndex(nextMIdx);
        setBattleLog((prev) => [enemyLog, logMsg, `🚨 [${myMon.name}] 쓰러짐! 릴레이 교체: [${nextMyMon.name}]!`, ...prev]);
      }
    } else {
      setBattleLog((prev) => [enemyLog, logMsg, ...prev]);
    }
  };

  // 💥 전용 궁극기 포획
  const triggerUltimate = () => {
    if (ultGauge < 100) {
      alert('⚡ 전용 궁극기 게이지가 아직 100% 충전되지 않았습니다! (몬스터 포획 시 충전)');
      return;
    }

    const m = stateRef.current.currentMonster;
    if (!m) return;

    sfx.playUltimate();
    setUltGauge(0);
    setIsUltActive(true);

    for (let i = 0; i < 40; i++) {
      stateRef.current.ultParticles.push({
        x: m.x, y: m.y,
        vx: (Math.random() - 0.5) * 16, vy: (Math.random() - 0.5) * 16,
        color: m.color, size: Math.random() * 7 + 2, life: 45
      });
    }

    setScore((prev) => prev + m.points * 2);

    setCaughtCollection((prev) => {
      if (!prev.includes(m.id)) {
        const next = [...prev, m.id];
        localStorage.setItem('monster_caught_collection_110', JSON.stringify(next));
        return next;
      }
      return prev;
    });

    setCatchBanner({ name: `💥 [전용 궁극기 포획 성공] ${m.name}`, emoji: m.emoji, color: m.color, points: m.points * 2 });
    setTimeout(() => {
      setCatchBanner(null);
      setIsUltActive(false);
    }, 1500);

    spawnMonster();
  };

  // 볼 던지기 포획
  const throwBall = () => {
    if (balls[selectedBall] <= 0 && selectedBall !== 'pokeBall') {
      alert('🚨 해당 몬스터 볼의 수량이 부족합니다!');
      return;
    }

    if (selectedBall !== 'pokeBall') {
      setBalls((prev) => ({ ...prev, [selectedBall]: prev[selectedBall] - 1 }));
    }

    sfx.playThrow();

    const m = stateRef.current.currentMonster;
    if (!m) return;

    let ballMult = 1.0;
    if (selectedBall === 'hyperBall') ballMult = 2.0;
    if (selectedBall === 'masterBall') ballMult = 999.0;

    const ringRadius = stateRef.current.targetRingRadius;
    const timingBonus = ringRadius < 25 ? 1.5 : 1.0;

    const finalCatchRate = Math.min(1.0, m.catchRate * ballMult * timingBonus);

    if (Math.random() < finalCatchRate || selectedBall === 'masterBall') {
      sfx.playCatchSuccess();
      setScore((prev) => prev + m.points);

      setCaughtCollection((prev) => {
        if (!prev.includes(m.id)) {
          const next = [...prev, m.id];
          localStorage.setItem('monster_caught_collection_110', JSON.stringify(next));
          return next;
        }
        return prev;
      });

      setUltGauge((prev) => Math.min(100, prev + 25));
      setCatchBanner({ name: m.name, emoji: m.emoji, color: m.color, points: m.points });
      setTimeout(() => setCatchBanner(null), 1200);

      spawnMonster();
    } else {
      alert(`💨 ${m.name}이(가) 볼을 튕겨내고 도망쳤습니다!`);
      spawnMonster();
    }
  };

  // 관리자 코드 (110종 전체 영구 해금)
  const handleAdminCode = () => {
    const clean = adminCode.trim().toUpperCase();
    if (['ADMIN', 'GOD', '0317', '포획코드', 'BOSS', '110'].includes(clean)) {
      const allIds = MONSTERS_DB.map((m) => m.id);
      setCaughtCollection(allIds);
      localStorage.setItem('monster_caught_collection_110', JSON.stringify(allIds));
      setUltGauge(100);
      setBalls({ pokeBall: 999, hyperBall: 99, masterBall: 99 });
      sfx.playUltimate();
      alert('👑 [관리자 인증 성공!] 총 110종 몬스터 도감 100% 영구 완파 해금 완료!');
      setAdminCode('');
      setActiveModal(null);
    } else {
      alert('❌ 유효하지 않은 비밀 코드입니다.');
    }
  };

  // Main Canvas Render Loop
  useEffect(() => {
    if (gameState !== 'playing') return;
    let animId;
    const canvas = canvasRef.current;
    const ctx = canvas ? canvas.getContext('2d') : null;

    const loop = () => {
      const s = stateRef.current;
      const m = s.currentMonster;

      if (s.ringExpanding) {
        s.targetRingRadius += 0.8;
        if (s.targetRingRadius >= 55) s.ringExpanding = false;
      } else {
        s.targetRingRadius -= 0.8;
        if (s.targetRingRadius <= 15) s.ringExpanding = true;
      }

      if (m) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x < 100 || m.x > 540) m.vx = -m.vx;
        if (m.y < 80 || m.y > 280) m.vy = -m.vy;
      }

      for (let i = s.ultParticles.length - 1; i >= 0; i--) {
        const pt = s.ultParticles[i];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life--;
        if (pt.life <= 0) s.ultParticles.splice(i, 1);
      }

      if (ctx) {
        ctx.fillStyle = m && m.grade === 'UltraBoss' ? '#2e0000' : (isUltActive ? '#3b0764' : '#064e3b');
        ctx.fillRect(0, 0, 640, 360);

        ctx.fillStyle = m && m.grade === 'UltraBoss' ? '#580000' : (isUltActive ? '#581c87' : '#047857');
        for (let i = 0; i < 640; i += 60) {
          ctx.beginPath();
          ctx.arc(i + 30, 180, 45, 0, Math.PI * 2);
          ctx.fill();
        }

        s.ultParticles.forEach((pt) => {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
          ctx.fill();
        });

        if (m) {
          ctx.save();
          ctx.shadowColor = m.color;
          ctx.shadowBlur = m.grade === 'UltraBoss' ? 50 : (isUltActive ? 40 : 20);

          ctx.strokeStyle = m.color;
          ctx.lineWidth = m.grade === 'UltraBoss' ? 6 : (isUltActive ? 5 : 3);
          ctx.beginPath();
          ctx.arc(m.x, m.y, 45, 0, Math.PI * 2);
          ctx.stroke();

          ctx.strokeStyle = s.targetRingRadius < 25 ? '#22c55e' : '#facc15';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(m.x, m.y, s.targetRingRadius, 0, Math.PI * 2);
          ctx.stroke();

          ctx.font = m.grade === 'UltraBoss' ? '42px sans-serif' : '36px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(m.emoji.split(' ')[0], m.x, m.y);
          ctx.restore();

          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.fillRect(m.x - 100, m.y + 50, 200, 26);
          ctx.fillStyle = m.color;
          ctx.font = 'bold 12px sans-serif';
          ctx.fillText(`[${m.grade}] ${m.name}`, m.x, m.y + 64);
        }
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [gameState, isUltActive]);

  const currentMyBattleMon = MONSTERS_DB.find((m) => m.id === teamSelection[myTeamIndex]) || MONSTERS_DB[0];
  const currentEnemyBattleMon = enemyTeam[enemyTeamIndex] || MONSTERS_DB[1];

  const filteredCharacters = MONSTERS_DB.filter((m) => {
    if (selectedGradeFilter === 'ALL') return true;
    return m.grade === selectedGradeFilter;
  });

  return (
    <div style={{ maxWidth: '840px', margin: '0 auto', textAlign: 'center', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Header HUD */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', padding: '0 8px' }}>
        <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '900', color: '#34d399', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🐾 110종 몬스터 (내 팀 3마리 & 상대 팀 지정 맞춤 대전)
        </h2>
        <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
          🏆 스코어: <span style={{ color: '#facc15' }}>{score}</span> PTS (도감: {caughtCollection.length}/110)
        </div>
      </div>

      {/* Main Field / 3v3 Battle Screen */}
      <div style={{ position: 'relative', width: '640px', height: '360px', margin: '0 auto', borderRadius: '12px', overflow: 'hidden', border: `2px solid ${gameState === 'battle' ? '#ef4444' : '#34d399'}`, boxShadow: '0 0 25px rgba(52, 211, 153, 0.4)' }}>
        
        {/* POKEMON CATCH FIELD */}
        {gameState === 'playing' && (
          <>
            <canvas
              ref={canvasRef}
              width={640}
              height={360}
              onClick={throwBall}
              style={{ display: 'block', background: '#064e3b', cursor: 'crosshair' }}
            />
            {catchBanner && (
              <div style={{ position: 'absolute', top: '15%', left: '50%', transform: 'translateX(-50%)', fontSize: '22px', fontWeight: '900', color: catchBanner.color, textShadow: `0 0 15px ${catchBanner.color}`, animation: 'pulse 0.4s ease-out' }}>
                🎉 {catchBanner.emoji} {catchBanner.name}! (+{catchBanner.points} PTS)
              </div>
            )}
          </>
        )}

        {/* ⚔️ 3v3 TEAM BATTLE ARENA */}
        {gameState === 'battle' && (
          <div style={{ width: '100%', height: '100%', background: 'radial-gradient(circle, #1e1b4b 0%, #030712 100%)', padding: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            
            {/* 3v3 Health Bars & Team Roster */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              {/* My Team HUD */}
              <div style={{ textAlign: 'left', background: 'rgba(15, 23, 42, 0.85)', padding: '8px 14px', borderRadius: '10px', border: `1px solid ${currentMyBattleMon.color}` }}>
                <div style={{ fontSize: '13px', fontWeight: '900', color: currentMyBattleMon.color }}>
                  내 팀 [{myTeamIndex + 1}/3]: {currentMyBattleMon.name}
                </div>
                <div style={{ fontSize: '11px', color: '#cbd5e1', margin: '3px 0' }}>
                  HP: {myTeamHp[myTeamIndex]} / {currentMyBattleMon.hp} | ATK: {currentMyBattleMon.atk}
                </div>
                <div style={{ width: '140px', height: '8px', background: '#334155', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.max(0, (myTeamHp[myTeamIndex] / currentMyBattleMon.hp) * 100)}%`, background: '#22c55e' }} />
                </div>
              </div>

              <div style={{ fontSize: '22px', fontWeight: '900', color: '#ef4444' }}>⚔️ 3v3</div>

              {/* Enemy Team HUD */}
              <div style={{ textAlign: 'right', background: 'rgba(15, 23, 42, 0.85)', padding: '8px 14px', borderRadius: '10px', border: `1px solid ${currentEnemyBattleMon.color}` }}>
                <div style={{ fontSize: '13px', fontWeight: '900', color: currentEnemyBattleMon.color }}>
                  상대 팀 [{enemyTeamIndex + 1}/3]: {currentEnemyBattleMon.name}
                </div>
                <div style={{ fontSize: '11px', color: '#cbd5e1', margin: '3px 0' }}>
                  HP: {enemyTeamHp[enemyTeamIndex]} / {currentEnemyBattleMon.hp} | ATK: {currentEnemyBattleMon.atk}
                </div>
                <div style={{ width: '140px', height: '8px', background: '#334155', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.max(0, (enemyTeamHp[enemyTeamIndex] / currentEnemyBattleMon.hp) * 100)}%`, background: '#ef4444' }} />
                </div>
              </div>
            </div>

            {/* Battle Log Box */}
            <div style={{ background: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: '1px solid #334155', padding: '10px', height: '110px', overflowY: 'auto', fontSize: '11px', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '3px' }}>
              {battleLog.map((log, idx) => (
                <div key={idx} style={{ color: idx === 0 ? '#facc15' : '#cbd5e1' }}>{log}</div>
              ))}
            </div>

            {/* Battle Controls */}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button
                onClick={() => handleBattleAttack(false)}
                disabled={myTeamIndex >= 3 || enemyTeamIndex >= 3}
                style={{ padding: '10px 20px', fontSize: '14px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #ef4444, #f97316)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                ⚔️ 일반 공격
              </button>
              <button
                onClick={() => handleBattleAttack(true)}
                disabled={myTeamIndex >= 3 || enemyTeamIndex >= 3}
                style={{ padding: '10px 20px', fontSize: '14px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #c084fc, #ec4899)', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 0 15px rgba(192, 132, 252, 0.6)' }}
              >
                💥 [ULTRA 필살기]
              </button>
              <button
                onClick={() => setGameState('menu')}
                style={{ padding: '10px 16px', fontSize: '13px', fontWeight: 'bold', color: '#cbd5e1', background: '#334155', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                🚪 후퇴하기
              </button>
            </div>
          </div>
        )}

        {/* MENU SCREEN */}
        {gameState === 'menu' && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(6, 78, 59, 0.92)', backdropFilter: 'blur(8px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
            <div style={{ fontSize: '36px', marginBottom: '2px' }}>🎯⚔️</div>
            <h1 style={{ margin: '0 0 4px 0', fontSize: '22px', color: '#34d399', textShadow: '0 0 15px #34d399' }}>내가 지명하는 3v3 맞춤 배틀 아레나</h1>
            
            {/* 3대3 내 팀 & 상대 팀 지정 Selectors */}
            <div style={{ background: 'rgba(15, 23, 42, 0.85)', border: '1px solid #34d399', borderRadius: '10px', padding: '10px 14px', marginBottom: '12px', maxWidth: '600px', width: '100%' }}>
              
              {/* 1) 내 팀 3마리 지정 */}
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#34d399', marginBottom: '4px', textAlign: 'left' }}>
                🟢 내 아군 몬스터 팀 (도감 전체 110종에서 3마리 선택):
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                {[0, 1, 2].map((slotIdx) => (
                  <select
                    key={`my_${slotIdx}`}
                    value={teamSelection[slotIdx]}
                    onChange={(e) => {
                      const newTeam = [...teamSelection];
                      newTeam[slotIdx] = e.target.value;
                      setTeamSelection(newTeam);
                    }}
                    style={{ padding: '3px 5px', fontSize: '10px', borderRadius: '4px', border: '1px solid #34d399', background: '#1e293b', color: '#ffffff', fontWeight: 'bold' }}
                  >
                    {MONSTERS_DB.map((m) => (
                      <option key={m.id} value={m.id}>#{m.num} [{m.grade}] {m.name}</option>
                    ))}
                  </select>
                ))}
              </div>

              {/* 2) 상대 대전 몬스터 팀 3마리 지정 */}
              <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#ef4444', marginBottom: '4px', textAlign: 'left' }}>
                🔴 상대 대전 몬스터 팀 지정 (도감 110종 전체 중 선택):
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px' }}>
                {[0, 1, 2].map((slotIdx) => (
                  <select
                    key={`enemy_${slotIdx}`}
                    value={enemyTeamSelection[slotIdx]}
                    onChange={(e) => {
                      const newTeam = [...enemyTeamSelection];
                      newTeam[slotIdx] = e.target.value;
                      setEnemyTeamSelection(newTeam);
                    }}
                    style={{ padding: '3px 5px', fontSize: '10px', borderRadius: '4px', border: '1px solid #ef4444', background: '#1e293b', color: '#fca5a5', fontWeight: 'bold' }}
                  >
                    {MONSTERS_DB.map((m) => (
                      <option key={m.id} value={m.id}>#{m.num} [{m.grade}] {m.name}</option>
                    ))}
                  </select>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                onClick={startCustom3v3Battle}
                style={{ padding: '11px 22px', fontSize: '14px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #ef4444, #f97316)', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 0 20px rgba(239, 68, 68, 0.7)' }}
              >
                ⚔️ 지정 3v3 대전 개시!
              </button>
              <button
                onClick={spawnUltraBossMonster}
                style={{ padding: '11px 16px', fontSize: '13px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #7c3aed, #c084fc)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                🔥 엄청 쎈 몬스터 소환
              </button>
              <button
                onClick={startGame}
                style={{ padding: '11px 16px', fontSize: '13px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #10b981, #059669)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                🔴 필드 포획 출동
              </button>
              <button
                onClick={() => setActiveModal('dex')}
                style={{ padding: '11px 14px', fontSize: '12px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #facc15, #f59e0b)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
              >
                📜 도감에서 내 팀/상대 팀 장착 ({caughtCollection.length}/110)
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls & Ultimate Skill Bar */}
      {gameState === 'playing' && (
        <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#0f172a', padding: '10px 20px', borderRadius: '10px', border: '1px solid #c084fc', width: '100%', maxWidth: '640px' }}>
            <span style={{ fontWeight: '900', color: '#c084fc', fontSize: '14px' }}>
              💥 전용 궁극기:
            </span>
            <div style={{ flex: 1, height: '12px', background: '#1e293b', borderRadius: '6px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.2)' }}>
              <div style={{ height: '100%', width: `${ultGauge}%`, background: 'linear-gradient(90deg, #c084fc, #ec4899)', transition: 'width 0.2s linear' }} />
            </div>
            <button
              onClick={triggerUltimate}
              style={{
                padding: '8px 20px',
                fontSize: '14px',
                fontWeight: '900',
                color: '#ffffff',
                background: ultGauge >= 100 ? 'linear-gradient(135deg, #c084fc, #ec4899)' : '#334155',
                border: 'none',
                borderRadius: '8px',
                cursor: ultGauge >= 100 ? 'pointer' : 'not-allowed',
                boxShadow: ultGauge >= 100 ? '0 0 20px rgba(192, 132, 252, 0.8)' : 'none'
              }}
            >
              {ultGauge >= 100 ? '💥 [궁극기] 오버드라이브 발동!' : `충전 중 (${ultGauge}%)`}
            </button>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#cbd5e1' }}>🔴 던질 볼 선택:</span>
            {[
              { id: 'pokeBall', name: '🔴 노말볼 (∞)', color: '#ef4444' },
              { id: 'hyperBall', name: `🟡 하이퍼볼 (${balls.hyperBall})`, color: '#facc15' },
              { id: 'masterBall', name: `🟣 마스터볼 (${balls.masterBall})`, color: '#c084fc' }
            ].map((b) => (
              <button
                key={b.id}
                onClick={() => setSelectedBall(b.id)}
                style={{
                  padding: '8px 16px',
                  fontSize: '13px',
                  fontWeight: '900',
                  borderRadius: '8px',
                  border: selectedBall === b.id ? `2px solid ${b.color}` : '1px solid #334155',
                  background: selectedBall === b.id ? '#1e293b' : '#0f172a',
                  color: b.color,
                  cursor: 'pointer'
                }}
              >
                {b.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 📜 도감에서 내 팀 1, 2, 3번 지정 및 상대 팀 지정 모달 */}
      {activeModal === 'dex' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.85)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#0f172a', border: '2px solid #34d399', borderRadius: '16px', padding: '24px', maxWidth: '840px', width: '100%', maxHeight: '88vh', overflowY: 'auto', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, color: '#34d399', fontSize: '20px', fontWeight: '900' }}>
                📜 몬스터 도감 (내 팀 1, 2, 3번 지정 & 상대 지정)
              </h3>
              <button onClick={() => setActiveModal(null)} style={{ background: 'none', border: 'none', color: '#ef4444', fontSize: '22px', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
            </div>

            {/* Filter Bar */}
            <div style={{ display: 'flex', gap: '6px', marginBottom: '14px', flexWrap: 'wrap' }}>
              {['ALL', 'Normal', 'Rare', 'Epic', 'Legendary', 'God', 'SuperHacker', 'UltraBoss'].map((g) => (
                <button
                  key={g}
                  onClick={() => setSelectedGradeFilter(g)}
                  style={{
                    padding: '6px 12px',
                    fontSize: '11px',
                    fontWeight: '900',
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: g === 'UltraBoss' ? '#ff0055' : (g === 'SuperHacker' ? '#22c55e' : (g === 'God' ? '#eab308' : (g === 'Legendary' ? '#f97316' : (g === 'Epic' ? '#a855f7' : (g === 'Rare' ? '#38bdf8' : '#94a3b8'))))),
                    background: selectedGradeFilter === g ? '#34d399' : '#1e293b',
                    color: selectedGradeFilter === g ? '#000000' : '#ffffff',
                    cursor: 'pointer'
                  }}
                >
                  {g === 'UltraBoss' ? '🔥 ULTRA (10)' : g}
                </button>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: '10px' }}>
              {filteredCharacters.map((m) => {
                const isMy1 = teamSelection[0] === m.id;
                const isMy2 = teamSelection[1] === m.id;
                const isMy3 = teamSelection[2] === m.id;
                const isMyTeamMember = isMy1 || isMy2 || isMy3;

                return (
                  <div
                    key={m.id}
                    style={{
                      background: isMyTeamMember ? 'rgba(34, 197, 94, 0.15)' : '#1e293b',
                      border: `2px solid ${isMyTeamMember ? '#22c55e' : m.color}`,
                      borderRadius: '8px',
                      padding: '10px',
                      textAlign: 'center',
                      position: 'relative'
                    }}
                  >
                    <div style={{ fontSize: '24px', marginBottom: '2px' }}>{m.emoji.split(' ')[0]}</div>
                    <div style={{ fontSize: '11px', fontWeight: '900', color: m.color }}>
                      {m.name}
                    </div>
                    <div style={{ fontSize: '9px', color: '#cbd5e1', margin: '4px 0' }}>
                      [{m.grade}] HP:{m.hp} | ATK:{m.atk}
                    </div>

                    {/* 🟢 내 팀 1, 2, 3번 지정 버튼 그룹 */}
                    <div style={{ display: 'flex', gap: '3px', marginTop: '6px', justifyContent: 'center' }}>
                      <button
                        onClick={() => setMyTeamSlot(0, m.id)}
                        style={{ padding: '3px 5px', fontSize: '9px', fontWeight: '900', color: '#ffffff', background: isMy1 ? '#22c55e' : '#334155', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        {isMy1 ? '내1번(V)' : '내1번'}
                      </button>
                      <button
                        onClick={() => setMyTeamSlot(1, m.id)}
                        style={{ padding: '3px 5px', fontSize: '9px', fontWeight: '900', color: '#ffffff', background: isMy2 ? '#22c55e' : '#334155', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        {isMy2 ? '내2번(V)' : '내2번'}
                      </button>
                      <button
                        onClick={() => setMyTeamSlot(3, m.id)}
                        style={{ padding: '3px 5px', fontSize: '9px', fontWeight: '900', color: '#ffffff', background: isMy3 ? '#22c55e' : '#334155', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                      >
                        {isMy3 ? '내3번(V)' : '내3번'}
                      </button>
                    </div>

                    {/* 🎯 상대 대전자로 지명 버튼 */}
                    <button
                      onClick={() => startDirectDuelFromDex(m)}
                      style={{
                        width: '100%',
                        padding: '4px 0',
                        fontSize: '10px',
                        fontWeight: '900',
                        color: '#ffffff',
                        background: 'linear-gradient(135deg, #ef4444, #f97316)',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        marginTop: '5px'
                      }}
                    >
                      ⚔️ 이 상대와 대전
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 🔑 관리자 코드 입력 모달 */}
      {activeModal === 'admin' && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(3, 7, 18, 0.85)', backdropFilter: 'blur(8px)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ background: '#0f172a', border: '2px solid #38bdf8', borderRadius: '16px', padding: '24px', maxWidth: '420px', width: '100%', textAlign: 'center' }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#38bdf8', fontSize: '20px', fontWeight: '900' }}>
              🔑 관리자 비밀 코드 입력
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
              코드 입력 시 110종 전체 영구 해금 및 마스터볼 주입!
            </p>
            <input
              type="text"
              placeholder="비밀 코드 입력 (예: ADMIN, GOD, 110)"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              style={{ width: '100%', padding: '12px', fontSize: '14px', borderRadius: '8px', border: '1px solid #38bdf8', background: '#1e293b', color: '#ffffff', marginBottom: '16px', boxSizing: 'border-box' }}
            />
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
              <button onClick={handleAdminCode} style={{ padding: '10px 24px', fontSize: '14px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #38bdf8, #818cf8)', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                ✅ 승인 적용
              </button>
              <button onClick={() => setActiveModal(null)} style={{ padding: '10px 18px', fontSize: '14px', fontWeight: 'bold', color: '#cbd5e1', background: '#334155', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                취소
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
