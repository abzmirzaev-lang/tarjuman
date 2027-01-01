import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Как поступить в университет Саудовской Аравии — Tarjuman Edu',
  description: 'Пошаговая инструкция как поступить в университет Саудовской Аравии из СНГ. Список документов и университетов: IUM, KSU, KAU. Приём сейчас закрыт.',
  keywords: ['поступить в Саудовскую Аравию', 'как поступить в университет Саудовской Аравии', 'поступление в Саудию', 'документы для поступления Саудовская Аравия', 'учёба в Саудовской Аравии'],
  alternates: {
    canonical: 'https://tarjumanedu.com/postupit-v-saudovskuyu-araviyu',
    languages: {
      'ru':        'https://tarjumanedu.com/postupit-v-saudovskuyu-araviyu',
      'uz':        'https://tarjumanedu.com/saudiya-arabistoniga-kirish',
      'en':        'https://tarjumanedu.com/study-in-saudi-arabia',
      'x-default': 'https://tarjumanedu.com',
    },
  },
  openGraph: {
    title: 'Как поступить в университет Саудовской Аравии',
    description: 'Список документов и университетов. Приём сейчас закрыт.',
    url: 'https://tarjumanedu.com/postupit-v-saudovskuyu-araviyu',
  },
}

export default function Page() {
  return (
    <main className="min-h-screen bg-[#F7F8FA]">
      <div className="max-w-3xl mx-auto px-4 py-16">

        <div className="mb-4">
          <Link href="/" className="text-sm text-brand-600 hover:underline">← На главную</Link>
        </div>

        <h1 className="text-4xl font-black text-ink mb-4">
          Как поступить в университет Саудовской Аравии
        </h1>
        <p className="text-lg text-muted mb-10 leading-relaxed">
          Подробное руководство для студентов из Узбекистана, Казахстана, Таджикистана и других стран СНГ.
        </p>

        <section className="bg-amber-50 rounded-2xl border border-amber-200 p-6 mb-10">
          <h2 className="text-xl font-bold text-ink mb-2">Приём в Саудовскую Аравию сейчас закрыт</h2>
          <p className="text-muted leading-relaxed">
            Сейчас мы не консультируем по Саудовской Аравии и не принимаем туда заявки. Ниже список университетов и документов, чтобы вы могли подготовиться. Официальный сайт:{' '}
            <a href="https://studyinsaudi.moe.gov.sa" target="_blank" rel="noopener noreferrer" className="text-brand-600 font-semibold hover:underline">studyinsaudi.moe.gov.sa</a>.
          </p>
        </section>

        <div className="space-y-8">

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Шаг 1. Выберите университет</h2>
            <p className="text-muted leading-relaxed">
              В Саудовской Аравии более 30 университетов, принимающих иностранных студентов. Самые популярные:
              <strong> Исламский университет Медины</strong> (полная стипендия),
              <strong> King Saud University</strong>,
              <strong> King Abdulaziz University</strong>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Шаг 2. Подготовьте документы</h2>
            <p className="text-muted leading-relaxed mb-3">Для поступления в большинство университетов Саудовской Аравии нужны:</p>
            <ul className="space-y-2 text-muted">
              {['Диплом или аттестат с переводом на арабский язык', 'Паспорт (копия)', 'Фотографии (4 шт., 3×4)', 'Медицинская справка', 'Рекомендательные письма (для некоторых вузов)', 'Сертификат знания языка (арабский или английский — зависит от программы)'].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold mt-0.5">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Шаг 3. Переведите документы</h2>
            <p className="text-muted leading-relaxed">
              Все документы должны быть переведены на арабский язык. Их лучше подготовить заранее, до открытия приёма.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Шаг 4. Дождитесь открытия приёма</h2>
            <p className="text-muted leading-relaxed">
              Заявку можно подать, только когда приём открыт. Сейчас он закрыт.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Шаг 5. Получите ответ и оформите визу</h2>
            <p className="text-muted leading-relaxed">
              После положительного решения университета оформляется студенческая виза.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Часто задаваемые вопросы</h2>
            <div className="space-y-4">
              {[
                { q: 'Нужно ли знать арабский язык?', a: 'Нет. Большинство университетов предлагают подготовительный курс языка.' },
                { q: 'Есть ли стипендии для иностранных студентов?', a: 'Да. Исламский университет Медины предоставляет полную стипендию: бесплатное обучение, проживание и $300–500 в месяц. Многие государственные университеты КСА также не взимают плату с иностранных студентов.' },
                { q: 'Принимают ли без опыта работы?', a: 'Да, большинство программ бакалавриата и магистратуры доступны без опыта работы.' },
              ].map((item, i) => (
                <div key={i} className="border border-border rounded-xl p-4">
                  <p className="font-bold text-ink mb-1">{item.q}</p>
                  <p className="text-sm text-muted">{item.a}</p>
                </div>
              ))}
            </div>
          </section>

        </div>
      </div>
    </main>
  )
}
