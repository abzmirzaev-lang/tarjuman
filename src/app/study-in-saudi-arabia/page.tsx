import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Study in Saudi Arabia — Tarjuman Edu',
  description: 'Universities in Saudi Arabia for students from CIS countries: IUM, KSU, KAU. Admission is currently closed.',
  keywords: ['study in saudi arabia', 'university admission saudi arabia', 'apply saudi arabia university', 'saudi arabia scholarship', 'islamic university madinah'],
  alternates: {
    canonical: 'https://tarjumanedu.com/study-in-saudi-arabia',
    languages: {
      'ru':        'https://tarjumanedu.com/postupit-v-saudovskuyu-araviyu',
      'uz':        'https://tarjumanedu.com/saudiya-arabistoniga-kirish',
      'en':        'https://tarjumanedu.com/study-in-saudi-arabia',
      'x-default': 'https://tarjumanedu.com',
    },
  },
  openGraph: {
    title: 'Study in Saudi Arabia — Tarjuman Edu',
    description: 'Universities in Saudi Arabia for CIS students. Admission is currently closed.',
    url: 'https://tarjumanedu.com/study-in-saudi-arabia',
  },
}

export default function Page() {
  return (
    <main className="min-h-screen bg-[#F7F8FA]">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="mb-4">
          <Link href="/" className="text-sm text-brand-600 hover:underline">← Home</Link>
        </div>

        <h1 className="text-4xl font-black text-ink mb-4">
          Study in Saudi Arabia: a guide for CIS students
        </h1>
        <p className="text-lg text-muted mb-10 leading-relaxed">
          Information for students from Uzbekistan, Kazakhstan, Tajikistan, Kyrgyzstan, Azerbaijan and Russia.
        </p>

        <section className="bg-amber-50 rounded-2xl border border-amber-200 p-6 mb-10">
          <h2 className="text-xl font-bold text-ink mb-2">Admission to Saudi Arabia is currently closed</h2>
          <p className="text-muted leading-relaxed">
            We are not advising on Saudi Arabia or taking applications for it right now. The information below will help you prepare. Official website:{' '}
            <a href="https://studyinsaudi.moe.gov.sa" target="_blank" rel="noopener noreferrer" className="text-brand-600 font-semibold hover:underline">studyinsaudi.moe.gov.sa</a>.
          </p>
        </section>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Why Study in Saudi Arabia?</h2>
            <ul className="space-y-2 text-muted">
              {[
                'Full scholarships available at Islamic University of Madinah and other state universities',
                'Monthly stipend of $300–500 at scholarship universities',
                'Free tuition at many Saudi government universities for international students',
                'World-class education in Islamic studies, engineering, medicine, and business',
                'Safe environment and strong Muslim community',
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-brand-400 font-bold mt-0.5">✓</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-ink mb-3">Top Universities</h2>
            <div className="grid grid-cols-2 gap-3">
              {[
                { name: 'Islamic University of Madinah', city: 'Madinah, KSA' },
                { name: 'King Saud University', city: 'Riyadh, KSA' },
                { name: 'King Abdulaziz University', city: 'Jeddah, KSA' },
              ].map(u => (
                <div key={u.name} className="bg-white rounded-xl border border-border p-4">
                  <p className="font-bold text-ink text-sm">{u.name}</p>
                  <p className="text-xs text-muted">{u.city}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
