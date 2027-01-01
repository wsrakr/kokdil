import { Component, useEffect, useRef, type ReactNode } from 'react'
import { BookOpen, Brain, GitFork, House, Moon, Settings, Sun, Target } from 'lucide-react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Home } from './screens/Home'
import { RootDetail, RootList } from './screens/Roots'
import { Study } from './screens/Study'
import { Quiz } from './screens/Quiz'
import { SettingsPage } from './screens/Settings'
import { Empty } from './ui'
import { useBackup, useToday } from './state'

const navigation = [
  { to: '/', label: 'Ana sayfa', icon: House },
  { to: '/kokler', label: 'Kökler', icon: GitFork },
  { to: '/calis', label: 'Çalış', icon: BookOpen },
  { to: '/quiz', label: 'Quiz', icon: Target },
  { to: '/ayarlar', label: 'Ayarlar', icon: Settings },
]

const dateFormat = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long' })

export default function App() {
  const { backup, warning, update } = useBackup()
  const { theme, progress } = backup
  const today = useToday()
  const { pathname } = useLocation()
  const main = useRef<HTMLElement>(null)
  const section = navigation.find(({ to }) => pathname === to || pathname.startsWith(`${to}/`))
  const nextTheme = theme === 'light' ? 'dark' : 'light'

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (main.current?.contains(document.activeElement) || document.activeElement === document.body) {
      main.current?.focus()
    }
  }, [pathname])

  return (
    <ErrorBoundary>
      <a className="skip-link" href="#icerik" onClick={(event) => { event.preventDefault(); main.current?.focus() }}>
        İçeriğe geç
      </a>
      <div className="app-shell">
        <aside className="sidebar">
          <Link to="/" className="brand"><span className="brand-mark"><GitFork size={22} aria-hidden="true" /></span>Kök<span>Dil</span></Link>
          <span className="nav-caption">ÖĞRENME ALANI</span>
          <nav aria-label="Ana menü">
            {navigation.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === '/'}>
                <Icon size={19} aria-hidden="true" /><span>{label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-note"><Brain size={18} aria-hidden="true" /> <span>Bir kök, birçok kelime.</span></div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <span className="crumb"><span>Öğrenme alanı</span><span aria-hidden="true">/</span><strong>{section?.label ?? 'Sayfa bulunamadı'}</strong></span>
            <div className="top-actions">
              <time dateTime={today}>{dateFormat.format(new Date(`${today}T12:00:00`))}</time>
              <button className="icon-button" type="button" aria-label={theme === 'light' ? 'Koyu temaya geç' : 'Açık temaya geç'}
                onClick={() => update((current) => ({ ...current, theme: nextTheme }))}>
                {theme === 'light' ? <Moon size={19} aria-hidden="true" /> : <Sun size={19} aria-hidden="true" />}
              </button>
            </div>
          </header>
          <main className="content" id="icerik" tabIndex={-1} ref={main}>
            {warning && <p className="notice" role="status">{warning}</p>}
            <Routes>
              <Route path="/" element={<Home progress={progress} today={today} />} />
              <Route path="/kokler" element={<RootList progress={progress} />} />
              <Route path="/kokler/:id" element={<RootDetail progress={progress} />} />
              <Route path="/calis" element={<Study progress={progress} today={today} update={update} />} />
              <Route path="/quiz" element={<Quiz progress={progress} update={update} />} />
              <Route path="/ayarlar" element={<SettingsPage backup={backup} update={update} />} />
              <Route path="*" element={<Empty title="Sayfa bulunamadı" text="Aradığın sayfa taşınmış veya bağlantı hatalı olabilir." to="/" action="Ana sayfaya dön" />} />
            </Routes>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="content">
        <Empty title="Bir sorun oluştu" text="Uygulamayı yeniden açarak tekrar deneyebilirsin.">
          <button type="button" className="button primary" onClick={() => window.location.reload()}>Yeniden yükle</button>
        </Empty>
      </main>
    )
  }
}
