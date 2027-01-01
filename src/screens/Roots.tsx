import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, GitFork, Search } from 'lucide-react'
import { roots, type Root } from '../data/roots'
import type { Progress } from '../learning/leitner'
import { Empty, PageHeading, Parts, Pronounce, WordExplanation } from '../ui'

function searchable(text: string) {
  return text.toLocaleLowerCase('tr').normalize('NFD').replace(/\p{M}/gu, '').replace(/ı/g, 'i')
}

export function RootCard({ root, progress }: { root: Root; progress: Progress }) {
  const count = root.words.filter(({ word }) => progress.cards[word]?.review).length
  return (
    <Link className="panel root-card" to={`/kokler/${root.id}`}>
      <div className="root-card-top"><span className="tile-icon"><GitFork size={18} aria-hidden="true" /></span>
        <ArrowUpRight size={19} aria-hidden="true" className="card-arrow" /></div>
      <h3 lang="en">{root.root}</h3>
      <p>{root.meaningTr}</p>
      <div className="root-card-bottom"><span>{root.origin.split(':')[0]}</span><span>{count ? `${count}/${root.words.length} çalışıldı` : `${root.words.length} kelime`}</span></div>
    </Link>
  )
}

export function RootList({ progress }: { progress: Progress }) {
  const [query, setQuery] = useState('')
  const terms = searchable(query.trim()).split(/\s+/).filter(Boolean)
  const filtered = roots.filter((root) => {
    const text = searchable([root.root, root.meaningTr, root.origin,
      ...root.words.flatMap(({ word, meaningTr }) => [word, meaningTr])].join(' '))
    return terms.every((term) => text.includes(term))
  })

  return <>
    <PageHeading tag="KÖK KÜTÜPHANESİ" title="Kökleri keşfet">Türkçe bir anlam veya İngilizce bir kelime ara; ait olduğu kelime ailesini bul.</PageHeading>
    <label className="search-box">
      <Search size={20} aria-hidden="true" /><span className="sr-only">Kök veya kelime ara</span>
      <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Örn. bakmak, spect, inspect…" />
    </label>
    <p className="results" role="status">{filtered.length} kök bulundu</p>
    {filtered.length
      ? <div className="roots-grid">{filtered.map((root) => <RootCard key={root.id} root={root} progress={progress} />)}</div>
      : <Empty title="Sonuç bulunamadı" text="Başka bir kök, kelime ya da Türkçe anlam deneyebilirsin." headingLevel={2}>
        <button className="button secondary" type="button" onClick={() => setQuery('')}>Aramayı temizle</button>
      </Empty>}
  </>
}

export function RootDetail({ progress }: { progress: Progress }) {
  const { id } = useParams()
  const root = roots.find((item) => item.id === id)
  if (!root) return <Empty title="Kök bulunamadı" text="Bu adla kayıtlı bir kök yok." to="/kokler" action="Köklere dön" />
  return <>
    <Link className="text-link back-link" to="/kokler"><ArrowLeft size={17} aria-hidden="true" /> Tüm kökler</Link>
    <PageHeading tag="KELİME AİLESİ" title={`${root.root} · ${root.meaningTr}`}>
      {root.origin}. Her kelimenin renkli ve etiketli parçalarına dokunarak anlamlarını gör.
    </PageHeading>
    <div className="family">
      <div className="family-root">
        <GitFork size={23} aria-hidden="true" /><strong lang="en">{root.root}</strong><span>{root.meaningTr}</span>
      </div>
      <ul className="family-list">
        {root.words.map((word) => <li className="panel family-word" key={word.word}>
          <div className="word-heading">
            <h2 lang="en">{word.word}</h2><Pronounce word={word.word} />
            {progress.cards[word.word]?.review && <span className="status-label">Çalışıldı</span>}
          </div>
          <Parts parts={word.parts} /><WordExplanation word={word} />
        </li>)}
      </ul>
    </div>
  </>
}
