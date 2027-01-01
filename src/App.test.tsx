// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import { STORAGE_KEY } from './learning/backup'

function open(path: string) {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}

afterEach(() => {
  cleanup()
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
})

describe('KökDil ekranları', () => {
  it('İngilizce kelimeyi arar, ailesini açar ve parçanın anlamını gösterir', () => {
    open('/kokler')
    fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'INSPECT' } })
    expect(screen.getByRole('status')).toHaveTextContent('1 kök bulundu')
    fireEvent.click(screen.getByRole('link', { name: /spect bakmak/i }))
    expect(screen.getByRole('heading', { name: 'spect · bakmak' })).toBeVisible()
    const inspect = screen.getByRole('heading', { name: 'inspect', exact: true }).closest('li')!
    fireEvent.click(within(inspect).getByRole('button', { name: 'in Ön ek' }))
    expect(within(inspect).getByText(/— içine/)).toBeVisible()
  })

  it('ilk kartı gösterimde kaydeder, cevabı açar ve sonraki karta geçer', () => {
    open('/calis')
    expect(screen.getByRole('heading', { name: 'inspect' })).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Bildim' })).toBeNull()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).progress.cards.inspect).not.toHaveProperty('review')
    fireEvent.click(screen.getByRole('button', { name: 'Anlamı göster' }))
    expect(screen.getByText('incelemek, denetlemek')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'Bildim' }))
    expect(screen.getByRole('heading', { name: 'retrospect' })).toBeVisible()
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).progress.cards.inspect.review.box).toBe(2)
  })

  it('bozuk veriden toparlanır ve tema değişikliğini kalıcı kaydeder', () => {
    localStorage.setItem(STORAGE_KEY, '{bozuk')
    open('/ayarlar')
    expect(screen.getByRole('status')).toHaveTextContent('Kayıtlı ilerleme okunamadı')
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{bozuk')
    fireEvent.click(screen.getByRole('radio', { name: 'Koyu' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).theme).toBe('dark')
  })
})
