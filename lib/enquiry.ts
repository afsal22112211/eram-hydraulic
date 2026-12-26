'use server';
import { after } from 'next/server';
import nodemailer from 'nodemailer';
import { clientIp } from './auth';
import { getDoc } from './content';
import { allow, db } from './db';

export type EnquiryState = { ok?: boolean; error?: string; values?: Record<string, string> };

export async function sendEnquiry(_: EnquiryState, form: FormData): Promise<EnquiryState> {
  const get = (k: string, max: number) => { const v = form.get(k); return typeof v === 'string' ? v.trim().slice(0, max) : ''; };
  const line = (k: string, max: number) => get(k, max).replace(/[\r\n]+/g, ' ');
  const v = { name: line('name', 120), email: line('email', 200), phone: line('phone', 40), company: line('company', 160), type: line('type', 80), message: get('message', 5000) };
  if (get('website', 10)) return { ok: true }; // hidden field that only bots fill in
  if (!v.name || !v.message) return { error: 'Please fill in your name and message.', values: v };
  if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(v.email)) return { error: 'Please enter a valid email address.', values: v };
  if (!allow('enquiry:' + (await clientIp()), 5, 60)) return { error: 'Too many messages from this connection. Please call us or try again later.', values: v };
  if (!getDoc('contact').form.types.includes(v.type)) v.type = '';
  db().prepare('INSERT INTO enquiries(name,email,phone,company,type,message,created_at) VALUES(@name,@email,@phone,@company,@type,@message,@at)').run({ ...v, at: Date.now() });

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM } = process.env;
  if (SMTP_HOST && MAIL_FROM) {
    const s = getDoc('settings'), port = Number(SMTP_PORT || 587);
    after(async () => {
      try {
        await nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined }).sendMail({
          from: MAIL_FROM, to: s.notifyEmail || s.email, replyTo: v.email, subject: `${v.type || 'Website enquiry'} - ${v.name}`,
          text: `${v.message}\n\nName: ${v.name}\nEmail: ${v.email}\nPhone: ${v.phone || '-'}\nCompany: ${v.company || '-'}`,
        });
      } catch (e) { console.error('Enquiry saved, but the email could not be sent:', e); }
    });
  }
  return { ok: true };
}
