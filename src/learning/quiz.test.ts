import { describe, expect, it } from 'vitest'
import { roots, words } from '../data/roots'
import { buildQuiz } from './quiz'

describe('Quiz seçenekleri', () => {
  it('üç tipte, dört farklı seçenekli ve tek doğru cevaplı sorular üretir', () => {
    const questions = buildQuiz(roots, words, () => 0.37)
    expect(questions).toHaveLength(9)
    expect(new Set(questions.map(({ type }) => type))).toEqual(new Set(['root', 'parts', 'word']))
    for (const { options, answer } of questions) {
      expect(options).toHaveLength(4)
      expect(new Set(options.map((option) => option.toLocaleLowerCase('tr'))).size).toBe(4)
      expect(options.filter((option) => option === answer)).toHaveLength(1)
    }
    const used = questions.flatMap(({ word }) => word ? [word.word] : [])
    expect(new Set(used).size).toBe(used.length)
  })

  it('ilk gün yalnızca kök sorabilir ve yetersiz veriyle tekrarlı şık üretmez', () => {
    expect(buildQuiz(roots.slice(0, 3), words.slice(0, 3))).toEqual([])
    expect(buildQuiz(roots, []).every(({ type }) => type === 'root')).toBe(true)
    const quiz = buildQuiz(roots, words.slice(0, 4), () => 0.5)
    const allowed = new Set(words.slice(0, 4).map(({ word }) => word))
    for (const question of quiz.filter(({ type }) => type === 'word')) {
      expect(question.options.every((option) => allowed.has(option))).toBe(true)
    }
  })
})
