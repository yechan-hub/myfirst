import React, { useState, useEffect, useRef } from 'react';

// === Web Audio Sound Synthesizer for Arcane Duel ===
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
  playKeySuccess() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(523.25, t); // C5
    osc.frequency.setValueAtTime(659.25, t + 0.05); // E5
    gain.gain.setValueAtTime(0.15, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.1);
  }
  playCastSpell() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(440, t);
    osc.frequency.exponentialRampToValueAtTime(1200, t + 0.25);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.25);
  }
  playFail() {
    this.init();
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(80, t + 0.2);
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.2);
  }
}

const sfx = new SoundSynthesizer();

const COMMAND_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
const KEY_ICONS = {
  ArrowUp: '⬆️',
  ArrowDown: '⬇️',
  ArrowLeft: '⬅️',
  ArrowRight: '➡️',
  Space: '⚡'
};

const SPELLS = [
  { name: '🔥 파이어볼', color: '#ef4444', len: 4 },
  { name: '❄️ 프로스트 노바', color: '#38bdf8', len: 4 },
  { name: '⚡ 썬더 스트라이크', color: '#facc15', len: 5 },
  { name: '🌌 아카식 노바 (Ultimate)', color: '#c084fc', len: 6 }
];

export default function ArcaneDuelGame() {
  const [gameState, setGameState] = useState('menu'); // 'menu', 'playing', 'gameover'
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  const [currentSpell, setCurrentSpell] = useState(SPELLS[0]);
  const [commandSequence, setCommandSequence] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [castEffect, setCastEffect] = useState(null);

  const timerRef = useRef(null);

  const generateNewSpell = () => {
    const spell = SPELLS[Math.floor(Math.random() * SPELLS.length)];
    const seq = [];
    for (let i = 0; i < spell.len; i++) {
      seq.push(COMMAND_KEYS[Math.floor(Math.random() * COMMAND_KEYS.length)]);
    }
    setCurrentSpell(spell);
    setCommandSequence(seq);
    setCurrentIndex(0);
  };

  const startGame = () => {
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setTimeLeft(30);
    setGameState('playing');
    generateNewSpell();
  };

  useEffect(() => {
    if (gameState === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            setGameState('gameover');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'playing') return;

      const targetKey = commandSequence[currentIndex];
      if (e.code === targetKey || (targetKey === 'Space' && e.code === 'Space')) {
        e.preventDefault();
        sfx.playKeySuccess();

        if (currentIndex + 1 >= commandSequence.length) {
          // Spell Cast Success!
          sfx.playCastSpell();
          const bonus = (combo + 1) * 100;
          setScore((prev) => prev + bonus);
          setCombo((prev) => {
            const next = prev + 1;
            setMaxCombo((m) => Math.max(m, next));
            return next;
          });

          // Show Spell Cast Visual Banner
          setCastEffect({ name: currentSpell.name, color: currentSpell.color });
          setTimeout(() => setCastEffect(null), 800);

          generateNewSpell();
        } else {
          setCurrentIndex((prev) => prev + 1);
        }
      } else if (COMMAND_KEYS.includes(e.code) || e.code === 'Space') {
        // Wrong Key Press
        e.preventDefault();
        sfx.playFail();
        setCombo(0);
        setCurrentIndex(0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, commandSequence, currentIndex, combo, currentSpell]);

  return (
    <div style={{ maxWidth: '640px', margin: '0 auto', textAlign: 'center', color: '#f8fafc', fontFamily: 'sans-serif' }}>
      {/* Header HUD */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', padding: '0 8px' }}>
        <h2 style={{ margin: 0, fontSize: '22px', fontWeight: '900', color: '#c084fc', display: 'flex', alignItems: 'center', gap: '8px' }}>
          🔮 아케인 스펠 듀얼 <span style={{ fontSize: '12px', color: '#facc15', padding: '2px 8px', border: '1px solid #facc15', borderRadius: '12px' }}>SPELL COMBO</span>
        </h2>
        <div style={{ fontSize: '15px', fontWeight: 'bold', display: 'flex', gap: '16px' }}>
          <span>⏱️ 남은 시간: <span style={{ color: timeLeft <= 5 ? '#ef4444' : '#38bdf8' }}>{timeLeft}s</span></span>
          <span>🔥 콤보: <span style={{ color: '#ec4899' }}>{combo}</span> (Max: {maxCombo})</span>
        </div>
      </div>

      {/* Main Duel Stage Frame */}
      <div style={{ position: 'relative', width: '100%', height: '360px', borderRadius: '12px', background: 'radial-gradient(circle at center, #1e1b4b 0%, #030712 100%)', border: '2px solid #6366f1', boxShadow: '0 0 30px rgba(99, 102, 241, 0.4)', overflow: 'hidden', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        
        {/* Cast Spell FX Overlay Banner */}
        {castEffect && (
          <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '28px', fontWeight: '900', color: castEffect.color, textShadow: `0 0 20px ${castEffect.color}`, animation: 'pulse 0.4s ease-out', zIndex: 10 }}>
            ✨ {castEffect.name} 발동! (+{(combo + 1) * 100} PTS)
          </div>
        )}

        {gameState === 'menu' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontSize: '56px', marginBottom: '10px' }}>🔮🧙‍♂️</div>
            <h1 style={{ margin: '0 0 10px 0', fontSize: '28px', color: '#a855f7', textShadow: '0 0 15px #a855f7' }}>아케인 스펠 듀얼</h1>
            <p style={{ color: '#94a3b8', fontSize: '13px', maxWidth: '420px', lineHeight: '1.6', marginBottom: '24px' }}>
              제한 시간 30초 동안 커맨드 주문을 정확하고 빠르게 연속 완성하세요!<br />
              콤보가 연속될수록 대미지 스코어 폭발!
            </p>
            <button
              onClick={startGame}
              style={{ padding: '12px 32px', fontSize: '16px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #6366f1, #a855f7)', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 0 20px rgba(99, 102, 241, 0.6)' }}
            >
              🔥 마법 결투 개시 (DUEL START)
            </button>
          </div>
        )}

        {gameState === 'playing' && (
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            {/* Score HUD */}
            <div style={{ fontSize: '32px', fontWeight: '900', color: '#facc15', textShadow: '0 0 15px rgba(250, 204, 21, 0.5)', marginBottom: '16px' }}>
              {score} <span style={{ fontSize: '14px', color: '#94a3b8' }}>SCORE</span>
            </div>

            {/* Current Spell Title */}
            <div style={{ fontSize: '20px', fontWeight: '800', color: currentSpell.color, marginBottom: '24px', padding: '6px 16px', background: 'rgba(15, 23, 42, 0.6)', borderRadius: '20px', border: `1px solid ${currentSpell.color}` }}>
              주문 시전: {currentSpell.name}
            </div>

            {/* Command Sequence Display */}
            <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', marginBottom: '30px' }}>
              {commandSequence.map((key, idx) => {
                const isCompleted = idx < currentIndex;
                const isCurrent = idx === currentIndex;
                return (
                  <div
                    key={idx}
                    style={{
                      width: '56px',
                      height: '56px',
                      borderRadius: '12px',
                      background: isCompleted ? '#22c55e' : isCurrent ? '#6366f1' : '#1e293b',
                      border: isCurrent ? '2px solid #a855f7' : '1px solid #334155',
                      boxShadow: isCurrent ? '0 0 20px #a855f7' : isCompleted ? '0 0 10px #22c55e' : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '26px',
                      color: isCompleted || isCurrent ? '#ffffff' : '#64748b',
                      transform: isCurrent ? 'scale(1.15)' : 'scale(1)',
                      transition: 'all 0.15s ease-out'
                    }}
                  >
                    {KEY_ICONS[key]}
                  </div>
                );
              })}
            </div>

            <p style={{ color: '#94a3b8', fontSize: '12px', margin: 0 }}>
              💡 표시된 방향키와 <b>Space Bar(⚡)</b>를 빠르게 누르세요! (틀리면 콤보 리셋)
            </p>
          </div>
        )}

        {gameState === 'gameover' && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2 style={{ color: '#facc15', fontSize: '32px', margin: '0 0 10px 0', textShadow: '0 0 12px #facc15' }}>🏆 결투 완료!</h2>
            <p style={{ color: '#cbd5e1', fontSize: '18px', margin: '0 0 8px 0' }}>
              최종 마법 스코어: <strong style={{ color: '#38bdf8', fontSize: '24px' }}>{score}</strong>
            </p>
            <p style={{ color: '#94a3b8', fontSize: '14px', margin: '0 0 24px 0' }}>
              최대 콤보: <strong style={{ color: '#ec4899' }}>{maxCombo} Combo</strong>
            </p>
            <button
              onClick={startGame}
              style={{ padding: '12px 28px', fontSize: '15px', fontWeight: '900', color: '#ffffff', background: 'linear-gradient(135deg, #a855f7, #ec4899)', border: 'none', borderRadius: '8px', cursor: 'pointer', boxShadow: '0 0 15px rgba(168, 85, 247, 0.5)' }}
            >
              🔄 다시 도전 (RETRY)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
