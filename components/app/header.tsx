"use client"
import { LanguageToggle } from '@/components/app/language-toggle'
import { ThemeToggle } from '@/components/app/theme-toggle'

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-neutral-50/70 dark:bg-neutral-900/70 backdrop-blur border-b border-neutral-200 dark:border-neutral-800">
      <div className="container flex items-center justify-between py-2">
        <a className="group flex items-center gap-3" href="/">
          <span className="relative inline-flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-br from-primary-400 to-primary-600 text-white shadow-sm">
            <span className="text-sm font-bold">W</span>
          </span>
          <div className="leading-tight">
            <div className="text-base font-semibold group-hover:text-primary-700 dark:group-hover:text-primary-400 transition-colors">WTH Fitness App</div>
            <div className="text-xs text-neutral-500">Weight Training for Health</div>
          </div>
        </a>
        <div className="flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

