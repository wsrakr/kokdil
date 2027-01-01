import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react'
import { roots, words } from '../data/roots'
import { localDay, recordActivity, type Progress } from '../learning/leitner'
import { buildQuiz, type Question } from '../learning/quiz'
import type { useBackup } from '../state'
import { Empty, PageHeading, Parts, WordExplanation } from '../ui'

const prompts = {
  root: 'Bu kökün temel anlamı nedir?',
  parts: 'Bu parçalardan oluşan kelime ne anlama gelir?',
  word: 'Bu Türkçe anlama hangi İngilizce kelime uyar?',
}
const letters = ['A', 'B', 'C', 'D']

export function Quiz({ progress, update }: { progress: Progress; update: ReturnType<typeof useBackup>['update'] }) {
  const seen = words.filter(({ word }) => progress.cards[word])
  const [questions, setQuestions] = useState(() => buildQuiz(roots, seen))
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const question = questions[index]
  const rootOnly = questions.every(({ type }) => type === 'root')
  const result = useRef<HTMLDivElement>(null)
  useEffect(() => { if (!question) result.current?.focus() }, [question])

  function restart() {
    setQuestions(buildQuiz(roots, seen))
    setIndex(0)
    setScore(0)
  }

  function grade(correct: boolean) {
    if (correct) setScore((current) => current + 1)
    update((current) => ({ ...current, progress: recordActivity(current.progress, localDay(new Date())) }))
  }

  if (!questions.length) return <Empty title="Quiz hazırlanamadı" text="Daha sonra yeniden dene." to="/kokler" action="Kökleri keşfet" />

  return <>
    <PageHeading tag="MİNİ SINAV" title="Köklerini sına">Kök anlamlarını hatırla, kelimelerin parçalarından ipucu çıkar ve doğru karşılığı seç.</PageHeading>
    {rootOnly && question && <p className="notice">Kök sorularıyla başla. Çalış ekranında yeterli kelime gördüğünde kelime soruları da açılır.</p>}
    {question
      ? <QuizCard key={index} question={question} index={index} total={questions.length} onAnswer={grade}
          onNext={() => setIndex((current) => current + 1)} />
      : <div tabIndex={-1} ref={result} aria-label="Quiz sonucu"><Empty title={`${score} / ${questions.length} doğru`} text="Quiz tamamlandı. Yeni bir soru setiyle tekrar deneyebilirsin." headingLevel={2}>
          <button className="button primary" type="button" onClick={restart}><RotateCcw size={18} aria-hidden="true" /> Yeni quiz</button>
        </Empty></div>}
  </>
}

function QuizCard({ question, index, total, onAnswer, onNext }: {
  question: Question; index: number; total: number; onAnswer: (correct: boolean) => void; onNext: () => void
}) {
  const [selected, setSelected] = useState<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const { root, word, type, options, answer } = question
  const correct = selected === answer
  const answered = selected !== null

  useEffect(() => { heading.current?.focus() }, [])
  useEffect(() => { if (answered) feedback.current?.focus() }, [answered])

  return <section className="panel quiz-card">
    <div className="flash-meta"><span className="status-label">SORU {index + 1} / {total}</span></div>
    <progress aria-label="Quiz ilerlemesi" max={total} value={index + Number(answered)} />
    <h2 ref={heading} tabIndex={-1}>{prompts[type]}</h2>
    {root && <p className="quiz-prompt" lang="en">{root.root}</p>}
    {type === 'parts' && word && <Parts parts={word.parts} interactive={false} />}
    {type === 'word' && word && <p className="quiz-prompt">{word.meaningTr}</p>}
    <ol className="quiz-options">
      {options.map((option, position) => <li key={option}>
        <button type="button" disabled={answered} lang={type === 'word' ? 'en' : undefined}
          className={`option${answered && option === answer ? ' option-correct' : ''}${selected === option && !correct ? ' option-wrong' : ''}`}
          onClick={() => { setSelected(option); onAnswer(option === answer) }}>
          <span className="option-letter" aria-hidden="true">{letters[position]}</span>{option}
          {answered && option === answer && <Check size={18} aria-label="Doğru seçenek" />}
          {selected === option && !correct && <X size={18} aria-label="Yanlış seçim" />}
        </button>
      </li>)}
    </ol>
    {answered && (
      <div className="quiz-feedback" tabIndex={-1} ref={feedback}>
        <h3>{correct ? 'Doğru bildin!' : `Doğru cevap: ${answer}`}</h3>
        {!correct && word && <><Parts parts={word.parts} /><WordExplanation word={word} /></>}
        {!correct && root && <><p>{root.origin} · {root.root} = {root.meaningTr}</p><Parts parts={root.words[0].parts} />
          <p><span lang="en">{root.words[0].word}</span> — {root.words[0].hintTr}</p></>}
        <button type="button" className="button primary" onClick={onNext}>
          {index + 1 === total ? 'Sonucu gör' : 'Sonraki soru'}<ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
    )}
  </section>
}
