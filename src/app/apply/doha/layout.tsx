import type { Metadata } from 'next'
import React from 'react'

const U = 'https://tarjumanedu.com'

export const metadata: Metadata = {
  title: 'Анкета — Исламская школа в Дохе | TARJUMAN EDU',
  description: 'Заполните анкету для поступления в исламскую школу в Дохе: контакты, семья, языки, уровень арабского и английского, знание Корана.',
  alternates: { canonical: `${U}/apply/doha` },
  openGraph: {
    title: 'Анкета — Исламская школа в Дохе | TARJUMAN EDU',
    description: 'Анкета для поступления в исламскую школу в Дохе.',
    url: `${U}/apply/doha`,
    type: 'website',
    images: [{ url: `${U}/og-image.png`, width: 640, height: 640 }],
  },
  robots: { index: true, follow: true },
}

export default function ApplyDohaLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
