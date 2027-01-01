import { useCallback, useEffect, useRef, useState } from 'react'
import { wordIds } from './data/roots'
import { defaultBackup, parseBackup, STORAGE_KEY, type Backup } from './learning/backup'
import { localDay } from './learning/leitner'

export const knownWords = new Set(wordIds)

function readStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return { backup: raw === null ? defaultBackup() : parseBackup(raw, knownWords), warning: '' }
  } catch {
    return { backup: defaultBackup(), warning: 'Kayıtlı ilerleme okunamadı. Varsa yedeğini Ayarlar’dan geri yükleyebilirsin.' }
  }
}

export function useBackup() {
  const [{ backup, warning }, setState] = useState(readStorage)
  const unsaved = useRef<Backup | null>(null)

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if ((event.key === STORAGE_KEY || event.key === null) && !unsaved.current) setState(readStorage())
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  const update = useCallback((change: (current: Backup) => Backup) => {
    const current = unsaved.current ?? readStorage().backup
    const next = change(current)
    if (next === current) return true
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      unsaved.current = null
      setState({ backup: next, warning: '' })
      return true
    } catch {
      unsaved.current = next
      setState({ backup: next, warning: 'Tarayıcıya kaydedilemedi. Bu oturumdaki ilerlemeyi Ayarlar’dan dışa aktarabilirsin.' })
      return false
    }
  }, [])

  return { backup, warning, update }
}

export function useToday() {
  const [today, setToday] = useState(() => localDay(new Date()))
  useEffect(() => {
    let timer: number
    function refresh() {
      window.clearTimeout(timer)
      const now = new Date()
      setToday(localDay(now))
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
      timer = window.setTimeout(refresh, Math.max(100, midnight.getTime() - now.getTime() + 50))
    }
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  return today
}
