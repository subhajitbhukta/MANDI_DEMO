import { useAppStore } from '@/lib/erp-store'

import en from './en.json'
import hi from './hi.json'
import bn from './bn.json'

const translations = { en, hi, bn }

/**
 * Lightweight translation hook.
 * Usage: const t = useTranslation()
 *        t('nav.dashboard')  → "Dashboard" / "डैशबोर्ड" / "ড্যাশবোর্ড"
 */
export function useTranslation() {
  const language = useAppStore((s) => s.language)
  const dict = translations[language] || translations.en

  function t(key) {
    const keys = key.split('.')
    let result = dict
    for (const k of keys) {
      result = result?.[k]
    }
    // Fallback to English if key missing in current language
    if (result === undefined) {
      let fallback = translations.en
      for (const k of keys) {
        fallback = fallback?.[k]
      }
      return fallback || key
    }
    return result
  }

  return t
}

/** Language metadata for UI rendering */
export const languageOptions = [
  { code: 'en', label: 'English', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिंदी', flag: '🇮🇳' },
  { code: 'bn', label: 'Bengali', nativeLabel: 'বাংলা', flag: '🇧🇩' },
]
