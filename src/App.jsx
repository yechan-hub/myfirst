import React, { useState } from 'react'
import LadderGame from './LadderGame.jsx'
import MysteryGame from './MysteryGame.jsx'
import AmongUsGame from './AmongUsGame.jsx'
import FpsGame from './FpsGame.jsx'
import MathPlanetGame from './MathPlanetGame.jsx'
import NeonRunnerGame from './NeonRunnerGame.jsx'
import ArcaneDuelGame from './ArcaneDuelGame.jsx'
import MonsterCatchGame from './MonsterCatchGame.jsx'
import CyberSurvivorGame from './CyberSurvivorGame.jsx'
import FruitMergeGame from './FruitMergeGame.jsx'

const GAMES = [
  {
    id: 'fruit-merge',
    emoji: '🍉',
    title: '과일 합치기 (Fruit Merge)',
    desc: '같은 과일끼리 합쳐서 체리부터 수박까지! 선을 넘기지 않게 조심하세요.',
    sub: '🍉 신규 퍼즐 강추'
  },
  {
    id: 'neon-survivor',
    emoji: '🌌',
    title: '네온 서바이버 (Neon Survivor)',
    desc: '몰려오는 적을 자동 공격으로 물리치고 레벨업 능력을 골라 최대한 오래 살아남으세요!',
    sub: '🌌 신규 서바이벌'
  },
  {
    id: 'cyber-survivor',
    emoji: '🔥',
    title: '갓 슬레이어: 무한 서바이버 (God Slayer)',
    desc: '4종 클래스(슈퍼해커, 갓, 전설 드래곤, 뇌전)로 자동 레이저·미사일·회전검 콤보 강화 & 울트라 보스 소탕 2D 로그라이크!',
    sub: '🔥 초강추 신규 로그라이크'
  },
  {
    id: 'monster-catch',
    emoji: '🐾',
    title: '몬스터 포획 파크 (Monster Catch)',
    desc: '야생의 희귀/전설/갓/슈퍼해커 몬스터들을 몬스터 볼로 조준 포획하고 도감을 완성하세요!',
    sub: '신규 🐾 몬스터 포획 강추'
  },
  {
    id: 'neon-runner',
    emoji: '⚡',
    title: '네온 서킷 러너 (Neon Runner)',
    desc: '45종 캐릭터(갓/슈퍼해커 등급)로 극악 장애물 돌파 및 50배 골드 파밍!',
    sub: '인기 ⚡ 45종 캐릭터 가챠'
  },
  {
    id: 'arcane-duel',
    emoji: '🔮',
    title: '아케인 스펠 듀얼 (Spell Duel)',
    desc: '화면의 마법 커맨드를 순발력 있게 빠른 속도로 조합하여 마왕의 무적 결계를 파괴하세요!',
    sub: '신규 🔮 반응속도 콤보'
  },
  { 
    id: 'fps', 
    emoji: '🔫', 
    title: '3D/2D 우주선 서바이벌 FPS', 
    desc: '외계 침입자와 주술사 수호자들을 소탕하고 원자로 코어를 파괴하여 전장을 탈출하세요.',
    sub: '난이도: ⭐⭐⭐⭐'
  },
  { 
    id: 'amongus', 
    emoji: '🚀', 
    title: '어몽어스 우주선 게임', 
    desc: '싱글 시나리오 미션 탑재! 목격자 봇의 비상벨 도주를 차단하고 회의실 투표에서 승리하세요.',
    sub: '난이도: ⭐⭐⭐'
  },
  { 
    id: 'mystery', 
    emoji: '🕵️', 
    title: '명탐정 추리 게임', 
    desc: '용의자의 알리바이 진술과 내 목격 로그를 교차 분석하여 모순을 품은 진짜 범인을 색출하세요.',
    sub: '난이도: ⭐⭐'
  },
  {
    id: 'math-planet',
    emoji: '🪐',
    title: '수학 행성 탐험대',
    desc: '문제를 풀어 우주선 연료를 모으고 다섯 행성을 탐험하세요. 시간제한 없이 힌트와 함께 배울 수 있어요.',
    sub: '추천: 초등 1~4학년'
  },
  { 
    id: 'ladder', 
    emoji: '🪜', 
    title: '사다리 타기 게임', 
    desc: '운명을 결정하는 직관적인 무작위 사다리 경로 타기 시뮬레이터입니다.',
    sub: '난이도: ⭐'
  },
]

export default function App() {
  const [game, setGame] = useState('fruit-merge')

  if (game) {
    return (
      <div style={{ minHeight: '100vh', background: '#030712', padding: '20px 10px' }}>
        <button 
          className="hologram-back-btn" 
          onClick={() => setGame(null)}
          style={{
            position: 'fixed',
            top: '20px',
            left: '20px',
            zIndex: 100,
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(8px)',
            border: '1px solid #38bdf8',
            color: '#38bdf8',
            padding: '10px 18px',
            borderRadius: '8px',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 0 15px rgba(56, 189, 248, 0.3)'
          }}
        >
          ← 메인 메뉴로 복귀
        </button>

        <div style={{ paddingTop: '50px' }}>
          {game === 'neon-survivor' ? (
            <iframe src="/neon-survivor/index.html" title="Neon Survivor" style={{ width: '100%', height: 'calc(100vh - 110px)', border: 'none', borderRadius: 16 }} />
          ) : game === 'fruit-merge' ? (
            <FruitMergeGame />
          ) : game === 'cyber-survivor' ? (
            <CyberSurvivorGame />
          ) : game === 'monster-catch' ? (
            <MonsterCatchGame />
          ) : game === 'neon-runner' ? (
            <NeonRunnerGame />
          ) : game === 'arcane-duel' ? (
            <ArcaneDuelGame />
          ) : game === 'math-planet' ? (
            <MathPlanetGame />
          ) : game === 'ladder' ? (
            <LadderGame />
          ) : game === 'amongus' ? (
            <AmongUsGame />
          ) : game === 'fps' ? (
            <FpsGame />
          ) : (
            <MysteryGame />
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="terminal-frame">
      {/* 🌌 Space Starfield Background */}
      <div className="terminal-stars" />
      <div className="terminal-nebula" />

      <div className="terminal-main-deck" style={{ padding: '40px 20px', maxWidth: '840px', width: '100%', margin: '0 auto' }}>
        <header className="terminal-header" style={{ marginBottom: '30px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: '900', letterSpacing: '1px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', background: 'linear-gradient(135deg, #c084fc, #38bdf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            <span>🎮</span> 미니게임 천국 포털
          </h1>
          <p className="sub-label" style={{ color: '#60a5fa', fontWeight: 'bold', fontSize: '13px', marginTop: '8px', letterSpacing: '0.5px' }}>
            플레이를 원하는 미니게임 카드를 선택해 주세요.
          </p>
        </header>

        <div className="game-menu" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
          {GAMES.map((g) => (
            <button key={g.id} className={`game-card ${g.id}`} onClick={() => setGame(g.id)} style={{ borderStyle: 'solid', borderWidth: '1px', textAlign: 'left', cursor: 'pointer' }}>
              <span className="game-emoji" style={{ fontSize: '32px' }}>{g.emoji}</span>
              <span className="game-title" style={{ fontSize: '17px', fontWeight: '800', marginTop: '8px', display: 'block' }}>{g.title}</span>
              <span className="game-desc" style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.5', marginTop: '8px', display: 'block' }}>{g.desc}</span>
              <div className="game-card-meta" style={{ marginTop: '14px', display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#cbd5e1' }}>
                <span>
                  <strong>{g.sub}</strong>
                </span>
                <span style={{ color: '#22c55e', fontWeight: 'bold' }}>ONLINE</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
