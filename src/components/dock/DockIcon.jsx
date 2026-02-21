import React, { useRef, useCallback } from 'react'
import { useWindowStore } from '@/store/useWindowStore'
import { gsap } from '@/utils/gsap'
import { cn } from '@/utils/cn'
import ICON_PATHS from '@/components/icons/AppIcons'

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
      openWindow(app.id, app.defaultSize)
      bounceAnim(wrapperRef.current)
    } else if (isMinimized) {
      focusWindow(app.id)
      bounceAnim(wrapperRef.current)
    } else {
      focusWindow(app.id)
      bounceAnim(wrapperRef.current)
    }
  }, [isOpen, isMinimized, openWindow, focusWindow, app])

  // Render the macOS Big Sur PNG icon, fallback to emoji
  const iconSrc = ICON_PATHS[app.id]
  const iconContent = iconSrc
    ? <img src={iconSrc} alt={app.label} width={48} height={48} draggable={false}
        style={{ objectFit: 'contain', pointerEvents: 'none' }} />
    : <span role="img" aria-hidden className="text-3xl">{app.icon}</span>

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
          'relative w-12 h-12 flex items-center justify-center',
          'transition-all duration-150',
          'hover:brightness-110 active:brightness-90',
          isMinimized && 'opacity-60'
        )}
        style={{
          transformOrigin: 'bottom center',
        }}
      >
        {iconContent}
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
