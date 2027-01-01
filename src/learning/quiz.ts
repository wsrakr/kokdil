import type { Root, Word } from '../data/roots'

export interface Question {
  type: 'root' | 'parts' | 'word'
  answer: string
  options: string[]
  root?: Root
  word?: Word
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[result[index], result[other]] = [result[other], result[index]]
  }
  return result
}

const normalize = (text: string) => text.trim().toLocaleLowerCase('tr')
const meanings = (text: string) => normalize(text).split(/\s*[,;/]\s*/)
const overlaps = (a: string, b: string) => meanings(a).some((meaning) => meanings(b).includes(meaning))

function optionsFor(answer: string, pool: string[], random: () => number) {
  const options = [answer]
  for (const candidate of shuffle(pool, random)) {
    if (options.some((option) => overlaps(option, candidate))) continue
    options.push(candidate)
    if (options.length === 4) return shuffle(options, random)
  }
  return []
}

export function buildQuiz(roots: Root[], words: Word[], random = Math.random): Question[] {
  const rootQuestions = shuffle(roots, random).flatMap((root): Question[] => {
    const answer = root.meaningTr
    const options = optionsFor(answer, roots.map((item) => item.meaningTr), random)
    return options.length ? [{ type: 'root', root, answer, options }] : []
  })
  const wordQuestions = shuffle(words, random).flatMap((word) => {
    const partsOptions = optionsFor(word.meaningTr, words.map((item) => item.meaningTr), random)
    const wordOptions = optionsFor(word.word, words.filter((item) => !overlaps(item.meaningTr, word.meaningTr))
      .map((item) => item.word), random)
    return [{ word, partsOptions, wordOptions }]
  })

  const questions: Question[] = []
  for (const rootQuestion of rootQuestions.slice(0, 9)) {
    if (questions.length >= 9) break
    questions.push(rootQuestion)
    const parts = wordQuestions.find(({ word, partsOptions }) =>
      partsOptions.length && !questions.some((question) => question.word === word))
    if (parts) questions.push({ type: 'parts', word: parts.word, answer: parts.word.meaningTr, options: parts.partsOptions })
    const match = wordQuestions.find(({ word, wordOptions }) =>
      wordOptions.length && !questions.some((question) => question.word === word))
    if (match) questions.push({ type: 'word', word: match.word, answer: match.word.word, options: match.wordOptions })
  }
  return questions.slice(0, 9)
}
