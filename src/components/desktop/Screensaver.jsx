import React, { useState, useEffect, useRef } from 'react'
import { gsap } from '@/utils/gsap'

/**
 * Screensaver — activates after 60 seconds of inactivity.
 * Shows a bouncing Apple logo on a black background.
 * Any mouse/keyboard activity dismisses it. (Blueprint §12.2)
 */
export default function Screensaver() {
  const [active, setActive] = useState(false)
  const logoRef = useRef(null)
  const rafRef  = useRef(null)
  const timerRef = useRef(null)
  const IDLE_TIMEOUT = 60_000 // 60 seconds

  // Reset idle timer
  useEffect(() => {
    const resetTimer = () => {
      if (active) {
        setActive(false)    // Dismiss screensaver on any interaction
        return
      }
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setActive(true), IDLE_TIMEOUT)
    }

    // Start the timer
    resetTimer()

    window.addEventListener('mousemove', resetTimer)
    window.addEventListener('keydown', resetTimer)
    window.addEventListener('mousedown', resetTimer)
    window.addEventListener('touchstart', resetTimer)

    return () => {
      clearTimeout(timerRef.current)
      window.removeEventListener('mousemove', resetTimer)
      window.removeEventListener('keydown', resetTimer)
      window.removeEventListener('mousedown', resetTimer)
      window.removeEventListener('touchstart', resetTimer)
    }
  }, [active])

  // Bouncing animation
  useEffect(() => {
    if (!active || !logoRef.current) return

    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let dx = 2.5
    let dy = 2

    const animate = () => {
      x += dx
      y += dy
      if (x <= 0 || x >= window.innerWidth - 80) dx *= -1
      if (y <= 0 || y >= window.innerHeight - 80) dy *= -1
      gsap.set(logoRef.current, { x, y })
      rafRef.current = requestAnimationFrame(animate)
    }

    rafRef.current = requestAnimationFrame(animate)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [active])

  if (!active) return null

  return (
    <div
      className="fixed inset-0 bg-black z-[10001] cursor-pointer"
      onClick={() => setActive(false)}
    >
      <svg
        ref={logoRef}
        width="80"
        height="96"
        viewBox="0 0 814 1000"
        fill="white"
        style={{ position: 'absolute', opacity: 0.6 }}
      >
        <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.9-155.5-127.4C46 790.8 0 663.4 0 541.8c0-207.8 135.4-317.8 268.7-317.8 100.5 0 184 66.8 245.8 66.8 56.4 0 152.9-70.4 268.7-70.4zm-134.5-185.2c-13.4 56.9-51.1 108.7-91.1 144.5-35.5 31.9-90.3 55.3-143.5 55.3l-2.6-5.8c4.5-60.3 40.2-116.5 78.4-152.7 44.4-42.1 103.5-68.3 152.5-68.3 3.2 3.2 5.2 5.8 6.3 27z"/>
      </svg>
    </div>
  )
}
