import type { Metadata } from 'next'
const U = 'https://tarjumanedu.com'
export const metadata: Metadata = {
  title: 'Политика возврата | TARJUMAN EDU',
  description: 'Политика возврата Tarjuman Edu: после оплаты деньги не возвращаются, единственное исключение: мы не смогли выполнить свою работу.',
  alternates: { canonical: `${U}/refund` },
  openGraph: { title:'Политика возврата | TARJUMAN EDU', description:'После оплаты деньги не возвращаются, единственное исключение: мы не смогли выполнить свою работу.', url:`${U}/refund` },
  robots: { index: true, follow: false },
}
