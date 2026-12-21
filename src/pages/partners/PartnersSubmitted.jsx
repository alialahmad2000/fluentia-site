import { useSearchParams } from 'react-router-dom'
import { LightPage, Section, Button } from '../../inner-light'
import './partners.css'
import '../sprint/sprint.css'

export default function PartnersSubmitted() {
  const [params] = useSearchParams()
  const name = params.get('name') || 'شريكنا'

  return (
    <LightPage path="/partners/submitted" chunk="PartnersSubmitted" className="pt sx">
      <Section tight>
        <div className="pt-done">
          <span className="pt-done-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </span>
          <h1 className="il-h1">شكراً {name}!</h1>
          <p className="il-lead">استلمنا طلبك بنجاح</p>
          <div className="sx-box">
            <p>بنراجع طلبك خلال 48 ساعة ونراسلك على الإيميل بالرد.</p>
            <p>إذا عندك أي استفسار، تواصل معنا عبر الواتساب.</p>
          </div>
          <Button href="/" variant="secondary">العودة للرئيسية</Button>
        </div>
      </Section>
    </LightPage>
  )
}
