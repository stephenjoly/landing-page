import type { ReactNode } from 'react'
import { WorkSession } from './Collection'
import './work.css'

export default function WorkLayout({ children }: { children: ReactNode }) {
  return <WorkSession>{children}</WorkSession>
}
