'use client'
import { useLanguage } from '@/hooks/useLanguage'

const OFFICIAL_SITE = 'https://studyinsaudi.moe.gov.sa'

export function SaudiClosedNotice({ className = '' }: { className?: string }) {
  const [lang] = useLanguage()
  const t = (ru: string, uz: string, en: string) => (lang === 'ru' ? ru : lang === 'uz' ? uz : en)

  return (
    <section className={`bg-amber-50 rounded-2xl border border-amber-200 p-6 text-left ${className}`}>
      <h2 className="text-xl font-bold text-ink mb-2">
        {t('Приём в Саудовскую Аравию сейчас закрыт', 'Saudiya Arabistoniga qabul hozir yopiq', 'Admission to Saudi Arabia is currently closed')}
      </h2>
      <p className="text-muted leading-relaxed">
        {t(
          'Сейчас мы не консультируем по Саудовской Аравии и не принимаем туда заявки. Официальный сайт:',
          "Hozir biz Saudiya Arabistoni bo'yicha maslahat bermaymiz va ariza qabul qilmaymiz. Rasmiy sayt:",
          'We are not advising on Saudi Arabia or taking applications for it right now. Official website:'
        )}{' '}
        <a href={OFFICIAL_SITE} target="_blank" rel="noopener noreferrer" className="text-brand-600 font-semibold hover:underline">
          studyinsaudi.moe.gov.sa
        </a>.
      </p>
    </section>
  )
}
