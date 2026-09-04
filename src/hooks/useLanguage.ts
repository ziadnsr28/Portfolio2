import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { queryClient } from '../lib/queryClient'
import en from '../translations/en.json'
import ar from '../translations/ar.json'

export type Language = 'en' | 'ar'

const translations: Record<Language, typeof en> = {
  en,
  ar,
}

export function useLanguage() {
  const { data: language = 'en' } = useQuery<Language>({
    queryKey: ['language'],
    queryFn: () => (localStorage.getItem('language') as Language) ?? 'en',
  })

  useEffect(() => {
    document.documentElement.setAttribute('lang', language)
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
  }, [language])

  const toggleLanguage = () => {
    const nextLang: Language = language === 'en' ? 'ar' : 'en'
    localStorage.setItem('language', nextLang)
    queryClient.setQueryData(['language'], nextLang)
    document.documentElement.setAttribute('lang', nextLang)
    document.documentElement.setAttribute('dir', nextLang === 'ar' ? 'rtl' : 'ltr')
  }

  const setLanguage = (newLang: Language) => {
    localStorage.setItem('language', newLang)
    queryClient.setQueryData(['language'], newLang)
    document.documentElement.setAttribute('lang', newLang)
    document.documentElement.setAttribute('dir', newLang === 'ar' ? 'rtl' : 'ltr')
  }

  const t = translations[language]

  return {
    language,
    isRTL: language === 'ar',
    toggleLanguage,
    setLanguage,
    t,
  }
}
