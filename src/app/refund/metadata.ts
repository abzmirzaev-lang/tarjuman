import type { Metadata } from 'next'
const U = 'https://tarjumanedu.com'
export const metadata: Metadata = {
  title: 'Политика возврата | TARJUMAN EDU',
  description: 'Политика возврата Tarjuman Edu: после оплаты услуг денежные средства не возвращаются.',
  alternates: { canonical: `${U}/refund` },
  openGraph: { title:'Политика возврата | TARJUMAN EDU', description:'После оплаты услуг денежные средства не возвращаются.', url:`${U}/refund` },
  robots: { index: true, follow: false },
}
