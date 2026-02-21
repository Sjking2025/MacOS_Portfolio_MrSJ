import React, { useRef, useCallback } from 'react'
import { useWindowStore } from '@/store/useWindowStore'
import { gsap } from '@/utils/gsap'
import { cn } from '@/utils/cn'

/**
 * DockIcon — single icon in the dock.
 *
 * @param {{ app: object, iconRef: React.RefObject }} props
 */
export default function DockIcon({ app, iconRef }) {
  const wrapperRef = useRef(null)

  const win            = useWindowStore(s => s.windows[app.id])
  const openWindow     = useWindowStore(s => s.openWindow)
  const focusWindow    = useWindowStore(s => s.focusWindow)
  const minimizeWindow = useWindowStore(s => s.minimizeWindow)

  const isOpen      = win?.isOpen      ?? false
  const isMinimized = win?.isMinimized ?? false

  const handleClick = useCallback(() => {
    if (!isOpen) {
      // Open with bounce
      openWindow(app.id, app.defaultSize)
      bounceAnim(wrapperRef.current)
    } else if (isMinimized) {
      // Un-minimize
      focusWindow(app.id)
      bounceAnim(wrapperRef.current)
    } else {
      // Focus (bounce)
      focusWindow(app.id)
      bounceAnim(wrapperRef.current)
    }
  }, [isOpen, isMinimized, openWindow, focusWindow, app])

  return (
    <div
      ref={wrapperRef}
      className="relative flex flex-col items-center"
      style={{ transform: 'scale(1)', transformOrigin: 'bottom center' }}
    >
      <button
        ref={iconRef}
        data-dock-id={app.id}
        data-tooltip-id="dock-tooltip"
        data-tooltip-content={app.label}
        onClick={handleClick}
        aria-label={`Open ${app.label}`}
        className={cn(
          'relative w-12 h-12 rounded-xl flex items-center justify-center text-3xl',
          'transition-all duration-150',
          'hover:brightness-110 active:brightness-90',
          isMinimized && 'opacity-60'
        )}
        style={{
          background: 'rgba(255,255,255,0.08)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.12)',
          transformOrigin: 'bottom center',
        }}
      >
        <span role="img" aria-hidden>{app.icon}</span>
      </button>

      {/* Open indicator dot */}
      <div
        className={cn(
          'w-1 h-1 rounded-full mt-0.5 transition-opacity duration-200',
          isOpen && !isMinimized ? 'bg-white/80 opacity-100' : 'opacity-0'
        )}
      />
    </div>
  )
}

/** Keyframe bounce animation using GSAP */
function bounceAnim(el) {
  if (!el) return
  gsap.timeline()
    .to(el, { y: -18, duration: 0.15, ease: 'power2.out' })
    .to(el, { y: 0,   duration: 0.12, ease: 'power2.in'  })
    .to(el, { y: -8,  duration: 0.12, ease: 'power2.out' })
    .to(el, { y: 0,   duration: 0.10, ease: 'power2.in'  })
}
