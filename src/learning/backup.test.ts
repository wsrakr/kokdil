import { describe, expect, it } from 'vitest'
import { defaultBackup, parseBackup } from './backup'
import { answerCard, introduceCard } from './leitner'

const words = new Set(['inspect'])

describe('JSON yedeği', () => {
  it('bozuk JSON, eski şema ve yanlış alan türlerini reddeder', () => {
    expect(() => parseBackup('{"version":', words)).toThrow('Geçerli bir JSON')
    expect(() => parseBackup('{"version":0}', words)).toThrow('desteklenen')
    expect(() => parseBackup('{"version":1,"theme":"light","progress":{"cards":{},"activeDays":[false]}}', words)).toThrow('ilerleme')
    expect(() => parseBackup('{"version":1,"theme":"light","progress":{"cards":{"inspect":{"introducedOn":"2026-01-01","review":{"box":9,"dueOn":"2026-01-02"}}},"activeDays":[]}}', words)).toThrow('tekrar')
  })

  it('geçerli bir yedeği kayıpsız açar ve artık tanınmayan kelimeleri çıkarır', () => {
    const backup = defaultBackup()
    const day = '2026-01-31'
    backup.progress = answerCard(introduceCard(backup.progress, 'inspect', day), 'inspect', true, day)
    expect(parseBackup(JSON.stringify(backup), words)).toEqual(backup)
    expect(parseBackup(JSON.stringify(backup), new Set()).progress.cards).toEqual({})
  })
})
