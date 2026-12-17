import { ContactForm } from '@/components/ContactForm'
import { LocalTime } from './LocalTime'
import { Waterfront } from '../Lakeshore'
import './contact.css'

export const metadata = { title: 'Get in touch · Stephen Joly' }

export default function ContactPage() {
  return (
    <div className="lakeInner reach" id="contact-top">
      <div className="reachForm">
        <LocalTime />
        <ContactForm lakeshore />
      </div>
      <Waterfront />
    </div>
  )
}
