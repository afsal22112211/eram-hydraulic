'use client';
import { useActionState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { sendEnquiry } from '@/lib/enquiry';

export default function ContactForm({ form, email }: { form: Record<string, any>; email: string }) {
  const [s, action, busy] = useActionState(sendEnquiry, {}), v = s.values ?? {};
  return <form className="f" data-r="l" action={action}><div className="fw"><p className="lab" style={{ marginBottom: '.6rem' }}>{form.label}</p><h3>{form.title}</h3></div>
    {s.ok ? <div className="fw rdy" role="status">{form.success}</div> : <>
      <label className="fw">Name *<input name="name" autoComplete="name" required maxLength={120} defaultValue={v.name} /></label>
      <label>Email *<input type="email" name="email" autoComplete="email" required maxLength={200} defaultValue={v.email} /></label>
      <label>Phone<input type="tel" name="phone" autoComplete="tel" maxLength={40} defaultValue={v.phone} /></label>
      <label>Company<input name="company" autoComplete="organization" maxLength={160} defaultValue={v.company} /></label>
      <label>Enquiry type<select name="type" key={v.type} defaultValue={v.type}>{form.types.map((t: string) => <option key={t}>{t}</option>)}</select></label>
      <label className="fw">Message *<textarea name="message" required maxLength={5000} defaultValue={v.message} /></label>
      <div className="hp" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {s.error && <p className="fw err" role="alert">{s.error}</p>}
      <div className="fw"><button className="btn" disabled={busy}>{busy ? 'Sending…' : form.button} <ArrowUpRight className="i" aria-hidden /></button></div></>}
    <p className="fw nt">{form.note} You can also email <a href={`mailto:${email}`} style={{ textDecoration: 'underline' }}>{email}</a>.</p></form>;
}
