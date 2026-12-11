import { ref, watch } from 'vue'

export type Locale = 'en' | 'zh-CN'
const key = 'vetra-ui-locale'
function initialLocale(): Locale {
  if (typeof window === 'undefined') return 'en'
  try {
    const saved = window.localStorage.getItem(key)
    if (saved === 'en' || saved === 'zh-CN') return saved
  } catch { /* Storage may be unavailable in private browsing. */ }
  return /^zh\b/i.test(navigator.languages?.[0] || navigator.language) ? 'zh-CN' : 'en'
}
export const locale = ref<Locale>(initialLocale())
export function setLocale(value: Locale) {
  locale.value = value
  try { window.localStorage.setItem(key, value) } catch { /* Keep the selection for this visit. */ }
}
watch(locale, value => { if (typeof document !== 'undefined') document.documentElement.lang = value }, { immediate: true })
