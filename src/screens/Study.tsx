import { useEffect, useRef, useState } from 'react'
import { Check, Eye, X } from 'lucide-react'
import { wordIds, words, type Word } from '../data/roots'
import { answerCard, introduceCard, localDay, REVIEW_INTERVALS, studyQueue, type Progress } from '../learning/leitner'
import { Empty, PageHeading, Parts, Pronounce, WordExplanation } from '../ui'
import type { useBackup } from '../state'

export function Study({ progress, today, update }: {
  progress: Progress; today: string; update: ReturnType<typeof useBackup>['update']
}) {
  const queue = studyQueue(progress, wordIds, today)
  const next = queue.all[0]
  const card = progress.cards[next]
  const completed = wordIds.filter((id) => progress.cards[id]?.review).length

  useEffect(() => {
    if (next && !card) {
      update((current) => {
        const revised = introduceCard(current.progress, next, localDay(new Date()))
        return revised === current.progress ? current : { ...current, progress: revised }
      })
    }
  }, [next, card, update])

  if (!next) return <Empty title="Bugünlük bu kadar!" text={completed === wordIds.length
    ? 'Tüm kelimeleri gördün. Bir sonraki tekrar günü geldiğinde burada görüşürüz.'
    : 'Bugünkü kartlar bitti. Yarın yeni kartlar açılacak; istersen şimdi kökleri keşfet.'}
    to="/kokler" action="Kökleri keşfet" />

  const word = words.find((item) => item.word === next)!
  const grade = (correct: boolean) => update((current) => {
    const revised = answerCard(current.progress, next, correct, localDay(new Date()))
    return revised === current.progress ? current : { ...current, progress: revised }
  })

  return <>
    <PageHeading tag="ARALIKLI TEKRAR" title="Kartlarla çalış">Kelimeyi parçalarından çözmeye çalış. Sonra anlamını aç ve kendini değerlendir.</PageHeading>
    {card
      ? <Flashcard key={next} word={word} remaining={queue.all.length} box={card.review?.box} onGrade={grade} />
      : <p role="status">Kart hazırlanıyor…</p>}
    <section className="panel box-guide" aria-labelledby="box-title">
      <div><h2 id="box-title">Leitner kutuları</h2><p>Doğru bildiğin kart bir üst kutuya, bilemediğin kart ilk kutuya gider.</p></div>
      <ol>{REVIEW_INTERVALS.map((days, index) => <li key={days} className={card?.review?.box === index + 1 ? 'current' : undefined}>
        <b>{index + 1}. kutu</b><span>{days} gün</span>
      </li>)}</ol>
    </section>
  </>
}

function Flashcard({ word, remaining, box, onGrade }: {
  word: Word; remaining: number; box?: number; onGrade: (correct: boolean) => void
}) {
  const [revealed, setRevealed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  useEffect(() => {
    if (revealed) answer.current?.focus()
  }, [revealed])

  return <section className="panel flashcard">
    <div className="flash-meta"><span className="status-label">{box ? `${box}. kutu` : 'Yeni kelime'}</span><span>{remaining} kart kaldı</span></div>
    <div className="word-heading flash-title"><h2 lang="en" tabIndex={-1} ref={heading}>{word.word}</h2><Pronounce word={word.word} /></div>
    <Parts parts={word.parts} interactive={revealed} />
    {revealed ? <>
      <div className="flash-answer" ref={answer} tabIndex={-1}><WordExplanation word={word} /></div>
      <div className="grade-actions">
        <button className="button wrong" type="button" onClick={() => onGrade(false)}><X size={19} aria-hidden="true" />Bilemedim</button>
        <button className="button primary" type="button" onClick={() => onGrade(true)}><Check size={19} aria-hidden="true" />Bildim</button>
      </div>
    </> : <button className="button primary reveal" type="button" onClick={() => setRevealed(true)}><Eye size={19} aria-hidden="true" />Anlamı göster</button>}
  </section>
}
