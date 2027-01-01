import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const [owner, repository = 'kokdil'] = (process.env.GITHUB_REPOSITORY ?? '').split('/')
const pagesBase = repository.toLowerCase() === `${owner.toLowerCase()}.github.io` ? '/' : `/${repository}/`

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? pagesBase : '/',
  plugins: [react(), tailwind()],
  test: { environment: 'node' },
}))
