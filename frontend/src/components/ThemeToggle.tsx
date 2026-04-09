import { useEffect, useState } from 'react'

type ThemeMode = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'ui-theme-mode'

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const resolvedDark = mode === 'dark' || (mode === 'system' && prefersDark)
  root.classList.toggle('dark', resolvedDark)
}

export default function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null
    return saved || 'system'
  })

  useEffect(() => {
    applyTheme(mode)
  }, [mode])

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => applyTheme(mode)
    media.addEventListener('change', handler)
    return () => media.removeEventListener('change', handler)
  }, [mode])

  const cycleMode = () => {
    const next: ThemeMode = mode === 'light' ? 'dark' : mode === 'dark' ? 'system' : 'light'
    setMode(next)
    localStorage.setItem(STORAGE_KEY, next)
    applyTheme(next)
  }

  return (
    <button
      type="button"
      className="rounded-lg border border-[#d1d5db] bg-white px-3 py-2 text-xs font-semibold text-[#111318] hover:bg-[#f9fafb] dark:border-gray-700 dark:bg-[#111827] dark:text-gray-100 dark:hover:bg-[#1f2937]"
      onClick={cycleMode}
      title="Theme: light -> dark -> system"
    >
      Theme: {mode}
    </button>
  )
}
