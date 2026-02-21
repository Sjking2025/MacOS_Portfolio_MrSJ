import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Copy, CheckCircle } from 'lucide-react'
import windowWrapper from '@/hoc/windowWrapper'
import { SOCIALS } from '@/constants/socials'
import { useNotificationStore } from '@/store/useNotificationStore'
import { cn } from '@/utils/cn'

function ContactWindow() {
  const addNotification = useNotificationStore(s => s.addNotification)
  const [form, setForm]       = useState({ name: '', email: '', message: '' })
  const [status, setStatus]   = useState('idle') // idle | sending | sent | error
  const [copied, setCopied]   = useState(null)

  const handleCopy = (social) => {
    navigator.clipboard.writeText(social.url).then(() => {
      setCopied(social.id)
      addNotification({ title: 'Copied!', body: `${social.platform} link copied to clipboard.`, icon: '📋' })
      setTimeout(() => setCopied(null), 2000)
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setStatus('sending')
    // Placeholder: would POST to Formspree/EmailJS
    await new Promise(r => setTimeout(r, 1200))
    setStatus('sent')
    addNotification({
      title: 'Message Sent! 🎉',
      body: "Thanks for reaching out — I'll be in touch soon.",
      icon: '✉️',
    })
    setForm({ name: '', email: '', message: '' })
    setTimeout(() => setStatus('idle'), 3000)
  }

  return (
    <div className="h-full window-scroll overflow-y-auto p-5 space-y-5" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Header */}
      <div>
        <h1
          className="text-[22px] font-bold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Let's work{' '}
          <span className="gradient-text-blue">together</span>
        </h1>
        <p className="text-[13px] text-white/50 mt-1">
          Available for freelance projects and full-time roles.
        </p>
      </div>

      {/* Social cards grid */}
      <div className="grid grid-cols-2 gap-2">
        {SOCIALS.map(social => (
          <motion.div
            key={social.id}
            whileHover={{ y: -2, transition: { duration: 0.15 } }}
            className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/8 hover:border-white/15 transition-colors"
          >
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: `${social.color}22` }}
            >
              {social.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-semibold text-white">{social.platform}</p>
              <p className="text-[10px] text-white/40 truncate">{social.handle}</p>
            </div>
            <button
              onClick={() => handleCopy(social)}
              className="text-white/30 hover:text-white transition-colors flex-shrink-0"
              aria-label={`Copy ${social.platform} link`}
            >
              {copied === social.id ? <CheckCircle size={14} className="text-green-400" /> : <Copy size={13} />}
            </button>
          </motion.div>
        ))}
      </div>

      {/* Contact form */}
      <form onSubmit={handleSubmit} className="space-y-3 border-t border-white/8 pt-4">
        <p className="text-[13px] font-semibold text-white/70">Send a Message</p>

        <div className="grid grid-cols-2 gap-2">
          <input
            required
            placeholder="Your name"
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            className="macos-input"
            aria-label="Name"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
            className="macos-input"
            aria-label="Email"
          />
        </div>

        <textarea
          required
          rows={4}
          placeholder="Your message…"
          value={form.message}
          onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
          className="macos-input w-full resize-none"
          aria-label="Message"
        />

        <button
          type="submit"
          disabled={status === 'sending'}
          className={cn(
            'w-full py-2 rounded-lg text-[13px] font-semibold transition-all duration-200',
            status === 'sent'
              ? 'bg-green-500/80 text-white'
              : 'bg-macos-blue hover:bg-macos-blue-dark text-white',
            status === 'sending' && 'opacity-60 cursor-not-allowed'
          )}
        >
          {status === 'sending' ? 'Sending…'
           : status === 'sent'  ? '✅ Message Sent!'
           : 'Send Message'}
        </button>
      </form>
    </div>
  )
}

export default windowWrapper(ContactWindow, {
  appId: 'contact',
  title: 'Contact',
  icon: '💬',
  defaultWidth: 500,
  defaultHeight: 560,
  minWidth: 420,
  minHeight: 460,
  resizable: false,
  scrollable: false,
})
