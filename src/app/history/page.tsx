import { redirect } from 'next/navigation'
import { siteHistory } from '@/lib/siteHistory'

export default function History() {
  redirect(siteHistory[0].href)
}
