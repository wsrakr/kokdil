import { describe, expect, it } from 'vitest'
import {
  answerCard, emptyProgress, introduceCard, isLocalDay, localDay,
  recordActivity, shiftDay, streak, studyQueue,
} from './leitner'

describe('Leitner', () => {
  it('doğruda yükseltir, 5. kutuda tutar ve yanlışta 1. kutuya indirir', () => {
    let today = '2024-02-27'
    let progress = introduceCard(emptyProgress(), 'inspect', today)
    for (const [box, interval] of [[2, 2], [3, 4], [4, 8], [5, 16], [5, 16]]) {
      progress = answerCard(progress, 'inspect', true, today)
      const dueOn = shiftDay(today, interval)
      expect(progress.cards.inspect?.review).toEqual({ box, dueOn })
      expect(answerCard(progress, 'inspect', true, today)).toBe(progress)
      today = dueOn
    }
    progress = answerCard(progress, 'inspect', false, today)
    expect(progress.cards.inspect?.review).toEqual({ box: 1, dueOn: shiftDay(today, 1) })
    expect(progress.cards.inspect?.introducedOn).toBe('2024-02-27')
  })

  it('vadesi gelenleri önce sunar, gösterimde kotayı düşürür ve yerel gün değişince yeniler', () => {
    const ids = Array.from({ length: 25 }, (_, index) => `word${index}`)
    const today = '2026-01-31'
    const yesterday = shiftDay(today, -1)
    let progress = answerCard(introduceCard(emptyProgress(), ids[23], yesterday), ids[23], false, yesterday)
    ids.slice(0, 11).forEach((id) => { progress = introduceCard(progress, id, today) })
    expect(progress.cards[ids[10]]).toBeUndefined()
    expect(studyQueue(progress, ids, today)).toMatchObject({
      due: [ids[23]], unfinished: ids.slice(0, 10), newWords: [],
    })
    progress = answerCard(progress, ids[0], false, today)
    expect(studyQueue(progress, ids, today).newWords).toHaveLength(0)
    expect(studyQueue(progress, ids, shiftDay(today, 1)).newWords).toHaveLength(10)
  })

  it('yerel takvim gününü, ay/yıl sınırını ve artık günü kullanır', () => {
    expect(localDay(new Date(2026, 0, 31, 23, 59))).toBe('2026-01-31')
    const instant = new Date('2026-12-31T23:59:00-10:00')
    expect(localDay(instant)).toBe(instant.toLocaleDateString('sv-SE'))
    expect(shiftDay('2024-02-28', 1)).toBe('2024-02-29')
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01')
    expect(shiftDay('2026-03-08', 1)).toBe('2026-03-09')
    expect(isLocalDay('2026-02-29')).toBe(false)
  })

  it('aynı günü çift saymaz ve bugünden veya dünden başlayan seriyi gösterir', () => {
    let progress = recordActivity(emptyProgress(), '2025-12-31')
    progress = recordActivity(progress, '2026-01-01')
    expect(recordActivity(progress, '2026-01-01')).toBe(progress)
    expect(streak(progress.activeDays, '2026-01-01')).toBe(2)
    expect(streak(progress.activeDays, '2026-01-02')).toBe(2)
    expect(streak(progress.activeDays, '2026-01-03')).toBe(0)
  })
})
