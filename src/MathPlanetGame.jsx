import { useMemo, useState } from 'react'
import { GRADE_LEVELS, PLANETS, checkAnswer, createRound, getHint } from './mathPlanet.js'

const TOTAL_ROUNDS = 10

function makeSeed() {
  return Date.now() + Math.floor(Math.random() * 10000)
}

export default function MathPlanetGame() {
  const [phase, setPhase] = useState('intro')
  const [grade, setGrade] = useState(1)
  const [roundIndex, setRoundIndex] = useState(0)
  const [round, setRound] = useState(() => createRound({ grade: 1, seed: makeSeed() }))
  const [answer, setAnswer] = useState('')
  const [attempts, setAttempts] = useState(0)
  const [hintStep, setHintStep] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const [score, setScore] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [fuel, setFuel] = useState(0)

  const planetIndex = Math.min(PLANETS.length - 1, Math.floor(roundIndex / 2))
  const planet = PLANETS[planetIndex]
  const progress = Math.round((roundIndex / TOTAL_ROUNDS) * 100)
  const stars = useMemo(() => {
    if (correctCount >= 9) return 3
    if (correctCount >= 7) return 2
    return 1
  }, [correctCount])

  function startGame() {
    setRoundIndex(0)
    setRound(createRound({ grade, seed: makeSeed() }))
    setAnswer('')
    setAttempts(0)
    setHintStep(0)
    setFeedback(null)
    setScore(0)
    setCorrectCount(0)
    setFuel(0)
    setPhase('playing')
  }

  function submitAnswer(event) {
    event.preventDefault()
    if (feedback?.correct || answer.trim() === '') return

    if (checkAnswer(round, answer)) {
      const earned = Math.max(5, 10 - attempts * 2 - hintStep)
      setScore((value) => value + earned)
      setCorrectCount((value) => value + 1)
      setFuel((value) => Math.min(100, value + 10))
      setFeedback({ correct: true, text: `정답이에요! 연료 ${earned}점을 모았어요. 🚀` })
      return
    }

    const nextAttempts = attempts + 1
    setAttempts(nextAttempts)
    setAnswer('')
    setFeedback({
      correct: false,
      text: nextAttempts >= 2
        ? `괜찮아요. 답은 ${round.answer}이에요. 힌트를 보고 한 번 직접 입력해 보세요!`
        : '거의 다 왔어요! 천천히 다시 생각해 볼까요?',
    })
    setHintStep((value) => Math.max(1, value))
  }

  function showHint() {
    setHintStep((value) => Math.min(2, value + 1))
  }

  function nextRound() {
    const nextIndex = roundIndex + 1
    if (nextIndex >= TOTAL_ROUNDS) {
      setPhase('complete')
      return
    }
    setRoundIndex(nextIndex)
    setRound(createRound({ grade, seed: makeSeed() + nextIndex }))
    setAnswer('')
    setAttempts(0)
    setHintStep(0)
    setFeedback(null)
  }

  if (phase === 'intro') {
    return (
      <main className="math-planet">
        <section className="math-planet__panel math-planet__intro">
          <div className="math-planet__hero" aria-hidden="true">🚀</div>
          <p className="math-planet__eyebrow">SPACE MATH ADVENTURE</p>
          <h1>수학 행성 탐험대</h1>
          <p className="math-planet__lead">수학 문제를 풀어 우주선 연료를 모으고 다섯 행성을 탐험해요!</p>

          <fieldset className="math-planet__grades">
            <legend>나에게 맞는 학년을 골라 주세요</legend>
            {GRADE_LEVELS.map((level) => (
              <button
                type="button"
                key={level.grade}
                className={grade === level.grade ? 'is-selected' : ''}
                aria-pressed={grade === level.grade}
                onClick={() => setGrade(level.grade)}
              >
                <strong>{level.label}</strong>
                <span>{level.topic}</span>
              </button>
            ))}
          </fieldset>

          <button type="button" className="math-planet__primary" onClick={startGame}>
            탐험 시작하기 🚀
          </button>
          <p className="math-planet__comfort">⏱ 시간제한이 없어요 · 💡 언제든 힌트를 볼 수 있어요</p>
        </section>
      </main>
    )
  }

  if (phase === 'complete') {
    return (
      <main className="math-planet">
        <section className="math-planet__panel math-planet__complete">
          <div className="math-planet__trophy" aria-hidden="true">🏆</div>
          <p className="math-planet__eyebrow">MISSION COMPLETE</p>
          <h1>보물별에 도착했어요!</h1>
          <div className="math-planet__stars" aria-label={`별 ${stars}개`}>
            {[1, 2, 3].map((value) => <span key={value} className={value <= stars ? 'on' : ''}>★</span>)}
          </div>
          <p className="math-planet__result">10문제 중 <strong>{correctCount}문제</strong>를 스스로 해결했어요.</p>
          <dl className="math-planet__summary">
            <div><dt>모은 연료</dt><dd>{fuel}%</dd></div>
            <div><dt>탐험 점수</dt><dd>{score}점</dd></div>
            <div><dt>배운 내용</dt><dd>{GRADE_LEVELS[grade - 1].topic}</dd></div>
          </dl>
          <p className="math-planet__praise">틀려도 다시 도전한 것이 진짜 멋진 탐험이에요!</p>
          <button type="button" className="math-planet__primary" onClick={startGame}>같은 학년 다시 탐험</button>
          <button type="button" className="math-planet__secondary" onClick={() => setPhase('intro')}>학년 다시 고르기</button>
        </section>
      </main>
    )
  }

  return (
    <main className="math-planet">
      <section className="math-planet__panel">
        <header className="math-planet__status">
          <div>
            <span className="math-planet__planet-icon" style={{ '--planet-color': planet.color }}>{planet.emoji}</span>
            <div><small>현재 목적지</small><strong>{planet.name}</strong></div>
          </div>
          <div className="math-planet__score"><small>탐험 점수</small><strong>{score}</strong></div>
        </header>

        <div className="math-planet__route" aria-label={`전체 ${TOTAL_ROUNDS}문제 중 ${roundIndex + 1}번째`}>
          <div className="math-planet__route-label"><span>문제 {roundIndex + 1} / {TOTAL_ROUNDS}</span><span>연료 {fuel}%</span></div>
          <div className="math-planet__track"><span style={{ width: `${progress}%` }} /></div>
          <div className="math-planet__worlds" aria-hidden="true">
            {PLANETS.map((item, index) => <span key={item.name} className={index <= planetIndex ? 'visited' : ''}>{item.emoji}</span>)}
          </div>
        </div>

        <section className="math-planet__question" aria-live="polite">
          <p>{GRADE_LEVELS[grade - 1].label} · {GRADE_LEVELS[grade - 1].topic}</p>
          <h2>{round.prompt}</h2>
          <form onSubmit={submitAnswer}>
            <label htmlFor="math-answer">정답</label>
            <input
              id="math-answer"
              type="number"
              inputMode="numeric"
              value={answer}
              disabled={feedback?.correct}
              onChange={(event) => setAnswer(event.target.value)}
              placeholder="숫자를 써 주세요"
              autoFocus
            />
            {!feedback?.correct && <button className="math-planet__primary" type="submit">정답 확인</button>}
          </form>

          {feedback && <div className={`math-planet__feedback ${feedback.correct ? 'correct' : 'retry'}`}>{feedback.text}</div>}
          {hintStep > 0 && <div className="math-planet__hint">💡 {getHint(round, hintStep)}</div>}

          <div className="math-planet__actions">
            {!feedback?.correct && hintStep < 2 && <button type="button" className="math-planet__secondary" onClick={showHint}>힌트 {hintStep ? '한 번 더' : '보기'}</button>}
            {feedback?.correct && <button type="button" className="math-planet__primary" onClick={nextRound}>{roundIndex + 1 === TOTAL_ROUNDS ? '탐험 결과 보기' : '다음 행성으로'}</button>}
          </div>
        </section>
      </section>
    </main>
  )
}

