import React from 'react'
import { SOCIALS } from '@/constants/socials'

/**
 * MobileFallback — shown on screens < 768px wide.
 * Presents a simplified launcher with social links and a brief intro,
 * since the full desktop experience requires a larger viewport. (Blueprint §12.1)
 */
export default function MobileFallback() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-black text-center p-6 gap-8">
      {/* Logo */}
      <div
        className="w-20 h-20 rounded-2xl flex items-center justify-center text-4xl"
        style={{
          background: 'linear-gradient(135deg, #0A84FF 0%, #5E5CE6 100%)',
          boxShadow: '0 0 40px rgba(10,132,255,0.3)',
        }}
      >
        👨‍💻
      </div>

      {/* Name + Title */}
      <div className="space-y-2">
        <h1
          className="text-3xl font-semibold text-white"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Alex Chen
        </h1>
        <p className="text-white/50 text-sm">Full Stack Engineer</p>
      </div>

      {/* Brief message */}
      <p className="text-white/60 text-sm max-w-xs leading-relaxed">
        This interactive portfolio works best on a desktop browser.
        Please visit on a larger screen for the full macOS experience.
      </p>

      {/* Social links */}
      <div className="flex flex-col gap-3 w-full max-w-xs">
        {SOCIALS.map(s => (
          <a
            key={s.platform}
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
          >
            <span className="text-xl">{s.icon}</span>
            <span className="text-sm text-white/80 font-medium">{s.platform}</span>
          </a>
        ))}
      </div>

      <p className="text-white/30 text-xs mt-4">© 2024 Alex Chen. All rights reserved.</p>
    </div>
  )
}
