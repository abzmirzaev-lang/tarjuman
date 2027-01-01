'use client'
import { useLanguage } from '@/hooks/useLanguage'
import Link from 'next/link'
import { Navbar } from '@/components/layout/Navbar'

type Lang = 'ru' | 'uz' | 'en'

const CONTENT: Record<Lang, {
  hero: { badge: string; title: string; updated: string }
  sections: { title: string; content: string }[]
  cta: { title: string; sub: string; email: string; tg: string }
}> = {
  ru: {
    hero: { badge: 'Правовые документы', title: 'Политика возврата', updated: 'Последнее обновление: 31 декабря 2026 г.' },
    sections: [
      { title: `1. Общие положения`, content: `Оформляя и оплачивая заказ, вы подтверждаете, что ознакомились с этими условиями и принимаете их.\n\nКонтакт: support@tarjumanedu.com | @tarjumanedu` },
      { title: `2. После оплаты деньги не возвращаются`, content: `После оплаты услуг TARJUMAN EDU денежные средства не возвращаются, в том числе если:\n— Вы передумали поступать;\n— Университет отказал в зачислении (решение принимает университет, не мы);\n— Вы предоставили неполные или недостоверные документы.\n\nДеньги возвращаются, только если мы не смогли выполнить свою работу: перевод документов и подачу заявки по вашему тарифу.` },
      { title: `3. До оплаты`, content: `Услуги оплачиваются полностью до начала работы. Пожалуйста, задайте нам все вопросы до оплаты: мы расскажем, подходите ли вы под условия и что входит в тариф.` },
      { title: '4. Чарджбэки (Chargeback)', content: `Мы призываем решать все вопросы напрямую через support@tarjumanedu.com до обращения в банк.\n\nЕсли чарджбэк инициирован без предварительного обращения к нам, мы вправе предоставить платёжной системе всю документацию об оказанной услуге (переписку, выполненные переводы, подтверждения подачи).\n\nНеобоснованные чарджбэки могут привести к ограничению возможности оплаты банковской картой в будущем.` },
      { title: '5. Изменение политики', content: `Актуальная версия — на странице /refund. Изменения не применяются к заказам, оформленным до их вступления в силу.` },
    ],
    cta: { title: 'Есть вопросы?', sub: 'Напишите нам до оплаты, мы ответим', email: 'support@tarjumanedu.com', tg: 'Telegram @tarjumanedu' },
  },
  uz: {
    hero: { badge: 'Huquqiy hujjatlar', title: 'Qaytarish siyosati', updated: 'Oxirgi yangilanish: 31 dekabr 2026 y.' },
    sections: [
      { title: `1. Umumiy qoidalar`, content: `Buyurtma berib va uni to'lab, siz ushbu shartlar bilan tanishganingizni va ularni qabul qilishingizni tasdiqlaysiz.\n\nAloqa: support@tarjumanedu.com | @tarjumanedu` },
      { title: `2. To'lovdan so'ng pul qaytarilmaydi`, content: `TARJUMAN EDU xizmatlari uchun to'lovdan so'ng pul qaytarilmaydi, shu jumladan:\n— Siz o'qishga kirish fikridan qaytsangiz;\n— Universitet qabul qilishni rad etsa (qarorni universitet qabul qiladi, biz emas);\n— Siz to'liq bo'lmagan yoki noto'g'ri hujjatlar taqdim etsangiz.\n\nPul faqat biz o'z ishimizni bajara olmagan taqdirda qaytariladi: tarifingiz bo'yicha hujjatlar tarjimasi va ariza topshirish.` },
      { title: `3. To'lovdan oldin`, content: `Xizmatlar ish boshlanishidan oldin to'liq to'lanadi. Iltimos, barcha savollaringizni to'lovdan oldin bering: shartlarga mos kelishingizni va tarifga nima kirishini aytamiz.` },
      { title: "4. Siyosatga o'zgartirishlar", content: `Joriy versiya /refund sahifasida mavjud. O'zgartirishlar kuchga kirgunga qadar rasmiylashtirilgan buyurtmalarga tatbiq etilmaydi.` },
    ],
    cta: { title: 'Savollaringiz bormi?', sub: "To'lovdan oldin bizga yozing, javob beramiz", email: 'support@tarjumanedu.com', tg: 'Telegram @tarjumanedu' },
  },
  en: {
    hero: { badge: 'Legal Documents', title: 'Refund Policy', updated: 'Last updated: December 31, 2026' },
    sections: [
      { title: `1. General Provisions`, content: `By placing and paying for an order, you confirm that you have read and accept these terms.\n\nContact: support@tarjumanedu.com | @tarjumanedu` },
      { title: `2. No refunds after payment`, content: `Once TARJUMAN EDU services are paid for, funds are not refunded, including when:\n— You change your mind about applying;\n— The university denies admission (the decision is made by the university, not us);\n— You provided incomplete or inaccurate documents.\n\nA refund is made only if we were unable to do our work: the document translation and application submission included in your plan.` },
      { title: `3. Before you pay`, content: `Services are paid in full before work begins. Please ask us all your questions before paying: we will tell you whether you meet the requirements and what your plan includes.` },
      { title: '4. Policy Changes', content: `The current version is available at /refund. Changes do not apply to orders placed before they take effect.` },
    ],
    cta: { title: 'Any questions?', sub: 'Write to us before you pay, we will answer', email: 'support@tarjumanedu.com', tg: 'Telegram @tarjumanedu' },
  },
}

export default function RefundPage() {
  const [lang, setLang] = useLanguage()
  const c = CONTENT[lang]

  return (
    <>
      <Navbar lang={lang} onLangChange={setLang} />
      <div className="pt-16 min-h-screen bg-surface">
        <div className="bg-ink text-white py-14 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-brand-400 text-xs font-semibold uppercase tracking-widest mb-3">{c.hero.badge}</p>
            <h1 className="text-3xl sm:text-5xl font-bold mb-3">{c.hero.title}</h1>
            <p className="text-white/60 text-base sm:text-lg">{c.hero.updated}</p>
          </div>
        </div>
        <div className="max-w-3xl mx-auto px-4 py-12 space-y-6">
          {/* Sections */}
          {c.sections.map(s => (
            <div key={s.title} className="card p-6 sm:p-8">
              <h2 className="text-base font-bold text-ink mb-4">{s.title}</h2>
              <div className="text-sm text-muted leading-relaxed whitespace-pre-line">{s.content}</div>
            </div>
          ))}
          {/* CTA */}
          <div className="rounded-2xl bg-ink text-white p-8 text-center">
            <h3 className="text-xl font-bold mb-2">{c.cta.title}</h3>
            <p className="text-white/60 mb-6 text-sm">{c.cta.sub}</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href={`mailto:${c.cta.email}`} className="inline-flex items-center justify-center px-6 py-3 bg-brand-400 text-ink font-semibold rounded-xl text-sm hover:bg-brand-300 transition-colors">
                {c.cta.email}
              </a>
              <a href="https://t.me/tarjumanedu" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center px-6 py-3 bg-white/10 text-white font-semibold rounded-xl text-sm hover:bg-white/20 transition-colors">
                {c.cta.tg}
              </a>
            </div>
          </div>
          <div className="text-center py-2">
            <p className="text-xs text-muted">
              <Link href="/terms" className="underline hover:text-ink transition-colors">
                {lang === 'ru' ? 'Условия использования' : lang === 'uz' ? 'Foydalanish shartlari' : 'Terms of Use'}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
