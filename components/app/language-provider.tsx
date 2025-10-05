"use client"
import * as React from 'react'
import en from '@/i18n/en.json'
import th from '@/i18n/th.json'
import { create } from 'zustand'

type Locale = 'en' | 'th'
type Dict = typeof en

const dicts: Record<Locale, Dict> = { en, th }

type LangState = {
  locale: Locale
  setLocale: (l: Locale) => void
}

export const useLang = create<LangState>((set) => ({
  locale: 'th',
  setLocale: (l) => set({ locale: l }),
}))

export function useT() {
  const locale = useLang((s) => s.locale)
  return React.useMemo(() => dicts[locale], [locale])
}

