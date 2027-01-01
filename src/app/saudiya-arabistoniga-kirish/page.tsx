import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: "Saudiya Arabistoniga o'qishga kirish — Tarjuman Edu",
  description: "Saudiya Arabistoni universitetlari va kerakli hujjatlar ro'yxati: IUM, KSU, KAU. Hozir qabul yopiq.",
  keywords: ['saudiya arabistoniga kirish', 'saudiya arabistoni universiteti', 'arab universiteti qabul', 'hujjat topshirish saudiya', 'stipendiya saudiya arabistoni'],
  alternates: {
    canonical: 'https://tarjumanedu.com/saudiya-arabistoniga-kirish',
    languages: {
      'ru':        'https://tarjumanedu.com/postupit-v-saudovskuyu-araviyu',
      'uz':        'https://tarjumanedu.com/saudiya-arabistoniga-kirish',
      'en':        'https://tarjumanedu.com/study-in-saudi-arabia',
      'x-default': 'https://tarjumanedu.com',
    },
  },
  openGraph: {
    title: "Saudiya Arabistoniga o'qishga kirish — Tarjuman Edu",
    description: "Universitetlar va kerakli hujjatlar ro'yxati. Hozir qabul yopiq.",
    url: 'https://tarjumanedu.com/saudiya-arabistoniga-kirish',
  },
}

export default function Page() {
  return (
    <main className="min-h-screen bg-[#F7F8FA]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="mb-4">
          <Link href="/" className="text-sm text-brand-600 hover:underline">← Bosh sahifa</Link>
        </div>

        <h1 className="text-4xl font-black text-ink mb-4">
          Saudiya Arabistoni universitetlariga kirish
        </h1>
        <p className="text-lg text-muted mb-10 leading-relaxed">
          O'zbekiston, Qozog'iston, Tojikiston va boshqa MDH davlatlaridan kelgan talabalar uchun ma'lumot.
        </p>

        <section className="bg-amber-50 rounded-2xl border border-amber-200 p-6 mb-10">
          <h2 className="text-xl font-bold text-ink mb-2">Saudiya Arabistoniga qabul hozir yopiq</h2>
          <p className="text-muted leading-relaxed">
            Hozir biz Saudiya Arabistoni bo'yicha maslahat bermaymiz va ariza qabul qilmaymiz. Quyida tayyorgarlik ko'rishingiz uchun ma'lumot va hujjatlar ro'yxati bor. Rasmiy sayt:{' '}
            <a href="https://studyinsaudi.moe.gov.sa" target="_blank" rel="noopener noreferrer" className="text-brand-600 font-semibold hover:underline">studyinsaudi.moe.gov.sa</a>.
          </p>
        </section>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Nima uchun Saudiya Arabistonida o'qish?</h2>
            <ul className="space-y-2 text-muted">
              {[
                "Madina Islom universiteti — to'liq stipendiya, oylik $300–500, bepul yotoqxona",
                "Ko'pchilik davlat universitetlari xorijiy talabalardan to'lov olmaydi",
                "Dunyodagi eng yaxshi islom ta'limi",
                "Xavfsiz muhit va kuchli muslim hamjamiyat",
                "Xorijiy talabalarni qabul qiladigan 30+ universitet",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold mt-0.5">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Kerakli hujjatlar</h2>
            <ul className="space-y-2 text-muted">
              {[
                "Diplom yoki attestat (arab tiliga tarjima bilan)",
                "Pasport nusxasi",
                "Suratlar (4 dona, 3×4)",
                "Tibbiy ma'lumotnoma",
                "Tavsiya xatlari (ba'zi universitetlar uchun)",
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold mt-0.5">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  )
}
