import { ArrowDownRight, ArrowRight, BookOpen, ChartNoAxesColumnIncreasing, Flame, GitFork, Leaf, LibraryBig } from 'lucide-react'
import { Link } from 'react-router-dom'
import { roots, wordIds } from '../data/roots'
import { streak, studyQueue, type Progress } from '../learning/leitner'
import { RootCard } from './Roots'

export function Home({ progress, today }: { progress: Progress; today: string }) {
  const queue = studyQueue(progress, wordIds, today)
  const reviewed = wordIds.filter((id) => progress.cards[id]?.review).length
  const percent = Math.round(reviewed * 100 / wordIds.length)
  const series = streak(progress.activeDays, today)

  return (
    <div className="dashboard">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <div className="hero-kicker"><Leaf size={15} aria-hidden="true" /> KELİME ÖĞRENMENİN KÖKÜ</div>
          <h1 id="hero-title">Kelimelerin <em>kökenine</em> in.</h1>
          <p>Bir kökü öğren, onlarca kelimeyi çöz. İngilizce kelimelerin parçalarını keşfet ve onları kalıcı olarak hatırla.</p>
          <div className="hero-actions">
            <Link className="button hero-primary" to="/calis">Çalışmaya başla <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className="button hero-secondary" to="/kokler">Kökleri keşfet</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-ring ring-one" /><div className="art-ring ring-two" />
          <svg className="art-lines" viewBox="0 0 340 250" fill="none">
            <path d="M145 126H191Q208 126 208 110V65Q208 52 226 52H248M167 126H248M177 126H191Q208 126 208 145V187Q208 199 226 199H248" />
            <path d="M27 199v16m-8-8h16M309 7v14m-7-7h14M119 23v10m-5-5h10" />
            <circle cx="28" cy="91" r="3" /><circle cx="314" cy="234" r="3" />
          </svg>
          <div className="art-root"><GitFork size={20} /><b>spect</b><small>bakmak</small></div>
          <div className="art-branch art-one"><span>in</span>spect<ArrowDownRight size={13} /></div>
          <div className="art-branch art-two"><span>retro</span>spect<ArrowDownRight size={13} /></div>
          <div className="art-branch art-three"><span>pro</span>spect<ArrowDownRight size={13} /></div>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="overview-title">
        <div className="section-heading"><div><span className="eyebrow">BİR BAKIŞTA</span><h2 id="overview-title">Öğrenme durumun</h2></div></div>
        <div className="metrics">
          <article className="panel metric">
            <span className="tile-icon"><BookOpen size={20} aria-hidden="true" /></span>
            <div><h3>Bugünkü tekrarlar</h3><strong>{queue.due.length} <small>kart</small></strong></div>
            <p>{queue.newWords.length + queue.unfinished.length} yeni kart çalışmaya hazır.</p>
          </article>
          <article className="panel metric">
            <span className="tile-icon amber"><Flame size={20} aria-hidden="true" /></span>
            <div><h3>Günlük seri</h3><strong>{series} <small>gün</small></strong></div>
            <p>{series ? 'Serini bir gün daha sürdür.' : 'İlk kartını veya quiz sorunu yanıtla.'}</p>
          </article>
          <article className="panel metric">
            <span className="tile-icon lilac"><ChartNoAxesColumnIncreasing size={20} aria-hidden="true" /></span>
            <div><h3>Genel ilerleme</h3><strong>%{percent}</strong></div>
            <progress aria-label="Genel ilerleme" value={reviewed} max={wordIds.length} />
            <p>{reviewed} / {wordIds.length} kelime çalışıldı.</p>
          </article>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="explore-title">
        <div className="section-heading">
          <div><span className="eyebrow">KÖK KÜTÜPHANESİ</span><h2 id="explore-title">Keşfe bir kökten başla</h2></div>
          <Link to="/kokler" className="text-link">Tüm kökler <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
        <div className="roots-grid">{roots.slice(0, 3).map((root) => <RootCard key={root.id} root={root} progress={progress} />)}</div>
      </section>
      <footer className="footer"><span><LibraryBig size={16} aria-hidden="true" /> {roots.length} kök · {wordIds.length} kelime</span><span>Latince ve Yunancadan İngilizceye</span></footer>
    </div>
  )
}
