import { emptyProgress, isLocalDay, type Box, type Card, type Progress } from './leitner'

export type Theme = 'light' | 'dark'

export interface Backup {
  version: 1
  theme: Theme
  progress: Progress
}

export const STORAGE_KEY = 'kokdil-state'
export const defaultBackup = (): Backup => ({ version: 1, theme: 'light', progress: emptyProgress() })

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}

function isBox(value: unknown): value is Box {
  return value === 1 || value === 2 || value === 3 || value === 4 || value === 5
}

export function parseBackup(text: string, knownWords: ReadonlySet<string>): Backup {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('Geçerli bir JSON dosyası seç.')
  }

  if (!isRecord(data) || data.version !== 1 || (data.theme !== 'light' && data.theme !== 'dark')) {
    throw new Error('Bu dosya desteklenen bir KökDil yedeği değil.')
  }

  const progress = data.progress
  if (!isRecord(progress) || !isRecord(progress.cards) || !Array.isArray(progress.activeDays) ||
      !progress.activeDays.every(isLocalDay)) {
    throw new Error('Yedekteki ilerleme kayıtları geçersiz.')
  }

  const cards: Record<string, Card> = {}
  for (const [word, card] of Object.entries(progress.cards)) {
    if (!knownWords.has(word)) continue
    if (!isRecord(card) || !isLocalDay(card.introducedOn)) {
      throw new Error('Yedekte geçersiz bir kart var.')
    }
    if (card.review === undefined) {
      cards[word] = { introducedOn: card.introducedOn }
      continue
    }
    const review = card.review
    if (!isRecord(review) || !isBox(review.box) || !isLocalDay(review.dueOn) || review.dueOn <= card.introducedOn) {
      throw new Error('Yedekte geçersiz bir tekrar kaydı var.')
    }
    cards[word] = { introducedOn: card.introducedOn, review: { box: review.box, dueOn: review.dueOn } }
  }

  return { version: 1, theme: data.theme, progress: { cards, activeDays: [...new Set(progress.activeDays)] } }
}
