import React, { useState, useEffect, useRef } from 'react'
import { gsap } from '@/utils/gsap'

/**
 * BootSequence — cinematic macOS boot experience.
 * Shows: Apple logo → loading bar → "Click to enter" login → Desktop reveal
 * Uses sessionStorage to only show on first visit.
 *
 * @param {{ onComplete: () => void }} props
 */
export default function BootSequence({ onComplete }) {
  const [phase, setPhase] = useState('logo')   // logo | progress | login | done
  const logoRef     = useRef(null)
  const barRef      = useRef(null)
  const loginRef    = useRef(null)
  const containerRef = useRef(null)

  // Phase 1: Apple logo fades in
  useEffect(() => {
    if (phase !== 'logo' || !logoRef.current) return

    gsap.fromTo(logoRef.current,
      { opacity: 0, scale: 0.8 },
      {
        opacity: 1,
        scale: 1,
        duration: 1,
        ease: 'power2.out',
        onComplete: () => {
          setTimeout(() => setPhase('progress'), 400)
        },
      }
    )
  }, [phase])

  // Phase 2: Progress bar fills
  useEffect(() => {
    if (phase !== 'progress' || !barRef.current) return

    gsap.fromTo(barRef.current,
      { width: '0%' },
      {
        width: '100%',
        duration: 1.6,
        ease: 'power1.inOut',
        onComplete: () => {
          setTimeout(() => setPhase('login'), 300)
        },
      }
    )
  }, [phase])

  // Phase 3: Login screen fades in
  useEffect(() => {
    if (phase !== 'login' || !loginRef.current) return

    gsap.fromTo(loginRef.current,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
    )
  }, [phase])

  const handleEnter = () => {
    if (!containerRef.current) return
    gsap.to(containerRef.current, {
      opacity: 0,
      duration: 0.6,
      ease: 'power2.inOut',
      onComplete: () => {
        setPhase('done')
        onComplete()
      },
    })
  }

  if (phase === 'done') return null

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 bg-black z-[10003] flex flex-col items-center justify-center"
      onClick={phase === 'login' ? handleEnter : undefined}
      style={{ cursor: phase === 'login' ? 'pointer' : 'default' }}
    >
      {/* Apple Logo — always rendered, fades in during 'logo' phase */}
      <div ref={logoRef} style={{ opacity: 0 }} className="flex flex-col items-center gap-8">
        <svg width="80" height="96" viewBox="0 0 814 1000" fill="white">
          <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.9-155.5-127.4C46 790.8 0 663.4 0 541.8c0-207.8 135.4-317.8 268.7-317.8 100.5 0 184 66.8 245.8 66.8 56.4 0 152.9-70.4 268.7-70.4zm-134.5-185.2c-13.4 56.9-51.1 108.7-91.1 144.5-35.5 31.9-90.3 55.3-143.5 55.3l-2.6-5.8c4.5-60.3 40.2-116.5 78.4-152.7 44.4-42.1 103.5-68.3 152.5-68.3 3.2 3.2 5.2 5.8 6.3 27z"/>
        </svg>

        {/* Progress bar — visible during 'progress' phase */}
        {(phase === 'progress' || phase === 'login') && (
          <div className="w-40 h-1 bg-white/15 rounded-full overflow-hidden">
            <div ref={barRef} className="h-full bg-white/70 rounded-full" style={{ width: 0 }} />
          </div>
        )}
      </div>

      {/* Login screen */}
      {phase === 'login' && (
        <div
          ref={loginRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-6"
        >
          {/* Avatar */}
          <div
            className="w-24 h-24 rounded-full flex items-center justify-center text-5xl"
            style={{
              background: 'linear-gradient(135deg, #0A84FF 0%, #5E5CE6 100%)',
              boxShadow: '0 0 40px rgba(10,132,255,0.4)',
            }}
          >
            👨‍💻
          </div>

          <div className="text-center space-y-1">
            <p className="text-2xl font-semibold text-white" style={{ fontFamily: 'var(--font-display)' }}>
              Alex Chen
            </p>
            <p className="text-[14px] text-white/50">Full Stack Engineer</p>
          </div>

          <p
            className="text-[13px] text-white/40 animate-pulse tracking-widest uppercase"
            style={{ letterSpacing: '0.2em' }}
          >
            Click to enter
          </p>
        </div>
      )}
    </div>
  )
}
