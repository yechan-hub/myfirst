import React, { useState, useEffect, useRef } from 'react';

// === Synthesized Sound Manager for Cyber Survivor ===
class SurvivorAudio {
  constructor() {
    this.ctx = null;
  }
  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    } catch (e) {
      console.warn('Audio init failed', e);
    }
  }
  playLaser() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(900, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, this.ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch (e) {}
  }
  playLightning() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.15);
    } catch (e) {}
  }
  playMegaShot() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(400, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.25);
      gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.25);
    } catch (e) {}
  }
  playExplosion() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(120, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {}
  }
  playGem() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, this.ctx.currentTime);
      osc.frequency.setValueAtTime(1200, this.ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.1);
    } catch (e) {}
  }
  playLevelUp() {
    if (!this.ctx) return;
    try {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, this.ctx.currentTime + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + i * 0.08 + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(this.ctx.currentTime + i * 0.08);
        osc.stop(this.ctx.currentTime + i * 0.08 + 0.2);
      });
    } catch (e) {}
  }
  playGachaSound() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(400, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(1400, this.ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch (e) {}
  }
  playBossSiren() {
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.linearRampToValueAtTime(600, this.ctx.currentTime + 0.4);
      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.5);
    } catch (e) {}
  }
}

const audio = new SurvivorAudio();

// === ALL 30 HERO CHARACTERS WITH UNIQUE SPECIAL MECHANICS ===
const ALL_CHARACTERS = [
  // --- 👑 GOD SUPREME & OMNIPOTENT CLASS (17 CHARACTERS) ---
  {
    id: 'god_hand_supreme',
    name: '👊 [GOD SUPREME #5] 천하무적 신의 손 갓핸드',
    grade: 'OMNIPOTENT',
    color: '#eab308',
    specialSkill: '👊 0.05초 억 단위 갓 펀치 충격파 & 거대 갓 핸드 궤도 결계',
    desc: '신을 압도하는 절대 주먹: 0.05초마다 32연발 3억 데미지 황금 갓 펀치 충격파 난사 & 상시 무적',
    baseHp: 1000000,
    baseSpeed: 9.5,
    starterWeapon: 'laser'
  },
  {
    id: 'god_soul_blade',
    name: '⚔️ [GOD SUPREME #4] 무한의 성검주 소울 블레이드',
    grade: 'OMNIPOTENT',
    color: '#00ffcc',
    specialSkill: '⚔️ 72개 무한 성검 회전 결계 & 0.08초 억 단위 신성 검기 파동',
    desc: '블랙홀 미사용 초월 수호 검성: 72개의 신성 회전 성검 & 0.08초마다 2.5억 갓 검기 360도 사격',
    baseHp: 1000000,
    baseSpeed: 9.5,
    starterWeapon: 'blades'
  },
  {
    id: 'god_apocalypse',
    name: '👑 [GOD SUPREME #1] 파멸의 절대 신 아포칼립스',
    grade: 'OMNIPOTENT',
    color: '#ff0055',
    specialSkill: '💥 영구 무적 결계 & 0.1초 억 단위 화면 전멸 파동',
    desc: '아예 못 깨는 맵 클리어 전용: 절대 피격 불가능 결계 + 초당 2억 데미지 전멸파 발사',
    baseHp: 1000000,
    baseSpeed: 9.0,
    starterWeapon: 'blackhole'
  },
  {
    id: 'god_bahamut_supreme',
    name: '👑 [GOD SUPREME #2] 종언의 성룡 바하무트 갓',
    grade: 'OMNIPOTENT',
    color: '#f59e0b',
    specialSkill: '🐉 몬스터 탄막 전부 아군 블랙홀로 반사 & 360도 갓 브레스',
    desc: '적의 탄막을 반사해 블랙홀 폭격으로 전환하며 360도 무한 갓 브레스 난사',
    baseHp: 800000,
    baseSpeed: 8.5,
    starterWeapon: 'blackhole'
  },
  {
    id: 'god_chronos_supreme',
    name: '👑 [GOD SUPREME #3] 시공간의 절대신 크로노스 갓',
    grade: 'OMNIPOTENT',
    color: '#00f0ff',
    specialSkill: '⏱️ 전장 적/보스 영구 정지 (시간 완벽 멈춤) & 1억 체력 흡수',
    desc: '모든 적과 보스의 움직임과 사격을 영구 멈추고 0.1초마다 1.5억 데미지 강타',
    baseHp: 800000,
    baseSpeed: 8.5,
    starterWeapon: 'laser'
  },
  {
    id: 'omnipotent_blackhole_king',
    name: '👑 [OMNIPOTENT] 블랙홀의 제왕 싱귤래리티 갓',
    grade: 'OMNIPOTENT',
    color: '#c084fc',
    specialSkill: '🌌 0.05초마다 25억 데미지 블랙홀 구체 24방향 무한 폭격 & 상시 무적',
    desc: '24방향 초고속 25억 데미지 블랙홀 폭풍 난사 & 적 탄막 무효화 결계',
    baseHp: 1000000,
    baseSpeed: 9.0,
    starterWeapon: 'blackhole'
  },
  {
    id: 'omnipotent_primus',
    name: '👑 [OMNIPOTENT] 오메가 신 프라이머스 갓',
    grade: 'OMNIPOTENT',
    color: '#eab308',
    specialSkill: '⏱ 0.05초마다 전장 시간 정지 & 50억 신성 파동 전멸',
    desc: '모든 몬스터 멈춤 + 초당 50억 데미지 신성 파동 작열',
    baseHp: 1000000,
    baseSpeed: 9.0,
    starterWeapon: 'blackhole'
  },
  {
    id: 'cosmic_zero',
    name: '🌌 [COSMIC #1] 창조신 제로 갓',
    grade: 'COSMIC',
    color: '#ff00ff',
    specialSkill: '🌌 0.05초마다 32방향 20억 창조 초월 마도포 난사',
    desc: '32방향 20억 데미지 초월 마도포 폭풍 사격 & 상시 무적',
    baseHp: 1000000,
    baseSpeed: 8.8,
    starterWeapon: 'blackhole'
  },
  {
    id: 'cosmic_bahamut',
    name: '🐉 [COSMIC #2] 종언룡 바하무트 인피니티 갓',
    grade: 'COSMIC',
    color: '#ef4444',
    specialSkill: '🔥 0.05초마다 30억 화면 전역 멸망 화룡 브레스',
    desc: '화면 전역 초당 30억 데미지 화염 지속 융단 태우기',
    baseHp: 1000000,
    baseSpeed: 8.8,
    starterWeapon: 'missile'
  },
  {
    id: 'cosmic_thor',
    name: '⚡ [COSMIC #3] 뇌신 토르 프라임 갓',
    grade: 'COSMIC',
    color: '#3b82f6',
    specialSkill: '🌩️ 0.05초마다 전장 모든 몬스터 25억 기가볼트 낙뢰',
    desc: '화면 내 모든 몬스터 25억 데미지 감전 파멸 작열',
    baseHp: 1000000,
    baseSpeed: 9.0,
    starterWeapon: 'lightning'
  },
  {
    id: 'cosmic_hades',
    name: '💀 [COSMIC #4] 명계의 사신 하데스 갓',
    grade: 'COSMIC',
    color: '#a855f7',
    specialSkill: '💀 0.05초마다 20억 명계 사신 전멸 낫 폭격',
    desc: '화면 전체 20억 데미지 사신 영혼 낫 난무',
    baseHp: 1000000,
    baseSpeed: 8.5,
    starterWeapon: 'blackhole'
  },
  {
    id: 'cosmic_apollon',
    name: '☀️ [COSMIC #5] 태초의 노바 아폴론 갓',
    grade: 'COSMIC',
    color: '#f59e0b',
    specialSkill: '☀️ 0.05초마다 35억 태양 초신성 노바 펄스 폭발',
    desc: '35억 데미지 초신성 태양 펄스 무한 폭발',
    baseHp: 1000000,
    baseSpeed: 8.8,
    starterWeapon: 'laser'
  },
  {
    id: 'cosmic_eclipse',
    name: '⚔️ [COSMIC #6] 종말의 듀얼 검성 이클립스 갓',
    grade: 'COSMIC',
    color: '#ec4899',
    specialSkill: '⚔️ 0.05초마다 36개 28억 환영 분신 대검 칼날 난무',
    desc: '36개 분신 대검 28억 데미지 360도 도륙 난사',
    baseHp: 1000000,
    baseSpeed: 9.2,
    starterWeapon: 'blades'
  },
  {
    id: 'cosmic_chronos',
    name: '⏱️ [COSMIC #7] 시공간 제어자 크로노스 갓',
    grade: 'COSMIC',
    color: '#06b6d4',
    specialSkill: '⏱️ 5단계 확장 시간역행 민트원 (180px ➔ 460px) & 탄막 소멸',
    desc: '모든 적의 진격과 사격을 완벽 정지시키고 민트원에서 억 단위 체력 해체',
    baseHp: 1000000,
    baseSpeed: 8.8,
    starterWeapon: 'lightning'
  },
  {
    id: 'cosmic_arc_bomber',
    name: '💣 [COSMIC #8] 차원 폭격기 아크 갓',
    grade: 'COSMIC',
    color: '#10b981',
    specialSkill: '💣 0.05초마다 40발 20억 유도 미사일 융단 폭격',
    desc: '20억 데미지 갓 유도 미사일 폭격 소나기',
    baseHp: 1000000,
    baseSpeed: 8.6,
    starterWeapon: 'missile'
  },
  {
    id: 'cosmic_aegis',
    name: '🛡️ [COSMIC #9] 절대의 영원 장벽 이지스 갓',
    grade: 'COSMIC',
    color: '#facc15',
    specialSkill: '🛡️ 0.05초마다 40억 이지스 성벽 반사 파동 & 무적',
    desc: '40억 데미지 반사 성벽 충격파 무한 작열',
    baseHp: 1000000,
    baseSpeed: 8.5,
    starterWeapon: 'blades'
  },
  {
    id: 'cosmic_quantum',
    name: '🤖 [COSMIC #10] 퀀텀 사이버 갓',
    grade: 'COSMIC',
    color: '#00ffcc',
    specialSkill: '💻 0.05초마다 30억 해킹 결빙 & 100배 골드 드롭',
    desc: '적 해킹 멈춤 + 30억 데미지 해체 파동',
    baseHp: 1000000,
    baseSpeed: 9.0,
    starterWeapon: 'laser'
  },
  {
    id: 'god_asura',
    name: '🔴 [GOD] 태초의 아수라',
    grade: 'God',
    color: '#ff0055',
    specialSkill: '⚔️ 6방향 혈풍 회전검 지속 난무 & 5억 데미지 도륙',
    desc: '혈풍 검격 회전 사방 도륙',
    baseHp: 500000,
    baseSpeed: 7.2,
    starterWeapon: 'blades'
  },
  {
    id: 'god_knight',
    name: '⚔️ [GOD] 이클립스 블레이드',
    grade: 'God',
    color: '#f59e0b',
    specialSkill: '🛡️ 피격 시 무적 카운터 폭발 파동 & 5억 검기',
    desc: '카운터 반사 폭발',
    baseHp: 500000,
    baseSpeed: 7.0,
    starterWeapon: 'blades'
  },
  {
    id: 'sun_god_ra',
    name: '☀️ [GOD] 태양신 라',
    grade: 'God',
    color: '#eab308',
    specialSkill: '🔥 플레이어 주변 태양 오라 적 자동 연소 & 5억 태양 펄스',
    desc: '태양 화염 자동 화상',
    baseHp: 500000,
    baseSpeed: 6.8,
    starterWeapon: 'laser'
  },
  {
    id: 'dragon_master',
    name: '🐉 [전설] 릴레이 드래곤',
    grade: 'Legendary',
    color: '#ec4899',
    specialSkill: '🐉 유도 화룡 탄환 사격 & HP 자생 (3억 데미지)',
    desc: '유도 화룡 사격',
    baseHp: 300000,
    baseSpeed: 6.5,
    starterWeapon: 'missile'
  },
  {
    id: 'titan_golem',
    name: '🗿 [전설] 타이탄 골렘',
    grade: 'Legendary',
    color: '#10b981',
    specialSkill: '🛡️ HP +300% & 피격 지점 땅울림 가시 생성 (3억 데미지)',
    desc: '대지 가시 반사',
    baseHp: 800000,
    baseSpeed: 5.8,
    starterWeapon: 'missile'
  },
  {
    id: 'zeus_thunder',
    name: '⚡ [전설] 제우스 번개신',
    grade: 'Legendary',
    color: '#60a5fa',
    specialSkill: '🌩️ 적 공격 시 뇌전 체인 전격 튕김 (3억 데미지)',
    desc: '무한 번개 튕기기',
    baseHp: 300000,
    baseSpeed: 6.7,
    starterWeapon: 'lightning'
  },
  {
    id: 'lightning_sorcerer',
    name: '⚡ [에픽] 라이트닝 소서러',
    grade: 'Epic',
    color: '#3b82f6',
    specialSkill: '🌩️ 번개 스킬 공격 범위 +100% & 1억 데미지',
    desc: '뇌전 범위 2배',
    baseHp: 200000,
    baseSpeed: 6.5,
    starterWeapon: 'lightning'
  },
  {
    id: 'shadow_assassin',
    name: '🥷 [에픽] 그림자 어쌔신',
    grade: 'Epic',
    color: '#a855f7',
    specialSkill: '🗡️ 이동속도 +60% & 암살 검기 잔영 생성 (1억 데미지)',
    desc: '이동 잔영 암살 검기',
    baseHp: 200000,
    baseSpeed: 7.8,
    starterWeapon: 'laser'
  },
  {
    id: 'frost_queen',
    name: '🧊 [에픽] 프로스트 퀸',
    grade: 'Epic',
    color: '#38bdf8',
    specialSkill: '❄️ 주변 적 이동속도 -80% 강제 둔화 오라 & 1억 얼음파',
    desc: '절대 얼음 결빙 오라',
    baseHp: 200000,
    baseSpeed: 6.4,
    starterWeapon: 'lightning'
  },
  {
    id: 'headshooter',
    name: '🎯 [에픽] 스나이퍼 헤드슈터',
    grade: 'Epic',
    color: '#f97316',
    specialSkill: '🎯 적과의 거리가 멀어질수록 피해량 최대 10배 증폭',
    desc: '초장거리 10배 헤드샷',
    baseHp: 200000,
    baseSpeed: 6.6,
    starterWeapon: 'laser'
  },
  {
    id: 'wind_hunter',
    name: '🏹 [레어] 윈드 헌터',
    grade: 'Rare',
    color: '#06b6d4',
    specialSkill: '🏹 관통 화살 & 아이템 흡수 자성 범위 3배',
    desc: '슈퍼 자성 바람 사격',
    baseHp: 150000,
    baseSpeed: 6.8,
    starterWeapon: 'laser'
  },
  {
    id: 'ice_mage',
    name: '❄️ [레어] 아이스 메이지',
    grade: 'Rare',
    color: '#60a5fa',
    specialSkill: '🧊 얼음 구체 사격 100% 적 1초 빙결 정지',
    desc: '빙결 구체',
    baseHp: 140000,
    baseSpeed: 6.3,
    starterWeapon: 'lightning'
  },
  {
    id: 'paladin',
    name: '🛡️ [레어] 성기사 팔라딘',
    grade: 'Rare',
    color: '#facc15',
    specialSkill: '🛡️ 5초마다 10,000 HP 신성 보호막 자동 생성',
    desc: '신성 쉴드',
    baseHp: 250000,
    baseSpeed: 6.2,
    starterWeapon: 'blades'
  },
  {
    id: 'bomber',
    name: '💣 [레어] 폭파 전문가',
    grade: 'Rare',
    color: '#ef4444',
    specialSkill: '💣 적 처치 시 100% 시체 연쇄 유도 미사일 발사',
    desc: '시체 폭파 유도탄',
    baseHp: 140000,
    baseSpeed: 6.5,
    starterWeapon: 'missile'
  },
  {
    id: 'novice',
    name: '🟢 [노멀] 신입 모험가',
    grade: 'Normal',
    color: '#94a3b8',
    specialSkill: '✨ 레이저 발사 속도 +50%',
    desc: '모험가 레이저 연사',
    baseHp: 100000,
    baseSpeed: 6.0,
    starterWeapon: 'laser'
  },
  {
    id: 'pet_tamer',
    name: '🐾 [노멀] 펫 테이머',
    grade: 'Normal',
    color: '#a3e635',
    specialSkill: '🐾 플레이어 옆에서 독립 사격하는 2마리 드론 펫',
    desc: '쌍둥이 지원 펫 사격',
    baseHp: 120000,
    baseSpeed: 6.2,
    starterWeapon: 'drone'
  },
  {
    id: 'cat_fighter',
    name: '🐱 [노멀] 냥냥 파이터',
    grade: 'Normal',
    color: '#f472b6',
    specialSkill: '🐾 회피율 +50% & 냥냥 펀치 근접 가시 반사',
    desc: '민첩 회피 냥냥 펀치',
    baseHp: 130000,
    baseSpeed: 6.5,
    starterWeapon: 'blades'
  }
];

// === Special Item Shop Items (아이템 상점) ===
const SHOP_ITEMS = [
  {
    id: 'heaven_fever_wings',
    name: '☁️ [특수] 하늘 천상 피버 날개',
    desc: '구매 1개 당 1회 사용권! 게임 중 [F키] 또는 [HUD 피버 버튼] 누르면 하늘로 올라가 10초 동안 천상 피버타임 (10배 골드 & 무한 무적 & 황금 보석 소나기)!',
    price: 3000,
    icon: '☁️'
  },
  {
    id: 'full_heal_potion',
    name: '❤️ [특수] 완부 생명 포션',
    desc: '게임 시작 시 피격 체력 100% 즉시 완충 & 최대 체력 +1,000 회복',
    price: 1000,
    icon: '❤️'
  },
  {
    id: 'mega_magnet_stone',
    name: '🧲 [특수] 전장 황금 자성석',
    desc: '전장의 모든 보석과 골드를 플레이어에게 영구 자동 끌어당김',
    price: 1500,
    icon: '🧲'
  },
  {
    id: 'god_invincible_shield',
    name: '🛡️ [특수] 신성 무적 장막',
    desc: '게임 시작 시 30초 동안 완벽한 피격 무적 방어막 가동',
    price: 2000,
    icon: '🛡️'
  }
];

// === 6 Distinct Battle Stages / Maps ===
const MAPS = [
  {
    id: 'cyber_metro',
    name: '🌌 사이버 네온 메트로',
    desc: '기본 사이버 공간 맵 (적당한 몬스터 리젠)',
    difficulty: 'Normal',
    bgColor: '#090d16',
    gridColor: '#1e293b',
    enemyHpMult: 1.0,
    spawnMult: 1.0,
    rewardMult: 1.0
  },
  {
    id: 'abyss_realm',
    name: '🌋 멸망의 용암 심연 (ABYSS GOD REALM)',
    desc: '🔥 [극악 난이도 ⭐⭐⭐⭐⭐] 몬스터 HP/속도 4배! 15초마다 용암 운석 폭격 & 탄막 난사!',
    difficulty: 'ULTRA HARD',
    bgColor: '#1c0505',
    gridColor: '#7f1d1d',
    enemyHpMult: 4.0,
    spawnMult: 3.5,
    rewardMult: 5.0
  },
  {
    id: 'boss_raid',
    name: '👑 태초의 신전 (COSMIC BOSS RAID)',
    desc: '💀 [보스 무한 레이드 ⭐⭐⭐⭐⭐⭐] 10마리의 울트라 보스가 동시 스폰되는 최후 전장!',
    difficulty: 'HELL BOSS RAID',
    bgColor: '#170626',
    gridColor: '#581c87',
    enemyHpMult: 6.0,
    spawnMult: 2.0,
    rewardMult: 10.0
  },
  {
    id: 'impossible_void',
    name: '💀 절대 불가침 멸망의 보이드 (IMPOSSIBLE HELL)',
    desc: '☠️ [아예 못 깨는 클리어 불가능 맵 ♾️] 몬스터 HP 500배! 1초마다 보스 무한 리젠 + 화면을 뒤덮는 360도 전방위 멸망 탄막 세례!',
    difficulty: 'IMPOSSIBLE 💀',
    bgColor: '#05010a',
    gridColor: '#581c87',
    enemyHpMult: 500.0,
    spawnMult: 20.0,
    rewardMult: 1000.0
  },
  {
    id: 'chronos_god_realm',
    name: '⏱️ 시공간 붕괴 멸신전 (CHRONOS GOD REALM)',
    desc: '⚡ [크로노스 전용 최강 사기 맵 ♾️⚡] 몬스터 HP 1,000,000배! 0.5초마다 시간왜곡 갓슬레이어 100마리 폭격 + 1,000,000배 보상!',
    difficulty: 'CHRONOS GOD ⚡',
    bgColor: '#01121d',
    gridColor: '#00ffcc',
    enemyHpMult: 1000000.0,
    spawnMult: 40.0,
    rewardMult: 1000000.0
  },
  {
    id: 'omega_extinction',
    name: '☠️ 9999억 멸망의 흑화 시공간 붕괴 (OMEGA EXTINCTION)',
    desc: '🔥 [극강 극악 멸망 맵 ☠️⭐⭐⭐⭐⭐⭐⭐⭐] 몬스터 HP 1,000,000,000배(10억배)! 0.05초마다 갓슬레이어 300마리 폭격 + 64방향 멸망 탄막 난사!',
    difficulty: 'OMEGA EXTINCTION ☠️🔥',
    bgColor: '#0f0204',
    gridColor: '#ff0055',
    enemyHpMult: 1000000000.0,
    spawnMult: 100.0,
    rewardMult: 1000000000.0
  }
];

// === Available Skill Upgrade Pool ===
const WEAPON_POOL = [
  { id: 'time_reversal_expand', name: '⏱️ 시간역행 민트원 5단계 확장', desc: '시간역행 민트원 영역 반경을 (180px ➔ 460px) 5단계로 대폭 확장하고 적 도트 피해 폭증!', icon: '⏱️' },
  { id: 'laser', name: '⚡ 플라즈마 레이저', desc: '고속 관통 레이저 8방향 연속 자동사격', icon: '⚡' },
  { id: 'blades', name: '⚔️ 회전 에너지 블레이드', desc: '캐릭터 주위를 회전하는 8개 에너지 수호 가시검 소환', icon: '⚔️' },
  { id: 'missile', name: '💣 갓 폭격 미사일', desc: '적 집결 지역에 광범위 미사일 융단 폭격 투하', icon: '💣' },
  { id: 'lightning', name: '🌩️ 연쇄 체인 번개', desc: '화면 안의 모든 적들을 튕기며 감전시키는 뇌전 스트라이크', icon: '🌩️' },
  { id: 'blackhole', name: '🌌 차원 블랙홀', desc: '적들을 한 곳으로 흡수하며 으스러뜨리는 은은한 차원 블랙홀', icon: '🌌' },
  { id: 'drone', name: '👾 사격 해킹 드론', desc: '주변을 회전하며 자동 지원 사격 부유 드론', icon: '👾' },
  { id: 'shield', name: '🛡️ 이지스 차원 방패', desc: '탄막을 밀쳐내고 충돌하는 적을 밀어내는 에너지 쉴드 궤도 소환', icon: '🛡️' },
  { id: 'flamethrower', name: '🔥 나팜 화염 포격', desc: '주변 몬스터를 태워버리는 불바다 지속 나팜 화염 방사', icon: '🔥' },
  { id: 'frost_nova', name: '❄️ 절대영도 빙결 노바', desc: '주기적으로 빙결 파동을 일으켜 화면 적 동결 둔화', icon: '❄️' },
  { id: 'meteor', name: '☄️ 신성 메테오 시공 폭격', desc: '하늘에서 메테오 운석이 떨어져 거대 반경 대폭발', icon: '☄️' },
  { id: 'holy_light', name: '☀️ 신성 심판의 빛', desc: '빛의 기둥이 내려와 화면 내 적 즉사 강타 & HP 회복', icon: '☀️' },
  { id: 'stat_atk', name: '💪 공격력 극대화 (+50%)', desc: '모든 무기 및 스킬 피해량 +50% 파격 증폭', icon: '💪', isPassive: true },
  { id: 'stat_speed', name: '👟 이동 속도 극대화 (+30%)', desc: '캐릭터 기동 속도 +30% 기민 증폭', icon: '👟', isPassive: true },
  { id: 'stat_hp', name: '❤️ 최대 체력 증강 & 완충', desc: '최대 체력 +500 증가 & 피격 손실 완전 회복', icon: '❤️', isPassive: true },
  { id: 'stat_magnet', name: '🧲 슈퍼 메가 자성 3배', desc: '전장의 모든 보석과 골드를 흡수하는 3배 범위 자성', icon: '🧲', isPassive: true },
  { id: 'stat_crit', name: '🎯 크리티컬 치명타 (+50%)', desc: '치명타 발동 확률 +50% & 피해량 2배 증폭', icon: '🎯', isPassive: true },
  { id: 'stat_vampire', name: '🩸 흡혈 룬마도 결계', desc: '적 처치 시 및 타격 시 체력 흡혈 마도 결계', icon: '🩸', isPassive: true },
  { id: 'stat_gold', name: '💰 황금 마이닝 엔진 (+200%)', desc: '적 처치 시 획득하는 골드 양 3배 폭증', icon: '💰', isPassive: true }
];

export default function CyberSurvivorGame() {
  const canvasRef = useRef(null);
  const [gameState, setGameState] = useState('menu'); // menu, playing, levelup, gameover
  const [activeMenuTab, setActiveMenuTab] = useState('shop'); // shop, heroes, maps
  
  const [selectedMap, setSelectedMap] = useState(MAPS[1]); // Abyss God Realm default
  const [selectedGradeFilter, setSelectedGradeFilter] = useState('ALL');

  // Unlocked Characters State
  const [unlockedCharIds, setUnlockedCharIds] = useState(() => {
    const saved = localStorage.getItem('survivor_unlocked_chars');
    return saved ? JSON.parse(saved) : ALL_CHARACTERS.map((c) => c.id);
  });

  // Purchased Item Shop Inventory State
  const [inventory, setInventory] = useState(() => {
    try {
      const saved = localStorage.getItem('survivor_inventory');
      return saved ? JSON.parse(saved) : { heaven_fever_wings: 3 };
    } catch (e) {
      return { heaven_fever_wings: 3 };
    }
  });

  const [selectedClass, setSelectedClass] = useState(ALL_CHARACTERS[0]);
  const [gold, setGold] = useState(() => Number(localStorage.getItem('survivor_gold') || 500000));
  const [kills, setKills] = useState(0);
  const [survivalTime, setSurvivalTime] = useState(0);
  const [level, setLevel] = useState(1);
  const [exp, setExp] = useState(0);
  const [nextExp, setNextExp] = useState(10);
  const [adminCode, setAdminCode] = useState('');
  const [adminMsg, setAdminMsg] = useState('');
  const [manualCooldown, setManualCooldown] = useState(0);
  const [isBagOpen, setIsBagOpen] = useState(false);

  // Gacha Modal state
  const [gachaResult, setGachaResult] = useState(null);

  // Permanent Upgrades
  const [upgrades, setUpgrades] = useState(() => {
    const saved = localStorage.getItem('survivor_upgrades');
    return saved ? JSON.parse(saved) : { atkLevel: 1, hpLevel: 1, speedLevel: 1, magnetLevel: 1 };
  });

  const [upgradeOptions, setUpgradeOptions] = useState([]);
  const [activeWeaponsState, setActiveWeaponsState] = useState({});

  // Game Engine Refs
  const gameRef = useRef({
    player: { x: 0, y: 0, hp: 200, maxHp: 200, speed: 5, radius: 18, vx: 0, vy: 0, magnet: 150, dmgMult: 1 },
    keys: {},
    monsters: [],
    bullets: [],
    enemyBullets: [],
    particles: [],
    gems: [],
    weapons: {},
    weaponTimers: {},
    autoLaserTimer: 0,
    bossSpawnTimer: 0,
    meteorTimer: 0,
    timeStopTimer: 0,
    bossCount: 0,
    camera: { x: 0, y: 0 },
    lastFrameTime: 0,
    isGodMode: false,
    feverCharges: 3,
    isHeavenFever: false,
    heavenFeverTimer: 0,
    shieldTimer: 0,
    hasMagnetStone: false
  });

  useEffect(() => {
    localStorage.setItem('survivor_gold', gold.toString());
  }, [gold]);

  useEffect(() => {
    localStorage.setItem('survivor_upgrades', JSON.stringify(upgrades));
  }, [upgrades]);

  useEffect(() => {
    localStorage.setItem('survivor_unlocked_chars', JSON.stringify(unlockedCharIds));
  }, [unlockedCharIds]);

  useEffect(() => {
    localStorage.setItem('survivor_inventory', JSON.stringify(inventory));
  }, [inventory]);

  // Buy Shop Item Handler
  const buyShopItem = (item) => {
    if (gold < item.price) {
      alert(`골드가 부족합니다! (필요: ${item.price.toLocaleString()}G)`);
      return;
    }
    setGold((g) => g - item.price);
    setInventory((prev) => ({
      ...prev,
      [item.id]: (prev[item.id] || 0) + 1
    }));
    audio.playLevelUp();
  };

  // Admin Code Handler
  const handleAdminCode = (e) => {
    e.preventDefault();
    const code = adminCode.trim().toUpperCase();
    if (['ADMIN', 'GOD', '0317', 'COSMIC', 'OMNIPOTENT', '999'].includes(code)) {
      setGold((prev) => prev + 5000000);
      setUnlockedCharIds(ALL_CHARACTERS.map((c) => c.id));
      setInventory((prev) => ({
        ...prev,
        heaven_fever_wings: (prev.heaven_fever_wings || 0) + 10,
        full_heal_potion: (prev.full_heal_potion || 0) + 5,
        mega_magnet_stone: 1,
        god_invincible_shield: 1
      }));
      setSelectedClass(ALL_CHARACTERS[0]);
      setAdminMsg('✨ [전능 치트 승인] 5,000,000G + 👑 30종 영웅 전원 해금 + ☁️ 하늘 천상 피버 날개 10개 획득!');
      if (gameState === 'playing') {
        const g = gameRef.current;
        g.isGodMode = true;
        g.player.hp = 9999999;
        g.player.maxHp = 9999999;
        g.player.dmgMult = 50.0;
        WEAPON_POOL.forEach((w) => {
          if (!w.isPassive) g.weapons[w.id] = 5;
        });
        setActiveWeaponsState({ ...g.weapons });
        setLevel(99);
      }
    } else {
      setAdminMsg('❌ 잘못된 코드입니다. (추천: ADMIN, GOD, COSMIC, OMNIPOTENT)');
    }
    setAdminCode('');
  };

  // Gacha Draw Function
  const drawGacha = (count = 1) => {
    const cost = count * 500;
    if (gold < cost) {
      alert(`골드가 부족합니다! (필요: ${cost.toLocaleString()}G)`);
      return;
    }

    audio.playGachaSound();
    setGold((g) => g - cost);

    const results = [];
    const newUnlocked = [...unlockedCharIds];

    for (let i = 0; i < count; i++) {
      const rand = Math.random() * 100;
      let poolGrade = 'Normal';
      if (rand < 2.0) poolGrade = 'OMNIPOTENT';
      else if (rand < 12.0) poolGrade = 'COSMIC';
      else if (rand < 35.0) poolGrade = 'God';
      else if (rand < 60.0) poolGrade = 'Legendary';
      else if (rand < 80.0) poolGrade = 'Epic';

      const pool = ALL_CHARACTERS.filter((c) => c.grade === poolGrade) || ALL_CHARACTERS;
      const picked = pool[Math.floor(Math.random() * pool.length)] || ALL_CHARACTERS[0];

      results.push(picked);
      if (!newUnlocked.includes(picked.id)) {
        newUnlocked.push(picked.id);
      }
    }

    setUnlockedCharIds(newUnlocked);
    setGachaResult(results);
  };

  // Trigger Heaven Fever Time Mechanic
  const triggerHeavenFeverTime = () => {
    if (gameState !== 'playing') return;
    const g = gameRef.current;
    if (g.isHeavenFever) return;
    if ((g.feverCharges || 0) <= 0) {
      alert('⚠️ [하늘 천상 피버 날개] 아이템이 없습니다! 로비 아이템 상점에서 구매하세요.');
      return;
    }
    g.feverCharges -= 1;
    setInventory((prev) => ({
      ...prev,
      heaven_fever_wings: Math.max(0, (prev.heaven_fever_wings || 0) - 1)
    }));
    g.isHeavenFever = true;
    g.heavenFeverTimer = 10.0;
    audio.playLevelUp();
  };

  // Manual Attack Trigger
  const triggerManualAttack = () => {
    if (gameState !== 'playing') return;
    const g = gameRef.current;
    const p = g.player;

    if (selectedClass.id === 'god_chronos_supreme' || selectedClass.id === 'cosmic_chronos') {
      const curStage = Math.min(5, (g.chronosStage || 1) + 1);
      g.chronosStage = curStage;
      g.weapons['time_reversal_expand'] = curStage;
      audio.playLevelUp();

      const stageRadii = [180, 250, 320, 390, 460];
      const curRadius = stageRadii[curStage - 1];

      g.monsters.forEach((m) => {
        const dist = Math.hypot(p.x - m.x, p.y - m.y);
        if (dist < curRadius + 120) {
          const angle = Math.atan2(m.y - p.y, m.x - p.x);
          m.x += Math.cos(angle) * (180 + curStage * 40);
          m.y += Math.sin(angle) * (180 + curStage * 40);
          m.hp -= m.maxHp * (0.3 + curStage * 0.12) * p.dmgMult;
        }
      });

      g.particles.push({
        x: p.x,
        y: p.y,
        color: '#00ffcc',
        radius: curRadius,
        life: 0.45
      });
      setManualCooldown(0.5);
      return;
    }

    const isGodTier = ['OMNIPOTENT', 'COSMIC'].includes(selectedClass.grade);
    const isBlackholeKing = selectedClass.id === 'omnipotent_blackhole_king';
    const bulletCount = isGodTier ? 24 : 12;

    for (let i = 0; i < bulletCount; i++) {
      const angle = (i * Math.PI * 2) / bulletCount;
      g.bullets.push({
        x: p.x,
        y: p.y,
        vx: Math.cos(angle) * (isBlackholeKing ? 16 : 22),
        vy: Math.sin(angle) * (isBlackholeKing ? 16 : 22),
        damage: (isBlackholeKing ? 5000 : isGodTier ? 1000 : 250) * p.dmgMult,
        color: selectedClass.color,
        radius: isBlackholeKing ? 22 : 12,
        life: isBlackholeKing ? 2.5 : 1.5,
        isExplosive: true,
        isBlackholeBullet: isBlackholeKing
      });
    }

    g.particles.push({
      x: p.x,
      y: p.y,
      color: selectedClass.color,
      radius: 100,
      life: 0.35
    });

    setManualCooldown(1.0);
  };

  
  // Use Item From Bag Modal
  const useItemFromBag = (itemId) => {
    if ((inventory[itemId] || 0) <= 0) {
      alert('⚠️ 해당 아이템의 보유 수량이 부족합니다!');
      return;
    }
    const g = gameRef.current;
    if (itemId === 'heaven_fever_wings') {
      setInventory((prev) => ({ ...prev, heaven_fever_wings: Math.max(0, (prev.heaven_fever_wings || 0) - 1) }));
      g.isHeavenFever = true;
      g.heavenFeverTimer = 10.0;
      audio.playLevelUp();
      setIsBagOpen(false);
    } else if (itemId === 'full_heal_potion') {
      setInventory((prev) => ({ ...prev, full_heal_potion: Math.max(0, (prev.full_heal_potion || 0) - 1) }));
      g.player.hp = g.player.maxHp + 1000;
      g.player.maxHp += 1000;
      audio.playLevelUp();
      alert('❤️ [완부 생명 포션] 사용 완료! (최대 체력 +1,000 회복 및 완충)');
    } else if (itemId === 'god_invincible_shield') {
      setInventory((prev) => ({ ...prev, god_invincible_shield: Math.max(0, (prev.god_invincible_shield || 0) - 1) }));
      g.shieldTimer = 30.0;
      audio.playLevelUp();
      alert('🛡️ [신성 무적 장막] 사용 완료! (30초간 완벽 무적 보호막)');
    } else if (itemId === 'mega_magnet_stone') {
      setInventory((prev) => ({ ...prev, mega_magnet_stone: Math.max(0, (prev.mega_magnet_stone || 0) - 1) }));
      g.hasMagnetStone = true;
      audio.playLevelUp();
      alert('🧲 [전장 황금 자성석] 사용 완료! (모든 보석/골드 영구 자동 흡수)');
    }
  };

  // Start Game Session
  const startGame = (heroClass) => {
    audio.init();
    setSelectedClass(heroClass);
    setGameState('playing');
    setKills(0);
    setSurvivalTime(0);
    setLevel(1);
    setExp(0);
    setNextExp(10);
    setManualCooldown(0);

    const isGodTier = ['OMNIPOTENT', 'COSMIC'].includes(heroClass.grade);
    const hasPotion = (inventory['full_heal_potion'] || 0) > 0;
    const bonusAtk = (isGodTier ? 10.0 : 1.0) + upgrades.atkLevel * 0.2;
    const bonusHp = heroClass.baseHp + upgrades.hpLevel * 50 + (hasPotion ? 1000 : 0);
    const bonusSpeed = heroClass.baseSpeed + upgrades.speedLevel * 0.5;
    const bonusMagnet = (heroClass.id === 'wind_hunter' ? 450 : 200) + upgrades.magnetLevel * 50;

    const isChronos = heroClass.id === 'god_chronos_supreme' || heroClass.id === 'cosmic_chronos';

    const initialWeapons = isChronos
      ? {}
      : isGodTier
      ? { laser: 5, blades: 5, missile: 5, lightning: 5, blackhole: 1, drone: 5 }
      : { laser: 1, [heroClass.starterWeapon]: 1 };

    gameRef.current = {
      player: {
        x: 0,
        y: 0,
        hp: bonusHp,
        maxHp: bonusHp,
        speed: bonusSpeed,
        radius: 22,
        vx: 0,
        vy: 0,
        magnet: bonusMagnet,
        dmgMult: bonusAtk
      },
      keys: {},
      monsters: [],
      bullets: [],
      enemyBullets: [],
      particles: [],
      gems: [],
      weapons: initialWeapons,
      weaponTimers: {},
      autoLaserTimer: 0,
      bossSpawnTimer: 0,
      meteorTimer: 0,
      timeStopTimer: 0,
      bossCount: 0,
      camera: { x: 0, y: 0 },
      lastFrameTime: performance.now(),
      isGodMode: false,
      feverCharges: inventory['heaven_fever_wings'] || 0,
      isHeavenFever: false,
      heavenFeverTimer: 0,
      shieldTimer: (inventory['god_invincible_shield'] || 0) > 0 ? 30.0 : 0,
      hasMagnetStone: (inventory['mega_magnet_stone'] || 0) > 0
    };

    setActiveWeaponsState(initialWeapons);
  };

  // Level Up Triggers
  const generateUpgradeChoices = () => {
    const g = gameRef.current;
    const available = WEAPON_POOL.filter((w) => {
      if (w.isPassive) return true;
      const lvl = g.weapons[w.id] || 0;
      return lvl < 5;
    });
    const shuffled = [...available].sort(() => 0.5 - Math.random());
    const rarityTiers = [
      { name: '👑 LEGENDARY', color: '#ff00ff' },
      { name: '🔥 ULTRA EPIC', color: '#ff0055' },
      { name: '⚡ MYTHIC', color: '#00ffcc' },
      { name: '🌟 RARE', color: '#f59e0b' }
    ];
    const choices = shuffled.slice(0, 4).map((c, idx) => ({
      ...c,
      rarity: rarityTiers[idx % 4].name,
      rarityColor: rarityTiers[idx % 4].color
    }));
    setUpgradeOptions(choices);
  };

  const triggerLevelUp = () => {
    audio.playLevelUp();
    generateUpgradeChoices();
    setGameState('levelup');
  };

  // Apply Skill Upgrade
  const applyUpgrade = (option) => {
    const g = gameRef.current;
    if (option.isPassive) {
      if (option.id === 'stat_atk') g.player.dmgMult += 0.3;
      if (option.id === 'stat_speed') g.player.speed += 1.0;
      if (option.id === 'stat_hp') {
        g.player.maxHp += 150;
        g.player.hp = g.player.maxHp;
      }
      if (option.id === 'stat_magnet') g.player.magnet += 150;
    } else {
      g.weapons[option.id] = (g.weapons[option.id] || 0) + 1;
    }
    setActiveWeaponsState({ ...g.weapons });
    setGameState('playing');
  };

  // Keyboard listeners
  useEffect(() => {
    const handleKeyDown = (e) => {
      gameRef.current.keys[e.code] = true;
      if (e.code === 'Space') {
        e.preventDefault();
        triggerManualAttack();
      }
      if (e.code === 'KeyF') {
        triggerHeavenFeverTime();
      }
    };
    const handleKeyUp = (e) => {
      gameRef.current.keys[e.code] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState]);

  // Main Canvas Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    let animationFrameId;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const updateGame = (dt) => {
      if (isBagOpen) return;
      const g = gameRef.current;
      const p = g.player;
      const map = selectedMap;

      setManualCooldown((cd) => Math.max(0, cd - dt));

      if (g.shieldTimer > 0) {
        g.shieldTimer -= dt;
        p.hp = Math.max(p.hp, p.maxHp);
      }

      // ☁️ HEAVEN FEVER TIME MECHANIC
      if (g.isHeavenFever) {
        g.heavenFeverTimer = (g.heavenFeverTimer || 10) - dt;
        if (g.heavenFeverTimer <= 0) {
          g.isHeavenFever = false;
        }
        p.hp = Math.max(p.hp, p.maxHp);
        g.enemyBullets = [];

        if (Math.random() < 0.5) {
          g.gems.push({
            x: p.x + (Math.random() - 0.5) * 1400,
            y: p.y - 500 - Math.random() * 300,
            val: 800 * (p.dmgMult || 1),
            color: '#facc15',
            isGoldenStar: true
          });
        }
      }

      // 👑 GOD SUPREME HERO MECHANICS
      if (selectedClass.id === 'god_hand_supreme') {
        p.hp = p.maxHp;
        g.enemyBullets = [];
        g.godHandTimer = (g.godHandTimer || 0) + dt;
        if (g.godHandTimer >= 0.04) {
          g.godHandTimer = 0;
          for (let bIdx = 0; bIdx < 32; bIdx++) {
            const bAngle = (bIdx * Math.PI * 2) / 32;
            g.bullets.push({
              x: p.x,
              y: p.y,
              vx: Math.cos(bAngle) * 36,
              vy: Math.sin(bAngle) * 36,
              damage: 5000000000,
              color: '#eab308',
              radius: 28,
              life: 2.5,
              isGodHandPunch: true
            });
          }
          g.particles.push({ x: p.x, y: p.y, color: '#eab308', radius: 700, life: 0.15 });
        }
      }

      if (selectedClass.id === 'god_soul_blade') {
        p.hp = p.maxHp;
        g.enemyBullets = [];
        g.soulBladeTimer = (g.soulBladeTimer || 0) + dt;
        if (g.soulBladeTimer >= 0.05) {
          g.soulBladeTimer = 0;
          for (let bIdx = 0; bIdx < 32; bIdx++) {
            const bAngle = (bIdx * Math.PI * 2) / 32;
            g.bullets.push({
              x: p.x,
              y: p.y,
              vx: Math.cos(bAngle) * 32,
              vy: Math.sin(bAngle) * 32,
              damage: 3500000000,
              color: '#00ffcc',
              radius: 18,
              life: 2.5,
              isSwordSlash: true
            });
          }
          g.particles.push({ x: p.x, y: p.y, color: '#00ffcc', radius: 550, life: 0.2 });
        }
      }

      if (selectedClass.id === 'god_apocalypse') {
        p.hp = p.maxHp;
        g.enemyBullets = [];
        g.godTimer = (g.godTimer || 0) + dt;
        if (g.godTimer >= 0.05) {
          g.godTimer = 0;
          g.monsters.forEach((m) => {
            m.hp -= 2000000000;
          });
          g.particles.push({ x: p.x, y: p.y, color: '#ff0055', radius: 1000, life: 0.25 });
        }
      }

      if (selectedClass.id === 'god_bahamut_supreme') {
        p.hp = p.maxHp;
        g.enemyBullets = [];
        g.godTimer = (g.godTimer || 0) + dt;
        if (g.godTimer >= 0.05) {
          g.godTimer = 0;
          for (let bIdx = 0; bIdx < 36; bIdx++) {
            const bAngle = (bIdx * Math.PI * 2) / 36;
            g.bullets.push({
              x: p.x,
              y: p.y,
              vx: Math.cos(bAngle) * 28,
              vy: Math.sin(bAngle) * 28,
              damage: 3000000000,
              color: '#f59e0b',
              radius: 28,
              life: 3.0,
              isBlackholeBullet: true
            });
          }
        }
      }

      if (selectedClass.id === 'god_chronos_supreme') {
        p.hp = p.maxHp;
        g.enemyBullets = [];
        const stageRadii = [180, 250, 320, 390, 460];
        const curStage = Math.min(5, Math.max(1, g.chronosStage || g.weapons['time_reversal_expand'] || 1));
        const fieldRadius = stageRadii[curStage - 1];

        g.monsters.forEach((m) => {
          const dist = Math.hypot(p.x - m.x, p.y - m.y);
          if (dist < fieldRadius + 120) {
            m.x += (p.x - m.x) * 0.001;
            m.y += (p.y - m.y) * 0.001;
            m.hp -= (300000000 + curStage * 100000000) * dt;
          } else {
            m.speed = 0;
          }
        });
      }

      if (selectedClass.id === 'cosmic_chronos') {
        const stageRadii = [180, 250, 320, 390, 460];
        const curStage = Math.min(5, Math.max(1, g.chronosStage || g.weapons['time_reversal_expand'] || 1));
        const fieldRadius = stageRadii[curStage - 1];

        g.enemyBullets = [];
        g.monsters.forEach((m) => {
          const dist = Math.hypot(p.x - m.x, p.y - m.y);
          if (dist < fieldRadius + 100) {
            m.speed = 0;
            m.hp -= (200000000 + curStage * 80000000) * dt;
          }
        });
      }

      // Spawning Monsters
      const maxMonsters = Math.min(250, 40 + level * 5 * map.spawnMult);
      if (g.monsters.length < maxMonsters) {
        const angle = Math.random() * Math.PI * 2;
        const dist = 550 + Math.random() * 300;
        const mx = p.x + Math.cos(angle) * dist;
        const my = p.y + Math.sin(angle) * dist;

        const isBoss = Math.random() < (map.id === 'boss_raid' ? 0.25 : 0.04);
        const isElite = !isBoss && Math.random() < 0.15;

        const baseHp = (isBoss ? 80000 : isElite ? 1500 : 220) * map.enemyHpMult;

        g.monsters.push({
          x: mx,
          y: my,
          hp: baseHp,
          maxHp: baseHp,
          speed: (isBoss ? 2.5 : isElite ? 3.5 : 4.0) * (map.id === 'abyss_realm' ? 1.5 : 1.0),
          radius: isBoss ? 35 : isElite ? 22 : 14,
          isBoss,
          isElite,
          color: isBoss ? '#f59e0b' : isElite ? '#a855f7' : '#ef4444',
          emoji: isBoss ? '👑' : isElite ? '😈' : '👾'
        });
      }

      // Player Movement
      let dx = 0;
      let dy = 0;
      if (g.keys['KeyW'] || g.keys['ArrowUp']) dy -= 1;
      if (g.keys['KeyS'] || g.keys['ArrowDown']) dy += 1;
      if (g.keys['KeyA'] || g.keys['ArrowLeft']) dx -= 1;
      if (g.keys['KeyD'] || g.keys['ArrowRight']) dx += 1;

      const len = Math.hypot(dx, dy);
      if (len > 0) {
        p.x += (dx / len) * p.speed;
        p.y += (dy / len) * p.speed;
      }

      g.camera.x += (p.x - g.camera.x) * 0.1;
      g.camera.y += (p.y - g.camera.y) * 0.1;

      // Weapon Executor System
      if (selectedClass.id !== 'god_chronos_supreme' && selectedClass.id !== 'cosmic_chronos') {
        Object.keys(g.weapons).forEach((wId) => {
          const lvl = g.weapons[wId];
          if (!lvl) return;
          g.weaponTimers[wId] = (g.weaponTimers[wId] || 0) + dt;

          if (wId === 'laser' && g.weaponTimers[wId] >= 0.22 / lvl) {
            g.weaponTimers[wId] = 0;
            let closest = null;
            let minDist = 750;
            g.monsters.forEach((m) => {
              const d = Math.hypot(m.x - p.x, m.y - p.y);
              if (d < minDist) {
                minDist = d;
                closest = m;
              }
            });

            const baseAngle = closest
              ? Math.atan2(closest.y - p.y, closest.x - p.x)
              : Math.random() * Math.PI * 2;

            for (let i = 0; i < Math.min(lvl, 8); i++) {
              const angle = baseAngle + (i - (lvl - 1) / 2) * 0.22;
              g.bullets.push({
                x: p.x,
                y: p.y,
                vx: Math.cos(angle) * 22,
                vy: Math.sin(angle) * 22,
                damage: 150 * p.dmgMult * lvl,
                color: '#00ffcc',
                radius: 8,
                life: 1.2
              });
            }
            audio.playLaser();
          }

          if (wId === 'missile' && g.weaponTimers[wId] >= 0.8 / lvl) {
            g.weaponTimers[wId] = 0;
            for (let i = 0; i < lvl * 2; i++) {
              const targetX = p.x + (Math.random() - 0.5) * 600;
              const targetY = p.y + (Math.random() - 0.5) * 600;
              g.bullets.push({
                type: 'missile',
                x: p.x,
                y: p.y,
                targetX,
                targetY,
                vx: (targetX - p.x) * 0.05,
                vy: (targetY - p.y) * 0.05,
                damage: 350 * p.dmgMult * lvl,
                color: '#ef4444',
                radius: 10,
                life: 1.8
              });
            }
          }

          if (wId === 'lightning' && g.weaponTimers[wId] >= 0.9 / lvl) {
            g.weaponTimers[wId] = 0;
            const target = g.monsters[Math.floor(Math.random() * g.monsters.length)];
            if (target) {
              target.hp -= 500 * p.dmgMult * lvl;
              audio.playLightning();
              g.particles.push({
                x: target.x,
                y: target.y,
                startX: p.x,
                startY: p.y,
                color: '#3b82f6',
                isLightningEffect: true,
                life: 0.15
              });
            }
          }

          if (wId === 'blackhole' && g.weaponTimers[wId] >= 5.0) {
            g.weaponTimers[wId] = 0;
            g.particles.push({
              x: p.x + (Math.random() - 0.5) * 400,
              y: p.y + (Math.random() - 0.5) * 400,
              radius: 120,
              isBlackhole: true,
              life: 3.0
            });
          }
        });
      }

      // Update Bullets
      g.bullets.forEach((b) => {
        b.x += b.vx || 0;
        b.y += b.vy || 0;
        b.life -= dt;

        g.monsters.forEach((m) => {
          if (Math.hypot(b.x - m.x, b.y - m.y) < b.radius + m.radius) {
            m.hp -= b.damage;
            b.life = 0;
          }
        });
      });
      g.bullets = g.bullets.filter((b) => b.life > 0);

      // Monster movement & attack
      g.monsters.forEach((m) => {
        const d = Math.hypot(p.x - m.x, p.y - m.y);
        if (d > 0) {
          m.x += ((p.x - m.x) / d) * m.speed;
          m.y += ((p.y - m.y) / d) * m.speed;
        }

        if (d < p.radius + m.radius && !g.isGodMode && g.shieldTimer <= 0 && !g.isHeavenFever) {
          p.hp -= 15 * dt;
          if (p.hp <= 0) {
            setGameState('gameover');
          }
        }
      });

      // Monster Deaths
      g.monsters = g.monsters.filter((m) => {
        if (m.hp <= 0) {
          setKills((prev) => prev + 1);

          const feverMult = g.isHeavenFever ? 10 : 1;
          const goldMult = selectedClass.id === 'cosmic_quantum' ? 5 : 1;
          setGold((prev) => prev + (m.isBoss ? 3000 : m.isElite ? 300 : 30) * map.rewardMult * goldMult * feverMult);

          g.gems.push({
            x: m.x,
            y: m.y,
            val: (m.isBoss ? 400 : m.isElite ? 90 : 20) * map.rewardMult,
            color: m.isBoss ? '#f59e0b' : m.isElite ? '#a855f7' : '#00ffcc'
          });
          return false;
        }
        return true;
      });

      // EXP Gems Attract & Collect
      const isUltraMagnet = g.isHeavenFever || g.hasMagnetStone;
      const currentMagnet = isUltraMagnet ? 2500 : p.magnet;

      g.gems.forEach((gem) => {
        const d = Math.hypot(p.x - gem.x, p.y - gem.y);
        if (d < currentMagnet) {
          const speed = isUltraMagnet ? 0.35 : 0.18;
          gem.x += (p.x - gem.x) * speed;
          gem.y += (p.y - gem.y) * speed;
        }
        if (d < p.radius + 14) {
          gem.collected = true;
          audio.playGem();
          setExp((prevExp) => {
            const newExp = prevExp + gem.val;
            if (newExp >= nextExp) {
              setNextExp((n) => Math.floor(n * 1.4));
              setLevel((lvl) => lvl + 1);
              triggerLevelUp();
              return 0;
            }
            return newExp;
          });
        }
      });
      g.gems = g.gems.filter((gem) => !gem.collected);

      // Particles
      g.particles.forEach((pt) => (pt.life -= dt));
      g.particles = g.particles.filter((pt) => pt.life > 0);

      setSurvivalTime((t) => t + dt);
    };

    const renderGame = () => {
      const g = gameRef.current;
      const p = g.player;
      const cam = g.camera;
      const map = selectedMap;

      ctx.save();

      if (g.isHeavenFever) {
        const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
        skyGrad.addColorStop(0, '#38bdf8');
        skyGrad.addColorStop(0.5, '#bae6fd');
        skyGrad.addColorStop(1, '#fef08a');
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.arc(canvas.width / 2, 0, 300, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = map.bgColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.translate(canvas.width / 2 - cam.x, canvas.height / 2 - cam.y);

      // Grid Background
      ctx.strokeStyle = g.isHeavenFever ? 'rgba(255, 255, 255, 0.4)' : map.gridColor;
      ctx.lineWidth = 1;
      const gridSize = 100;
      const startX = Math.floor((cam.x - canvas.width) / gridSize) * gridSize;
      const endX = Math.floor((cam.x + canvas.width) / gridSize) * gridSize;
      const startY = Math.floor((cam.y - canvas.height) / gridSize) * gridSize;
      const endY = Math.floor((cam.y + canvas.height) / gridSize) * gridSize;

      for (let x = startX; x <= endX; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, startY);
        ctx.lineTo(x, endY);
        ctx.stroke();
      }
      for (let y = startY; y <= endY; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(startX, y);
        ctx.lineTo(endX, y);
        ctx.stroke();
      }

      // Gems & Raining Golden Stars
      g.gems.forEach((gem) => {
        ctx.fillStyle = gem.color;
        ctx.shadowColor = gem.isGoldenStar ? '#f59e0b' : gem.color;
        ctx.shadowBlur = gem.isGoldenStar ? 15 : 0;
        ctx.beginPath();
        ctx.arc(gem.x, gem.y, gem.isGoldenStar ? 10 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Rotating Blades
      if (selectedClass.id === 'god_soul_blade' || g.weapons['blades']) {
        const isSoulBlade = selectedClass.id === 'god_soul_blade';
        const bladeLvl = g.weapons['blades'] || 5;
        const bladeCount = isSoulBlade ? 72 : 3 + bladeLvl;
        const timeAcc = performance.now() * 0.008;

        for (let i = 0; i < bladeCount; i++) {
          const ringIndex = isSoulBlade ? Math.floor(i / 24) : 0;
          const radiusDist = isSoulBlade ? 120 + ringIndex * 90 : 90 + bladeLvl * 10;
          const speedDir = ringIndex % 2 === 0 ? 1 : -1;
          const bAngle = speedDir * timeAcc + (i * Math.PI * 2) / (isSoulBlade ? 24 : bladeCount);

          const bx = p.x + Math.cos(bAngle) * radiusDist;
          const by = p.y + Math.sin(bAngle) * radiusDist;

          ctx.fillStyle = isSoulBlade ? '#00ffcc' : selectedClass.color;
          ctx.beginPath();
          ctx.arc(bx, by, isSoulBlade ? 16 : 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // ⏳ EXPANDABLE NEON MINT TIME REVERSAL CIRCLE (5 STAGES)
      if (selectedClass.id === 'god_chronos_supreme' || selectedClass.id === 'cosmic_chronos') {
        const stageRadii = [180, 250, 320, 390, 460];
        const curStage = Math.min(5, Math.max(1, g.chronosStage || g.weapons['time_reversal_expand'] || 1));
        const fieldRadius = stageRadii[curStage - 1];

        const timeGrad = ctx.createRadialGradient(p.x, p.y, 5, p.x, p.y, fieldRadius);
        timeGrad.addColorStop(0, 'rgba(0, 255, 204, 0.25)');
        timeGrad.addColorStop(0.7, 'rgba(0, 255, 204, 0.12)');
        timeGrad.addColorStop(1, 'rgba(0, 255, 204, 0.02)');
        ctx.fillStyle = timeGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, fieldRadius, 0, Math.PI * 2);
        ctx.fill();

        for (let r = 0; r < curStage; r++) {
          const ringR = fieldRadius - r * 14;
          if (ringR <= 0) continue;
          ctx.strokeStyle = r === 0 ? '#00ffcc' : 'rgba(0, 255, 204, 0.45)';
          ctx.lineWidth = r === 0 ? 3 : 1.5;
          ctx.beginPath();
          ctx.arc(p.x, p.y, ringR, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Player Bullets
      g.bullets.forEach((b) => {
        ctx.fillStyle = b.color || '#00ffcc';
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      // Render Particles
      g.particles.forEach((pt) => {
        if (pt.isLightningEffect) {
          ctx.strokeStyle = '#3b82f6';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(pt.startX, pt.startY);
          ctx.lineTo(pt.x, pt.y);
          ctx.stroke();
        } else if (pt.isBlackhole) {
          const grad = ctx.createRadialGradient(pt.x, pt.y, 10, pt.x, pt.y, pt.radius);
          grad.addColorStop(0, 'rgba(147, 51, 234, 0.5)');
          grad.addColorStop(0.4, 'rgba(88, 28, 135, 0.25)');
          grad.addColorStop(1, 'rgba(168, 85, 247, 0.03)');

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius * pt.life, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      // Monsters
      g.monsters.forEach((m) => {
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `${m.radius * 1.2}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(m.emoji, m.x, m.y);
      });

      // Player Hero Angel Wings during Heaven Fever
      if (g.isHeavenFever) {
        ctx.save();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 5;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 20;

        ctx.beginPath();
        ctx.moveTo(p.x - 10, p.y);
        ctx.bezierCurveTo(p.x - 65, p.y - 55, p.x - 75, p.y + 15, p.x - 15, p.y + 30);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(p.x + 10, p.y);
        ctx.bezierCurveTo(p.x + 65, p.y - 55, p.x + 75, p.y + 15, p.x + 15, p.y + 30);
        ctx.stroke();
        ctx.restore();
      }

      // Player Hero Body
      ctx.fillStyle = selectedClass.color;
      ctx.shadowColor = selectedClass.color;
      ctx.shadowBlur = 20;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.font = '24px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(selectedClass.name.split(' ')[0], p.x, p.y);

      // Magnet Ring
      ctx.strokeStyle = g.isHeavenFever ? '#facc15' : 'rgba(0, 255, 204, 0.2)';
      ctx.lineWidth = g.isHeavenFever ? 2 : 1;
      ctx.beginPath();
      const ringMagnet = (g.isHeavenFever || g.hasMagnetStone) ? 300 : p.magnet;
      ctx.arc(p.x, p.y, ringMagnet, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();

      // HEAVEN FEVER CANVAS BANNER
      if (g.isHeavenFever) {
        ctx.save();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(canvas.width / 2 - 260, 15, 520, 36);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.strokeRect(canvas.width / 2 - 260, 15, 520, 36);

        ctx.fillStyle = '#facc15';
        ctx.font = '900 15px Noto Sans KR, sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.fillText(`☁️✨ [천상 피버 타임 10배 골드 & 무적 가동 중!] (남은 시간: ${(g.heavenFeverTimer || 0).toFixed(1)}s) ✨☁️`, canvas.width / 2, 38);
        ctx.restore();
      }
    };

    let lastTime = performance.now();
    const gameLoop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      updateGame(Math.min(dt, 0.1));
      renderGame();
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameState, level, selectedClass, upgrades, selectedMap, isBagOpen]);

  const pStats = gameRef.current.player;
  const gradeFilters = ['ALL', 'OMNIPOTENT', 'COSMIC', 'God', 'Legendary', 'Epic', 'Rare', 'Normal'];
  const filteredChars = selectedGradeFilter === 'ALL'
    ? ALL_CHARACTERS
    : ALL_CHARACTERS.filter((c) => c.grade === selectedGradeFilter);

  return (
    <div style={{ position: 'relative', width: '100%', minHeight: '85vh', background: '#090d16', color: '#ffffff', borderRadius: '16px', overflow: 'hidden', border: '1px solid #1e293b' }}>
      
      {/* 🔮 MENU LOBBY SCREEN */}
      {gameState === 'menu' && (
        <div style={{ padding: '25px', maxWidth: '1050px', margin: '0 auto', textAlign: 'center' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '900', background: 'linear-gradient(135deg, #eab308, #ff00ff)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '8px' }}>
            👑 갓 슬레이어: 특수 아이템 상점 & 하늘 천상 피버 타임
          </h1>

          {/* Top Bar with Gold Counter */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1e293b', padding: '12px 20px', borderRadius: '12px', marginBottom: '20px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '18px', fontWeight: '900', color: '#f59e0b' }}>
              💰 보유 골드: {gold.toLocaleString()} G
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={() => drawGacha(1)}
                style={{ padding: '8px 15px', background: 'linear-gradient(135deg, #ec4899, #8b5cf6)', border: 'none', color: '#fff', fontWeight: '900', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}
              >
                🎰 캐릭터 뽑기 (500G)
              </button>
              <button
                onClick={() => drawGacha(10)}
                style={{ padding: '8px 15px', background: 'linear-gradient(135deg, #f59e0b, #ef4444)', border: 'none', color: '#fff', fontWeight: '900', borderRadius: '8px', cursor: 'pointer', fontSize: '12px' }}
              >
                🔥 10연속 뽑기 (5,000G)
              </button>
            </div>
          </div>

          {/* MAIN MENU TAB NAVIGATION BUTTONS */}
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '20px' }}>
            <button
              onClick={() => setActiveMenuTab('shop')}
              style={{
                padding: '12px 24px',
                background: activeMenuTab === 'shop' ? 'linear-gradient(135deg, #00ffcc, #0284c7)' : '#1e293b',
                color: activeMenuTab === 'shop' ? '#000000' : '#ffffff',
                fontWeight: '900',
                fontSize: '15px',
                border: `2px solid ${activeMenuTab === 'shop' ? '#00ffcc' : '#334155'}`,
                borderRadius: '10px',
                cursor: 'pointer',
                boxShadow: activeMenuTab === 'shop' ? '0 0 15px rgba(0, 255, 204, 0.4)' : 'none'
              }}
            >
              🛒 [특수 아이템 상점]
            </button>

            <button
              onClick={() => setActiveMenuTab('heroes')}
              style={{
                padding: '12px 24px',
                background: activeMenuTab === 'heroes' ? 'linear-gradient(135deg, #ff00ff, #8b5cf6)' : '#1e293b',
                color: '#ffffff',
                fontWeight: '900',
                fontSize: '15px',
                border: `2px solid ${activeMenuTab === 'heroes' ? '#ff00ff' : '#334155'}`,
                borderRadius: '10px',
                cursor: 'pointer',
                boxShadow: activeMenuTab === 'heroes' ? '0 0 15px rgba(255, 0, 255, 0.4)' : 'none'
              }}
            >
              🎮 [30종 영웅 선택 & 도감]
            </button>

            <button
              onClick={() => setActiveMenuTab('maps')}
              style={{
                padding: '12px 24px',
                background: activeMenuTab === 'maps' ? 'linear-gradient(135deg, #f59e0b, #ef4444)' : '#1e293b',
                color: '#ffffff',
                fontWeight: '900',
                fontSize: '15px',
                border: `2px solid ${activeMenuTab === 'maps' ? '#f59e0b' : '#334155'}`,
                borderRadius: '10px',
                cursor: 'pointer',
                boxShadow: activeMenuTab === 'maps' ? '0 0 15px rgba(245, 158, 11, 0.4)' : 'none'
              }}
            >
              🗺️ [전장 맵 선택]
            </button>
          </div>

          {/* TAB 1: 🛒 DEDICATED ITEM SHOP VIEW */}
          {activeMenuTab === 'shop' && (
            <div style={{ background: '#131c2e', border: '2px solid #00ffcc', padding: '22px', borderRadius: '16px', marginBottom: '25px', boxShadow: '0 0 25px rgba(0, 255, 204, 0.25)' }}>
              <h2 style={{ fontSize: '22px', fontWeight: '900', color: '#00ffcc', marginBottom: '8px' }}>
                🛒 전설 특수 아이템 상점 (SPECIAL ITEM SHOP)
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '20px' }}>
                구매 시 1회권/효과가 즉시 적용됩니다! <strong>☁️ 하늘 천상 피버 날개</strong>를 구매하고 [F키]를 눌러 10초 무적 & 10배 골드 피버타임을 즐기세요!
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '15px' }}>
                {SHOP_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                      border: '2px solid #00ffcc',
                      borderRadius: '14px',
                      padding: '16px',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      justify: 'space-between',
                      boxShadow: '0 0 15px rgba(0, 255, 204, 0.15)'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '36px', marginBottom: '8px', textAlign: 'center' }}>{item.icon}</div>
                      <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#ffffff', marginBottom: '6px' }}>{item.name}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4', marginBottom: '12px', minHeight: '44px' }}>{item.desc}</div>
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', background: '#090d16', padding: '6px 10px', borderRadius: '6px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#f59e0b' }}>{item.price.toLocaleString()}G</span>
                        <span style={{ fontSize: '12px', color: '#00ffcc', fontWeight: '900' }}>현재 보유: {inventory[item.id] || 0}개</span>
                      </div>
                      <button
                        onClick={() => buyShopItem(item)}
                        style={{
                          width: '100%',
                          padding: '10px',
                          background: 'linear-gradient(135deg, #00ffcc, #3b82f6)',
                          color: '#000000',
                          fontWeight: '900',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontSize: '13px',
                          boxShadow: '0 0 10px rgba(0, 255, 204, 0.4)'
                        }}
                      >
                        구매하기 ({item.price.toLocaleString()}G) 🛒
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: 🎮 30 CHARACTERS HERO SELECTION VIEW */}
          {activeMenuTab === 'heroes' && (
            <div>
              {/* Grade Filter Tabs */}
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: '15px', flexWrap: 'wrap' }}>
                {gradeFilters.map((g) => (
                  <button
                    key={g}
                    onClick={() => setSelectedGradeFilter(g)}
                    style={{
                      padding: '6px 12px',
                      background: selectedGradeFilter === g ? '#00ffcc' : '#1e293b',
                      color: selectedGradeFilter === g ? '#000' : '#fff',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '11px',
                      fontWeight: 'bold'
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>

              <h3 style={{ fontSize: '16px', marginBottom: '12px', color: '#38bdf8' }}>🎮 30종 전 영웅 개별 고유 스킬 도감 ({unlockedCharIds.length} / {ALL_CHARACTERS.length})</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px', marginBottom: '25px', maxHeight: '450px', overflowY: 'auto', paddingRight: '5px' }}>
                {filteredChars.map((hero) => {
                  const isUnlocked = unlockedCharIds.includes(hero.id);
                  const isSelected = selectedClass.id === hero.id;

                  return (
                    <div
                      key={hero.id}
                      onClick={() => {
                        if (isUnlocked) setSelectedClass(hero);
                      }}
                      style={{
                        background: isUnlocked ? (isSelected ? 'rgba(0, 255, 204, 0.2)' : '#131c2e') : '#0f172a',
                        border: `2px solid ${isUnlocked ? (isSelected ? '#00ffcc' : hero.color) : '#334155'}`,
                        borderRadius: '10px',
                        padding: '12px',
                        cursor: isUnlocked ? 'pointer' : 'not-allowed',
                        textAlign: 'left',
                        opacity: isUnlocked ? 1 : 0.4,
                        position: 'relative'
                      }}
                    >
                      {!isUnlocked && (
                        <div style={{ position: 'absolute', top: '8px', right: '8px', background: '#ef4444', color: '#fff', fontSize: '9px', fontWeight: 'bold', padding: '2px 5px', borderRadius: '4px' }}>
                          🔒 뽑기 필요
                        </div>
                      )}

                      <div style={{ fontSize: '13px', fontWeight: 'bold', marginBottom: '3px' }}>{hero.name}</div>
                      <div style={{ fontSize: '10px', color: hero.color, fontWeight: 'bold', marginBottom: '3px' }}>[{hero.grade} CLASS]</div>
                      <div style={{ fontSize: '9px', color: '#00ffcc', fontWeight: 'bold', marginBottom: '3px' }}>⚡ {hero.specialSkill}</div>
                      <div style={{ fontSize: '9px', color: '#cbd5e1', lineHeight: '1.3' }}>{hero.desc}</div>

                      {isUnlocked && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            startGame(hero);
                          }}
                          style={{
                            marginTop: '8px',
                            width: '100%',
                            padding: '6px',
                            background: hero.color,
                            color: '#000000',
                            fontWeight: '900',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '11px'
                          }}
                        >
                          출격하기 🚀
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: 🗺️ MAP SELECTION VIEW */}
          {activeMenuTab === 'maps' && (
            <div>
              <h3 style={{ fontSize: '16px', color: '#ff00ff', marginBottom: '12px' }}>🗺️ 전장 맵 선택</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px', marginBottom: '25px' }}>
                {MAPS.map((map) => (
                  <div
                    key={map.id}
                    onClick={() => setSelectedMap(map)}
                    style={{
                      background: selectedMap.id === map.id ? 'rgba(255, 0, 255, 0.15)' : '#1e293b',
                      border: `2px solid ${selectedMap.id === map.id ? '#ff00ff' : '#334155'}`,
                      borderRadius: '12px',
                      padding: '16px',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>{map.name}</div>
                    <div style={{ fontSize: '11px', color: '#cbd5e1', marginBottom: '8px' }}>{map.desc}</div>
                    <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#f59e0b' }}>
                      보상 배율: {map.rewardMult}x | HP 배율: {map.enemyHpMult}x
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Gacha Result Modal Overlay */}
          {gachaResult && (
            <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(3, 7, 18, 0.9)', backdropFilter: 'blur(10px)', zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
              <h2 style={{ fontSize: '32px', fontWeight: '900', color: '#ff00ff', marginBottom: '20px' }}>🎉 30종 영웅 가챠 결과!</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'center', maxWidth: '850px', marginBottom: '30px' }}>
                {gachaResult.map((res, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#1e293b',
                      border: `2px solid ${res.color}`,
                      borderRadius: '12px',
                      padding: '12px',
                      minWidth: '150px',
                      textAlign: 'center',
                      boxShadow: `0 0 15px ${res.color}66`
                    }}
                  >
                    <div style={{ fontSize: '24px', marginBottom: '4px' }}>{res.name.split(' ')[0]}</div>
                    <div style={{ fontSize: '11px', fontWeight: '900', color: res.color }}>{res.name}</div>
                    <div style={{ fontSize: '9px', color: '#cbd5e1', marginTop: '4px' }}>{res.specialSkill}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => setGachaResult(null)}
                style={{ padding: '12px 30px', background: '#00ffcc', color: '#000', fontWeight: '900', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px' }}
              >
                확인 및 획득 완료! 🚀
              </button>
            </div>
          )}

          <form onSubmit={handleAdminCode} style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '15px' }}>
            <input
              type="text"
              placeholder="🔑 치트키 (ADMIN, GOD, COSMIC 입력 시 5,000,000G & 30종 전 캐릭터 해금)"
              value={adminCode}
              onChange={(e) => setAdminCode(e.target.value)}
              style={{ padding: '10px 15px', borderRadius: '8px', border: '1px solid #334155', background: '#0f172a', color: '#fff', width: '400px' }}
            />
            <button type="submit" style={{ padding: '10px 20px', background: '#00ffcc', color: '#000', fontWeight: 'bold', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
              적용
            </button>
          </form>
          {adminMsg && <div style={{ color: '#00ffcc', fontSize: '13px', marginTop: '10px' }}>{adminMsg}</div>}
        </div>
      )}

      {/* ⚔️ IN-GAME HUD & CANVAS */}
      {(gameState === 'playing' || gameState === 'levelup') && (
        <div style={{ position: 'relative', width: '100%', height: '80vh' }}>
          
          <div style={{ position: 'absolute', top: '15px', left: '20px', right: '20px', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', pointerEvents: 'none' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: '900', color: selectedClass.color }}>
                {selectedClass.name} (LV.{level}) | 🗺️ {selectedMap.name}
              </div>
              <div style={{ fontSize: '11px', color: '#00ffcc', fontWeight: 'bold' }}>
                ⚡ 고유스킬: {selectedClass.specialSkill}
              </div>
              <div style={{ width: '200px', height: '14px', background: '#334155', borderRadius: '7px', overflow: 'hidden', marginTop: '5px' }}>
                <div style={{ width: `${Math.max(0, (pStats.hp / pStats.maxHp) * 100)}%`, height: '100%', background: '#ef4444', transition: 'width 0.2s' }} />
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#00ffcc' }}>
                ⏱ 생존: {Math.floor(survivalTime)}초 | 💀 처치: {kills}
              </div>
              <div style={{ width: '250px', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden', marginTop: '5px' }}>
                <div style={{ width: `${(exp / nextExp) * 100}%`, height: '100%', background: '#00ffcc' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', pointerEvents: 'auto' }}>
              {/* HEAVEN FEVER TRIGGER BUTTON */}
              
              {/* 🎒 BAG / INVENTORY HUD BUTTON */}
              <button
                onClick={() => setIsBagOpen(true)}
                style={{
                  padding: '10px 16px',
                  background: 'linear-gradient(135deg, #00ffcc, #0284c7)',
                  border: 'none',
                  color: '#000000',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '900',
                  boxShadow: '0 0 15px rgba(0, 255, 204, 0.6)'
                }}
              >
                🎒 가방 (인벤토리)
              </button>

              <button
                onClick={triggerHeavenFeverTime}
                style={{
                  padding: '10px 16px',
                  background: gameRef.current.isHeavenFever
                    ? 'linear-gradient(135deg, #facc15, #f59e0b)'
                    : 'linear-gradient(135deg, #38bdf8, #8b5cf6)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '900',
                  boxShadow: '0 0 15px rgba(250, 204, 21, 0.6)'
                }}
              >
                ☁️ 하늘 천상 피버 (F키) [보유: {gameRef.current.feverCharges || 0}개]
              </button>

              <button
                onClick={triggerManualAttack}
                style={{
                  padding: '10px 18px',
                  background: manualCooldown > 0 ? '#475569' : 'linear-gradient(135deg, #ff00ff, #ef4444)',
                  border: 'none',
                  color: '#ffffff',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '900',
                  boxShadow: '0 0 15px rgba(255, 0, 255, 0.4)'
                }}
              >
                ⚔️ 32방향 초월 마도포 발사! (Space)
              </button>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onClick={triggerManualAttack}
            width={900}
            height={600}
            style={{ width: '100%', height: '100%', display: 'block', cursor: 'crosshair' }}
          />

          
          {/* 🎒 INVENTORY BAG MODAL OVERLAY (PAUSES GAME) */}
          {isBagOpen && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(3, 7, 18, 0.92)', backdropFilter: 'blur(12px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 60 }}>
              <h2 style={{ fontSize: '24px', fontWeight: '900', color: '#00ffcc', textShadow: '0 0 15px #00ffcc', marginBottom: '6px' }}>
                🎒 보유 아이템 가방 (전투 일시 정지)
              </h2>
              <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '20px' }}>
                가방 열림으로 전장이 일시 정지되었습니다! 사용을 원하는 아이템을 클릭하세요.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', maxWidth: '580px', width: '90%', marginBottom: '25px' }}>
                {SHOP_ITEMS.map((item) => {
                  const count = inventory[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      style={{
                        background: '#1e293b',
                        border: '1px solid #00ffcc',
                        borderRadius: '10px',
                        padding: '14px',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        justify: 'space-between'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff', marginBottom: '4px' }}>{item.name}</div>
                        <div style={{ fontSize: '10px', color: '#94a3b8', lineHeight: '1.3', marginBottom: '10px' }}>{item.desc}</div>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: '#00ffcc', fontWeight: '900' }}>보유: {count}개</span>
                        <button
                          onClick={() => useItemFromBag(item.id)}
                          style={{
                            padding: '6px 14px',
                            background: count > 0 ? 'linear-gradient(135deg, #00ffcc, #3b82f6)' : '#475569',
                            color: count > 0 ? '#000000' : '#ffffff',
                            fontWeight: '900',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: count > 0 ? 'pointer' : 'not-allowed',
                            fontSize: '11px'
                          }}
                        >
                          {count > 0 ? '사용하기 ✨' : '보유 없음'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                onClick={() => setIsBagOpen(false)}
                style={{
                  padding: '10px 28px',
                  background: 'linear-gradient(135deg, #00ffcc, #0284c7)',
                  color: '#000000',
                  fontWeight: '900',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '15px',
                  boxShadow: '0 0 15px rgba(0, 255, 204, 0.4)'
                }}
              >
                ▶️ 가방 닫고 전투 재개 (RESUME)
              </button>
            </div>
          )}

          {/* 🌟 LEVEL UP CARD MODAL */}
          {gameState === 'levelup' && (
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(3, 7, 18, 0.88)', backdropFilter: 'blur(12px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 50 }}>
              <div style={{ fontSize: '12px', fontWeight: '900', color: '#ff00ff', letterSpacing: '3px', marginBottom: '4px' }}>CHOOSE YOUR POWER UP</div>
              <h2 style={{ fontSize: '36px', fontWeight: '900', color: '#00ffcc', textShadow: '0 0 20px #00ffcc88', marginBottom: '5px' }}>🎉 LEVEL UP SLOTS!</h2>
              <p style={{ color: '#cbd5e1', fontSize: '14px', marginBottom: '20px' }}>원하는 스킬 능력을 선택하여 전장을 지배하세요!</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '15px', maxWidth: '850px', width: '92%', marginBottom: '20px' }}>
                {upgradeOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => applyUpgrade(opt)}
                    style={{
                      background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
                      border: `2px solid ${opt.rarityColor || '#00ffcc'}`,
                      borderRadius: '16px',
                      padding: '20px 15px',
                      cursor: 'pointer',
                      textAlign: 'center',
                      boxShadow: `0 0 20px ${opt.rarityColor || '#00ffcc'}44`,
                      transition: 'all 0.2s ease-in-out',
                      position: 'relative',
                      overflow: 'hidden'
                    }}
                  >
                    {opt.rarity && (
                      <div style={{ fontSize: '10px', fontWeight: '900', color: '#000', background: opt.rarityColor, borderRadius: '20px', padding: '3px 8px', display: 'inline-block', marginBottom: '10px' }}>
                        {opt.rarity}
                      </div>
                    )}
                    <div style={{ fontSize: '42px', marginBottom: '10px' }}>{opt.icon}</div>
                    <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>{opt.name}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', lineHeight: '1.4', minHeight: '34px' }}>{opt.desc}</div>
                    <button style={{ marginTop: '15px', width: '100%', padding: '10px 0', background: opt.rarityColor || '#00ffcc', color: '#000', fontWeight: '900', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '13px' }}>
                      선택하기
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={generateUpgradeChoices}
                style={{
                  padding: '10px 24px',
                  background: 'linear-gradient(135deg, #a855f7, #3b82f6)',
                  color: '#ffffff',
                  fontWeight: '900',
                  border: 'none',
                  borderRadius: '30px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  boxShadow: '0 0 15px rgba(168, 85, 247, 0.4)'
                }}
              >
                🎲 스킬 선택지 새로고침 (Reroll)
              </button>
            </div>
          )}

        </div>
      )}

      {/* 💀 GAME OVER SCREEN */}
      {gameState === 'gameover' && (
        <div style={{ padding: '60px 20px', textAlign: 'center' }}>
          <h1 style={{ fontSize: '48px', color: '#ef4444', fontWeight: '900', marginBottom: '15px' }}>💀 GAME OVER</h1>
          <p style={{ fontSize: '18px', color: '#cbd5e1', marginBottom: '25px' }}>
            생존 시간: {Math.floor(survivalTime)}초 | 처치 수: {kills}마리
          </p>
          <button
            onClick={() => setGameState('menu')}
            style={{ padding: '14px 28px', background: '#00ffcc', color: '#000', fontWeight: '900', fontSize: '16px', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
          >
            로비로 돌아가기 🚀
          </button>
        </div>
      )}

    </div>
  );
}
