export const REVIEW_INTERVALS = [1, 2, 4, 8, 16] as const
export const DAILY_NEW_LIMIT = 10

export type Box = 1 | 2 | 3 | 4 | 5

export interface Card {
  introducedOn: string
  review?: { box: Box; dueOn: string }
}

export interface Progress {
  cards: Partial<Record<string, Card>>
  activeDays: string[]
}

export const emptyProgress = (): Progress => ({ cards: {}, activeDays: [] })

export function localDay(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function shiftDay(day: string, days: number): string {
  const [year, month, date] = day.split('-').map(Number)
  const shifted = new Date(2000, 0, 1, 12)
  shifted.setFullYear(year, month - 1, date + days)
  return localDay(shifted)
}

export function isLocalDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && shiftDay(value, 0) === value
}

export function studyQueue(progress: Progress, ids: readonly string[], today: string) {
  const due: string[] = []
  const unfinished: string[] = []
  const fresh: string[] = []
  let introducedToday = 0

  for (const id of ids) {
    const card = progress.cards[id]
    if (card?.introducedOn === today) introducedToday++
    if (!card) fresh.push(id)
    else if (!card.review) unfinished.push(id)
    else if (card.review.dueOn <= today) due.push(id)
  }

  due.sort((a, b) => progress.cards[a]!.review!.dueOn.localeCompare(progress.cards[b]!.review!.dueOn))
  const newWords = fresh.slice(0, Math.max(0, DAILY_NEW_LIMIT - introducedToday))
  return { due, unfinished, newWords, all: [...due, ...unfinished, ...newWords] }
}

export function introduceCard(progress: Progress, id: string, today: string): Progress {
  if (progress.cards[id]) return progress
  const introducedToday = Object.values(progress.cards).filter((card) => card?.introducedOn === today).length
  if (introducedToday >= DAILY_NEW_LIMIT) return progress
  return { ...progress, cards: { ...progress.cards, [id]: { introducedOn: today } } }
}

export function recordActivity(progress: Progress, today: string): Progress {
  if (progress.activeDays.includes(today)) return progress
  return { ...progress, activeDays: [...progress.activeDays, today] }
}

export function answerCard(progress: Progress, id: string, correct: boolean, today: string): Progress {
  const card = progress.cards[id]
  if (!card || (card.review && card.review.dueOn > today)) return progress
  const box = correct ? Math.min(5, (card.review?.box ?? 1) + 1) as Box : 1
  const review = { box, dueOn: shiftDay(today, REVIEW_INTERVALS[box - 1]) }
  return recordActivity({ ...progress, cards: { ...progress.cards, [id]: { ...card, review } } }, today)
}

export function streak(activeDays: readonly string[], today: string): number {
  const days = new Set(activeDays)
  let cursor = days.has(today) ? today : shiftDay(today, -1)
  let count = 0
  while (days.has(cursor)) {
    count++
    cursor = shiftDay(cursor, -1)
  }
  return count
}
