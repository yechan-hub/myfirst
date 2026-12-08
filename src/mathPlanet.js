export const GRADE_LEVELS = [
  { grade: 1, label: '1학년', topic: '20까지 덧셈·뺄셈' },
  { grade: 2, label: '2학년', topic: '100까지 덧셈·뺄셈' },
  { grade: 3, label: '3학년', topic: '구구단' },
  { grade: 4, label: '4학년', topic: '곱셈·나눗셈' },
]

export const PLANETS = [
  { name: '덧셈별', emoji: '🌕', color: '#fbbf24' },
  { name: '반짝별', emoji: '🪐', color: '#a78bfa' },
  { name: '초록별', emoji: '🌍', color: '#34d399' },
  { name: '얼음별', emoji: '🔵', color: '#60a5fa' },
  { name: '보물별', emoji: '🌟', color: '#fb7185' },
]

function createSeededRandom(seed) {
  let value = (Number(seed) || 1) >>> 0
  return () => {
    value += 0x6d2b79f5
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const integer = (random, min, max) => Math.floor(random() * (max - min + 1)) + min

export function createRound({ grade = 1, seed = Date.now() } = {}) {
  const safeGrade = Math.min(4, Math.max(1, Number(grade) || 1))
  const random = createSeededRandom(seed)
  let left
  let right
  let operator
  let answer

  if (safeGrade === 1) {
    operator = random() < 0.55 ? '+' : '−'
    if (operator === '+') {
      left = integer(random, 1, 15)
      right = integer(random, 1, 20 - left)
      answer = left + right
    } else {
      left = integer(random, 5, 20)
      right = integer(random, 1, left)
      answer = left - right
    }
  } else if (safeGrade === 2) {
    operator = random() < 0.5 ? '+' : '−'
    if (operator === '+') {
      left = integer(random, 10, 80)
      right = integer(random, 5, 100 - left)
      answer = left + right
    } else {
      left = integer(random, 20, 100)
      right = integer(random, 5, left)
      answer = left - right
    }
  } else if (safeGrade === 3) {
    operator = '×'
    left = integer(random, 2, 9)
    right = integer(random, 2, 9)
    answer = left * right
  } else {
    operator = random() < 0.5 ? '×' : '÷'
    if (operator === '×') {
      left = integer(random, 2, 12)
      right = integer(random, 2, 12)
      answer = left * right
    } else {
      answer = integer(random, 2, 12)
      right = integer(random, 2, 9)
      left = answer * right
    }
  }

  return {
    id: `${safeGrade}-${seed}`,
    grade: safeGrade,
    left,
    right,
    operator,
    answer,
    prompt: `${left} ${operator} ${right} = ?`,
  }
}

export function checkAnswer(round, answer) {
  if (!round || String(answer).trim() === '') return false
  return Number(answer) === round.answer
}

export function getHint(round, step = 1) {
  if (!round) return ''
  const { left, right, operator, answer } = round

  if (operator === '+') {
    return step === 1
      ? `${left}에서 시작해서 ${right}만큼 앞으로 세어 보세요.`
      : `${right}을(를) 10과 나머지로 나누어 더하면 더 쉬워요.`
  }
  if (operator === '−') {
    return step === 1
      ? `${left}에서 ${right}만큼 뒤로 세어 보세요.`
      : `${answer}에 ${right}을(를) 더하면 ${left}이(가) 되는지 확인해 보세요.`
  }
  if (operator === '×') {
    return step === 1
      ? `${left}이(가) ${right}묶음 있다고 생각해 보세요.`
      : `${Array(Math.min(right, 6)).fill(left).join(' + ')}${right > 6 ? ' + …' : ''}처럼 같은 수를 여러 번 더해요.`
  }
  return step === 1
    ? `${left}을(를) ${right}개씩 똑같이 나누어 보세요.`
    : `${right} × □ = ${left}에서 □에 들어갈 수를 찾아보세요.`
}

