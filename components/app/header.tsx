"use client"
import { LanguageToggle } from '@/components/app/language-toggle'
import { ThemeToggle } from '@/components/app/theme-toggle'

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-neutral-50/70 dark:bg-neutral-900/70 backdrop-blur border-b border-neutral-200 dark:border-neutral-800">
      <div className="container flex items-center justify-between py-2">
        <a className="flex items-center gap-2" href="/">
          <span className="inline-flex h-8 w-8 rounded-md bg-primary-500" aria-hidden />
          <div>
            <div className="text-base font-semibold leading-tight">WTH Fitness App</div>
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

