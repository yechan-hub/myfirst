import { describe, expect, it } from 'vitest'
import { checkAnswer, createRound, getHint } from './mathPlanet.js'

describe('mathPlanet', () => {
  it.each([1, 2, 3, 4])('%i학년 문제는 같은 seed로 재현된다', (grade) => {
    expect(createRound({ grade, seed: 42 })).toEqual(createRound({ grade, seed: 42 }))
  })

  it('1학년 문제의 결과는 0부터 20 사이다', () => {
    for (let seed = 1; seed <= 100; seed += 1) {
      const round = createRound({ grade: 1, seed })
      expect(round.answer).toBeGreaterThanOrEqual(0)
      expect(round.answer).toBeLessThanOrEqual(20)
    }
  })

  it('4학년 나눗셈 문제는 나머지 없이 나누어진다', () => {
    for (let seed = 1; seed <= 100; seed += 1) {
      const round = createRound({ grade: 4, seed })
      if (round.operator === '÷') expect(round.left % round.right).toBe(0)
    }
  })

  it('빈 답은 오답이고 숫자가 같으면 정답이다', () => {
    const round = createRound({ grade: 3, seed: 7 })
    expect(checkAnswer(round, '')).toBe(false)
    expect(checkAnswer(round, String(round.answer))).toBe(true)
  })

  it('문제에 맞는 단계형 힌트를 제공한다', () => {
    const round = createRound({ grade: 2, seed: 3 })
    expect(getHint(round, 1).length).toBeGreaterThan(5)
    expect(getHint(round, 2)).not.toBe(getHint(round, 1))
  })
})

