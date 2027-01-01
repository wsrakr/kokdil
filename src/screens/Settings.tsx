import { useRef, useState, type ChangeEvent } from 'react'
import { Download, Moon, Sun, Trash2, Upload } from 'lucide-react'
import { parseBackup, type Backup, type Theme } from '../learning/backup'
import { emptyProgress, localDay } from '../learning/leitner'
import { knownWords, type useBackup } from '../state'
import { PageHeading } from '../ui'

export function SettingsPage({ backup, update }: { backup: Backup; update: ReturnType<typeof useBackup>['update'] }) {
  const [message, setMessage] = useState<{ text: string; error?: boolean } | null>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  function exportBackup() {
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `kokdil-yedek-${localDay(new Date())}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function importBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    try {
      if (file.size > 1_000_000) throw new Error('Yedek dosyası en fazla 1 MB olabilir.')
      const incoming = parseBackup(await file.text(), knownWords)
      const saved = update(() => incoming)
      setMessage({ text: saved ? 'Yedek içe aktarıldı.' : 'Yedek bu oturum için içe aktarıldı.' })
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : 'Yedek dosyası okunamadı.', error: true })
    }
  }

  function resetProgress() {
    const saved = update((current) => ({ ...current, progress: emptyProgress() }))
    setMessage({ text: saved ? 'Öğrenme ilerlemesi sıfırlandı.' : 'İlerleme yalnızca bu oturum için sıfırlandı.' })
    dialog.current?.close()
  }

  return <>
    <PageHeading tag="TERCİHLER" title="Ayarlar">Görünümü değiştir ve bu tarayıcıda tutulan öğrenme ilerlemeni yönet.</PageHeading>
    <div className="settings-list">
      <section className="panel settings-panel">
        <fieldset>
          <legend>Görünüm</legend>
          <p>Sana uygun temayı seç.</p>
          <div className="theme-options">
            {([['light', 'Açık', Sun], ['dark', 'Koyu', Moon]] as const).map(([theme, label, Icon]) =>
              <label className="theme-choice" key={theme}>
                <input type="radio" name="theme" value={theme} checked={backup.theme === theme}
                  onChange={(event) => update((current) => ({ ...current, theme: event.target.value as Theme }))} />
                <Icon size={18} aria-hidden="true" />{label}
              </label>)}
          </div>
        </fieldset>
      </section>
      <section className="panel settings-panel">
        <h2>İlerleme yedeği</h2>
        <p>JSON yedeğini indir veya başka bir KökDil yedeğini içe aktar. İçe aktarılan dosya mevcut ilerlemenin ve tema seçiminin yerine geçer.</p>
        <div className="settings-actions">
          <button type="button" className="button secondary" onClick={exportBackup}><Download size={18} aria-hidden="true" /> JSON dışa aktar</button>
          <button type="button" className="button secondary" onClick={() => fileInput.current?.click()}><Upload size={18} aria-hidden="true" /> JSON içe aktar</button>
          <input type="file" accept=".json,application/json" hidden ref={fileInput} onChange={importBackup} />
        </div>
      </section>
      <section className="panel settings-panel">
        <h2>İlerlemeyi sıfırla</h2><p>Kart kutuları, tekrar planı ve günlük seri temizlenir.</p>
        <button type="button" className="button wrong" onClick={() => dialog.current?.showModal()}><Trash2 size={18} aria-hidden="true" /> İlerlemeyi sıfırla</button>
      </section>
      {message && <p className={`notice${message.error ? ' error' : ''}`} role={message.error ? 'alert' : 'status'}>{message.text}</p>}
    </div>
    <dialog ref={dialog} aria-labelledby="reset-title" aria-describedby="reset-info" className="panel reset-dialog">
      <h2 id="reset-title">İlerleme sıfırlansın mı?</h2>
      <p id="reset-info">Tüm kart ilerlemen ve günlük serin silinecek. Bu işlem geri alınamaz.</p>
      <div className="settings-actions">
        <button type="button" className="button secondary" onClick={() => dialog.current?.close()}>Vazgeç</button>
        <button type="button" className="button wrong" onClick={resetProgress}>Evet, sıfırla</button>
      </div>
    </dialog>
  </>
}
