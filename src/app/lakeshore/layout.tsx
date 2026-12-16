import type { Metadata } from 'next'
import { DM_Sans, EB_Garamond } from 'next/font/google'
import { Lakeshore } from './Lakeshore'
import './palette.css'
import './lakeshore.css'

const sans = DM_Sans({ subsets: ['latin'], variable: '--lake-sans' })
const serif = EB_Garamond({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--lake-serif',
})
export const metadata: Metadata = {
  title: 'Lakeshore',
  robots: { index: false, follow: false },
}
export default function LakeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className={sans.variable + ' ' + serif.variable + ' w-full min-w-0'}>
      <Lakeshore>{children}</Lakeshore>
    </div>
  )
}
