import { useRef, useState } from 'react'
import { currentRef } from '../analytics'
import { FileIcon, GithubIcon, LinkedinIcon, MailIcon } from './Icons'

const API = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

// The form sends messages to admin → Messages. Spam is kept out by a hidden "website" field
// people never see and the time taken to fill it (checked again on the server).
function ContactForm({ email }) {
  const startedAt = useRef(Date.now())
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    if (!form.reportValidity()) return

    const data = Object.fromEntries(new FormData(form))
    setStatus('sending')
    setError('')
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 70_000) // the free backend may need to wake up
      const res = await fetch(`${API}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, source: currentRef(), elapsedMs: Date.now() - startedAt.current }),
        signal: controller.signal,
      })
      clearTimeout(timer)
      const body = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(body.message || 'Something went wrong.')
      setStatus('sent')
      form.reset()
    } catch (err) {
      setStatus('error')
      setError(err.name === 'AbortError' ? 'The server took too long to answer.' : err.message)
    }
  }

  if (status === 'sent') {
    return (
      <div className="contact-form contact-form--sent" role="status">
        <h3>Thanks for your message!</h3>
        <p className="muted">I’ll get back to you as soon as I can.</p>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            startedAt.current = Date.now()
            setStatus('idle')
          }}
        >
          Send another message
        </button>
      </div>
    )
  }

  const sending = status === 'sending'
  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate aria-labelledby="contact-form-title">
      <h3 id="contact-form-title">Send me a message</h3>
      <div className="contact-form__row">
        <label className="field">
          <span>Name</span>
          <input name="name" type="text" autoComplete="name" required maxLength={80} disabled={sending} />
        </label>
        <label className="field">
          <span>Email</span>
          <input name="email" type="email" autoComplete="email" required maxLength={120} disabled={sending} />
        </label>
      </div>
      <label className="field">
        <span>Company or role <em>(optional)</em></span>
        <input name="company" type="text" autoComplete="organization" maxLength={80} disabled={sending} />
      </label>
      <label className="field">
        <span>Message</span>
        <textarea name="message" rows={5} required minLength={10} maxLength={2000} disabled={sending} />
      </label>

      {/* Spam trap: hidden from people and screen readers; bots tend to fill every field */}
      <label className="contact-form__trap" aria-hidden="true">
        Website <input name="website" type="text" tabIndex={-1} autoComplete="off" />
      </label>

      {status === 'error' && (
        <p className="contact-form__error" role="alert">
          {error} {email && <>You can also email me at <a href={`mailto:${email}`}>{email}</a>.</>}
        </p>
      )}

      <button type="submit" className="btn btn--primary" disabled={sending}>
        {sending ? <><span className="spinner" aria-hidden="true" /> Sending…</> : <>Send message <MailIcon size={16} /></>}
      </button>
    </form>
  )
}

export default function Contact({ profile }) {
  const links = [
    profile.email && { href: `mailto:${profile.email}`, label: profile.email, icon: <MailIcon />, primary: true },
    profile.linkedin && { href: profile.linkedin, label: 'LinkedIn', icon: <LinkedinIcon />, external: true },
    profile.github && { href: profile.github, label: 'GitHub', icon: <GithubIcon />, external: true },
    profile.resume && { href: profile.resume, label: 'Resume', icon: <FileIcon />, external: true },
  ].filter(Boolean)

  return (
    <section id="contact" className="section" aria-labelledby="contact-title">
      <div className="container">
        <div className="contact card reveal">
          <div className="contact__intro">
            <p className="kicker">Contact</p>
            <h2 id="contact-title">{profile.contactTitle || 'Let’s work together'}</h2>
            <p className="muted contact__lead">
              {profile.contactText || 'Have a role, a project or just a question? The quickest way to reach me is below.'}
            </p>
            {links.length > 0 && (
              <div className="contact__links">
                {links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    className={`btn ${l.primary ? 'btn--primary' : 'btn--ghost'}`}
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    {l.icon} {l.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <ContactForm email={profile.email} />
        </div>
      </div>
    </section>
  )
}
