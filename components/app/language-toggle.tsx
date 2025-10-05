"use client"
import { Button } from '@/components/ui/button'
import { useLang } from './language-provider'

export function LanguageToggle() {
  const { locale, setLocale } = useLang()
  return (
    <div className="inline-flex gap-2" role="group" aria-label="Language toggle">
      <Button
        variant={locale === 'th' ? 'default' : 'outline'}
        onClick={() => setLocale('th')}
        aria-pressed={locale === 'th'}
      >
        ไทย
      </Button>
      <Button
        variant={locale === 'en' ? 'default' : 'outline'}
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
      >
        EN
      </Button>
    </div>
  )
}

