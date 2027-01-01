import { describe, expect, it } from 'vitest'
import { roots, words } from './roots'

describe('Kök ve kelime sözlüğü', () => {
  it('en az 71 farklı kök ailesi ve 400 farklı kelime içerir', () => {
    expect(roots.length).toBeGreaterThanOrEqual(71)
    expect(words.length).toBeGreaterThanOrEqual(400)
    expect(new Set(roots.map(({ id }) => id)).size).toBe(roots.length)
    expect(new Set(words.map(({ word }) => word.toLowerCase())).size).toBe(words.length)
  })

  it.each(roots)('$id için alanları ve parçaları doğrular', (root) => {
    for (const value of [root.id, root.root, root.origin, root.meaningTr]) {
      expect(value.trim()).not.toBe('')
    }
    expect(root.id).toMatch(/^[a-z]+(-[a-z]+)*$/)
    expect(root.words.length).toBeGreaterThanOrEqual(5)

    for (const word of root.words) {
      for (const value of [word.word, word.meaningTr, word.hintTr, word.example, word.exampleTr]) {
        expect(value.trim(), word.word).not.toBe('')
      }
      expect(word.parts.map(({ text }) => text).join(''), word.word).toBe(word.word)
      expect(word.parts.some(({ type }) => type === 'root')).toBe(true)
      expect(word.parts.some(({ text }) => root.root.split(' / ').includes(text)), word.word).toBe(true)
      for (const part of word.parts) {
        expect(['prefix', 'root', 'suffix']).toContain(part.type)
        expect(part.text).toMatch(/^[a-z]+$/)
        expect(part.meaningTr.trim()).not.toBe('')
      }
    }
  })
})
