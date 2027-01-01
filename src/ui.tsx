import { useId, useState, type ReactNode } from 'react'
import { ArrowRight, GitFork, Volume2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Part, Word } from './data/roots'

const partLabel = { prefix: 'Ön ek', root: 'Kök', suffix: 'Son ek' }

export function PageHeading({ tag, title, children }: { tag: string; title: string; children: ReactNode }) {
  return <div className="page-heading"><span className="eyebrow">{tag}</span><h1>{title}</h1><p>{children}</p></div>
}

export function Empty({ title, text, to, action, children, headingLevel = 1 }: {
  title: string; text: string; to?: string; action?: string; children?: ReactNode; headingLevel?: 1 | 2
}) {
  const Heading = headingLevel === 1 ? 'h1' : 'h2'
  return (
    <section className="empty panel">
      <span className="tile-icon"><GitFork size={21} aria-hidden="true" /></span>
      <Heading>{title}</Heading><p>{text}</p>
      {to && <Link className="button primary" to={to}>{action}<ArrowRight size={17} aria-hidden="true" /></Link>}
      {children}
    </section>
  )
}

export function Parts({ parts, interactive = true }: { parts: Part[]; interactive?: boolean }) {
  const [selected, setSelected] = useState<number | null>(null)
  const definitionId = useId()
  return (
    <div className="part-group">
      <div className="parts" aria-label="Kelimenin parçaları">
        {parts.map((part, index) => {
          const label = <><strong lang="en">{part.text}</strong>{' '}<small>{partLabel[part.type]}</small></>
          return interactive
            ? <button key={index} type="button" className={`part ${part.type}`} aria-expanded={selected === index}
                aria-controls={definitionId} onClick={() => setSelected(selected === index ? null : index)}>{label}</button>
            : <span key={index} className={`part ${part.type}`}>{label}</span>
        })}
      </div>
      {interactive && (
        <div className="part-definition" id={definitionId} aria-live="polite">
          {selected !== null && <><b lang="en">{parts[selected].text}</b> — {parts[selected].meaningTr}</>}
        </div>
      )}
    </div>
  )
}

export function Pronounce({ word }: { word: string }) {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) return null
  return (
    <button type="button" className="icon-button sound" aria-label={`${word} kelimesinin telaffuzunu dinle`} onClick={() => {
      const utterance = new SpeechSynthesisUtterance(word)
      utterance.lang = 'en-US'
      utterance.rate = 0.85
      window.speechSynthesis.cancel()
      window.speechSynthesis.speak(utterance)
    }}><Volume2 size={19} aria-hidden="true" /></button>
  )
}

export function WordExplanation({ word }: { word: Word }) {
  return <div className="word-explanation">
    <strong>{word.meaningTr}</strong>
    <p>{word.hintTr}</p>
    <blockquote><span lang="en">{word.example}</span><span>{word.exampleTr}</span></blockquote>
  </div>
}
