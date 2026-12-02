import { useState, type FormEvent } from 'react';
import { FiCheckCircle, FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import type { Profile, SiteSettings, SocialLink } from '../api/types';
import { ApiError, api } from '../api/client';
import { SocialIcon } from '../lib/icons';
import { Reveal } from '../components/Reveal';
import { SectionHead } from '../components/SectionHead';
import { HeartSticker, SparkleSticker } from '../components/Decor';

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // honeypot
}
const EMPTY: FormState = { name: '', email: '', subject: '', message: '', website: '' };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(f: FormState) {
  const e: Partial<Record<keyof FormState, string>> = {};
  if (!f.name.trim()) e.name = 'Nama wajib diisi';
  if (!f.email.trim()) e.email = 'Email wajib diisi';
  else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Format email belum benar';
  if (f.message.trim().length < 10) e.message = 'Pesan minimal 10 karakter';
  return e;
}

export function Contact({ profile, settings, links }: { profile: Profile | null; settings: SiteSettings | null; links: SocialLink[] }) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverMsg, setServerMsg] = useState('');

  const set = (key: keyof FormState) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setStatus('sending');
    try {
      await api.post('/api/public/contact', { ...form, name: form.name.trim(), email: form.email.trim(), subject: form.subject.trim(), message: form.message.trim() });
      setStatus('sent');
      setForm(EMPTY);
    } catch (err) {
      setServerMsg(err instanceof ApiError ? err.message : 'Pesan belum terkirim. Coba lagi ya.');
      setStatus('error');
    }
  }

  return (
    <section id="contact" className="section section--stripes" aria-labelledby="contact-title">
      <div className="container">
        <SectionHead eyebrow="say hi" title={<>Mari <em>terhubung</em></>} subtitle={settings?.contact_intro || 'Kirim pesan dan saya akan membalas secepatnya.'} id="contact-title" />

        <div className="contact">
          <Reveal className="contact__info paper paper--pink">
            <span className="tape tape--blue" aria-hidden="true" />
            <h3 className="hand">Kontak saya</h3>
            <ul className="contact__list">
              {profile?.email && (
                <li>
                  <FiMail aria-hidden="true" /> <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </li>
              )}
              {profile?.phone && (
                <li>
                  <FiPhone aria-hidden="true" /> <a href={`tel:${profile.phone.replace(/[^\d+]/g, '')}`}>{profile.phone}</a>
                </li>
              )}
              {profile?.location && (
                <li>
                  <FiMapPin aria-hidden="true" /> <span>{profile.location}</span>
                </li>
              )}
              {links.map((l) => (
                <li key={l.id}>
                  <SocialIcon platform={l.platform} />
                  <a href={l.url} target={l.url.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            {!profile?.email && links.length === 0 && <p className="note__empty">Gunakan formulir di samping untuk mengirim pesan.</p>}
            <HeartSticker className="contact__heart" size={52} style={{ '--r': '12deg' }} />
          </Reveal>

          <Reveal className="contact__form paper paper--grid" delay={90}>
            <span className="tape tape--dots" aria-hidden="true" />
            {status === 'sent' ? (
              <div className="contact__sent" role="status">
                <FiCheckCircle className="state__icon" aria-hidden="true" />
                <h3>Pesan terkirim!</h3>
                <p>Terima kasih sudah menyapa. Saya akan segera membalas.</p>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setStatus('idle')}>
                  Kirim pesan lain
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} noValidate>
                <div className="form-row">
                  <div className="field">
                    <label htmlFor="c-name">Nama <span className="req">*</span></label>
                    <input id="c-name" className="input" value={form.name} onChange={set('name')} maxLength={100} autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? 'c-name-err' : undefined} />
                    {errors.name && <span id="c-name-err" className="field__error">{errors.name}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="c-email">Email <span className="req">*</span></label>
                    <input id="c-email" type="email" className="input" value={form.email} onChange={set('email')} maxLength={160} autoComplete="email" aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? 'c-email-err' : undefined} />
                    {errors.email && <span id="c-email-err" className="field__error">{errors.email}</span>}
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="c-subject">Subjek</label>
                  <input id="c-subject" className="input" value={form.subject} onChange={set('subject')} maxLength={150} />
                </div>
                <div className="field">
                  <label htmlFor="c-message">Pesan <span className="req">*</span></label>
                  <textarea id="c-message" className="textarea" value={form.message} onChange={set('message')} maxLength={3000} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? 'c-message-err' : undefined} />
                  <span className="field__hint">{form.message.length}/3000</span>
                  {errors.message && <span id="c-message-err" className="field__error">{errors.message}</span>}
                </div>
                {/* honeypot — disembunyikan dari pengguna; bot biasanya mengisinya */}
                <div className="hp" aria-hidden="true">
                  <label htmlFor="c-website">Website</label>
                  <input id="c-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
                </div>
                {status === 'error' && (
                  <p className="field__error" role="alert">
                    {serverMsg}
                  </p>
                )}
                <button type="submit" className="btn" disabled={status === 'sending'}>
                  {status === 'sending' ? 'Mengirim…' : <>Kirim Pesan <FiSend aria-hidden="true" /></>}
                </button>
              </form>
            )}
            <SparkleSticker className="contact__spark" size={42} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
