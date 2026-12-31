import { PACKAGES } from '@/types'

/**
 * Canonical price config — единственный источник правды.
 * Используется в JSON-LD (layout.tsx), FAQ (faq/page.tsx) и компонентах с ценами.
 * Сами значения берутся из PACKAGES в types/index.ts — менять только там.
 */
export const PRICES = {
  STANDARD: PACKAGES.STANDARD.priceUSD,
  VIP:      PACKAGES.VIP.priceUSD,
} as const

/** Цена в рублях, показывается на /pricing рядом с долларами */
export const PRICE_RUB = { STANDARD: '7 500 ₽', VIP: '9 500 ₽' } as const

/** Форматированные строки вида "$79" для вставки в тексты и schema.org */
export const PRICE_STR = {
  STANDARD: `$${PRICES.STANDARD}`,
  VIP:      `$${PRICES.VIP}`,
} as const
