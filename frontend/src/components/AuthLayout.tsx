import type { ReactNode } from 'react'
import ThemeToggle from './ThemeToggle'

type AuthLayoutProps = {
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
}

export default function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-[#f3f4fb] dark:bg-[#0b1220] flex items-center justify-center p-4">
      <div className="w-full max-w-md overflow-hidden rounded-xl border bg-white dark:bg-[#111827] dark:border-gray-700 p-6 shadow-2xl ring-1 ring-black/5 space-y-4">
        <div className="flex justify-end">
          <ThemeToggle />
        </div>

        <div className="space-y-1 text-center">
          <h1 className="text-2xl font-bold">{title}</h1>
          {subtitle ? <p className="text-sm text-[#6b7280] dark:text-gray-400">{subtitle}</p> : null}
        </div>

        {children}
      </div>
    </div>
  )
}

