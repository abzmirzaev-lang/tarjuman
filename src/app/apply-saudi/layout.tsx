import type { Metadata } from 'next'
import React from 'react'
import Link from 'next/link'
import { SAUDI_INTAKE_OPEN } from '@/lib/saudiIntake'
import { SaudiClosedNotice } from '@/components/SaudiClosedNotice'

const U = 'https://tarjumanedu.com'

export const metadata: Metadata = {
  title: 'Анкета — Подача в университеты Саудовской Аравии | TARJUMAN EDU',
  description: SAUDI_INTAKE_OPEN
    ? 'Заполните анкету на поступление в университеты Саудовской Аравии за один шаг: контакты, мотивационное письмо, выбор университетов и пакета услуг TARJUMAN.'
    : 'Приём в университеты Саудовской Аравии сейчас закрыт.',
  keywords: ['анкета поступление Саудовская Аравия', 'подать заявку университет Саудовская Аравия', 'TARJUMAN Саудовская Аравия'],
  alternates: { canonical: `${U}/apply-saudi` },
  openGraph: {
    title: 'Анкета — Подача в университеты Саудовской Аравии | TARJUMAN EDU',
    description: SAUDI_INTAKE_OPEN
      ? 'Заполните анкету на поступление в университеты Саудовской Аравии за один шаг.'
      : 'Приём в университеты Саудовской Аравии сейчас закрыт.',
    url: `${U}/apply-saudi`,
    type: 'website',
    images: [{ url: `${U}/og-image.png`, width: 640, height: 640 }],
  },
  robots: { index: true, follow: true },
}

// Display serif for this page's headline/price typography only — the rest of
// the site keeps Inter (tailwind.config.ts). Loaded here (not next/font) so
// it doesn't affect the global bundle size.
export default function ApplySaudiLayout({ children }: { children: React.ReactNode }) {
  if (!SAUDI_INTAKE_OPEN) {
    return (
      <main className="min-h-screen bg-[#F7F8FA]">
        <div className="max-w-3xl mx-auto px-4 py-16">
          <Link href="/" className="text-sm text-brand-600 hover:underline">← TARJUMAN EDU</Link>
          <SaudiClosedNotice className="mt-6" />
        </div>
      </main>
    )
  }

  return (
    <React.Fragment>
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&display=swap"
      />
      {children}
    </React.Fragment>
  )
}
