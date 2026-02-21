import React, { useRef, useState, useEffect, useCallback } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useMouseDistance } from '@/hooks/useMouseDistance'
import { useClickOutside } from '@/hooks/useClickOutside'
import { useWindowStore } from '@/store/useWindowStore'
import { useLocationStore } from '@/store/useLocationStore'
import { cn } from '@/utils/cn'

const HERO_TEXT   = "Hi, I'm Alex"
const HERO_LETTERS = HERO_TEXT.split('')

const WALLPAPERS = [
  'linear-gradient(135deg, #0d1117 0%, #161b22 40%, #1a2744 100%)',
  'linear-gradient(135deg, #200122 0%, #5c0029 50%, #6f0000 100%)',
  'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
  'linear-gradient(135deg, #1a0533 0%, #2d1b69 50%, #11998e 100%)',
]

const DESKTOP_FOLDERS = [
  { id: 'projects', label: 'Projects',    icon: '/images/icons/macos_big_sur_folder_icon_186046.png', path: ['Favorites', 'Projects'],  x: 20, y: 56 },
  { id: 'blog',     label: 'Blog',        icon: '/images/icons/macos_big_sur_folder_icon_186046.png', path: ['Favorites', 'Blog'],       x: 20, y: 144 },
  { id: 'oss',      label: 'Open Source', icon: '/images/icons/macos_big_sur_folder_icon_186046.png', path: ['Favorites', 'OpenSource'], x: 20, y: 232 },
]

export default function Desktop() {
  const containerRef  = useRef(null)
  const heroRef       = useRef(null)
  const contextRef    = useRef(null)
  const letterRefs    = useRef(HERO_LETTERS.map(() => React.createRef()))
  const [wallpaper, setWallpaper] = useState(0)
  const [ctx, setCtx]             = useState(null) // context menu { x, y }
  const [loaded, setLoaded]       = useState(false)

  const openWindow  = useWindowStore(s => s.openWindow)
  const navigateTo  = useLocationStore(s => s.navigateTo)
  const openWindows = useWindowStore(s => Object.values(s.windows).some(w => w.isOpen && !w.isMinimized))

  useMouseDistance(heroRef, letterRefs.current)
  useClickOutside(contextRef, () => setCtx(null), !!ctx)

  useEffect(() => {
    const t = setTimeout(() => setLoaded(true), 300)
    return () => clearTimeout(t)
  }, [])

  // Escape closes context menu
  useEffect(() => {
    const h = () => setCtx(null)
    document.addEventListener('macos:escape', h)
    return () => document.removeEventListener('macos:escape', h)
  }, [])

  const handleContextMenu = useCallback((e) => {
    e.preventDefault()
    setCtx({ x: e.clientX, y: e.clientY })
  }, [])

  const handleFolderDblClick = useCallback((folder) => {
    navigateTo(folder.path)
    openWindow('finder', { width: 780, height: 520 })
  }, [navigateTo, openWindow])

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      onContextMenu={handleContextMenu}
      style={{ background: WALLPAPERS[wallpaper] }}
    >
      {/* Grain overlay */}
      <div className="grain-overlay" />

      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 70% 60% at 50% 40%, rgba(10,132,255,0.08) 0%, transparent 70%)',
        }}
      />

      {/* Desktop folder icons */}
      {DESKTOP_FOLDERS.map(folder => (
        <DesktopIcon
          key={folder.id}
          folder={folder}
          onDoubleClick={() => handleFolderDblClick(folder)}
        />
      ))}

      {/* Hero section — only visible when no windows open */}
      <AnimatePresence>
        {!openWindows && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            ref={heroRef}
            className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
            style={{ pointerEvents: loaded ? 'auto' : 'none' }}
          >
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center flex-wrap" aria-label={HERO_TEXT}>
                {HERO_LETTERS.map((letter, i) => (
                  <span
                    key={i}
                    ref={letterRefs.current[i]}
                    className="hero-letter"
                    style={{
                      fontSize: 'clamp(40px, 8vw, 88px)',
                      color: 'rgba(255,255,255,0.92)',
                      whiteSpace: letter === ' ' ? 'pre' : 'normal',
                    }}
                  >
                    {letter}
                  </span>
                ))}
              </div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8, duration: 0.5 }}
                className="text-[18px] text-white/50 font-light tracking-wider"
                style={{ fontFamily: 'var(--font-body)' }}
              >
                Full Stack Engineer  ·  AI Enthusiast  ·  Open Source Contributor
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 0.5 }}
                className="text-[13px] text-white/25 tracking-widest uppercase"
              >
                Click any icon on the dock to explore ↓
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Right-click context menu */}
      <AnimatePresence>
        {ctx && (
          <motion.div
            ref={contextRef}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className="context-menu fixed py-1.5 rounded-xl w-52"
            style={{ left: ctx.x, top: ctx.y, zIndex: 10000, transformOrigin: 'top left' }}
          >
            {[
              { label: 'Change Wallpaper', icon: '🖼️', action: () => setWallpaper(w => (w + 1) % WALLPAPERS.length) },
              { label: 'New Note',         icon: '📌', action: () => {} },
              { divider: true },
              { label: 'About This Portfolio', icon: 'ℹ️', action: () => {} },
            ].map((item, i) =>
              item.divider
                ? <div key={i} className="h-px bg-white/10 my-1 mx-3" />
                : (
                  <button
                    key={i}
                    onClick={() => { item.action(); setCtx(null) }}
                    className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-macos-blue text-[13px] text-white/90 text-left"
                    style={{ borderRadius: 6, margin: '0 4px', width: 'calc(100% - 8px)' }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </button>
                )
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Desktop Icon ──────────────────────────────────────────────
function DesktopIcon({ folder, onDoubleClick }) {
  const [clicks, setClicks] = useState(0)

  const handleClick = () => {
    setClicks(c => c + 1)
    if (clicks === 1) {
      onDoubleClick()
      setClicks(0)
    }
    setTimeout(() => setClicks(0), 400)
  }

  return (
    <button
      onClick={handleClick}
      aria-label={`Open ${folder.label}`}
      className={cn(
        'absolute flex flex-col items-center gap-1 p-2 rounded-lg',
        'hover:bg-white/10 active:bg-white/20 transition-colors duration-100'
      )}
      style={{ left: folder.x, top: folder.y, width: 72 }}
    >
      <img src={folder.icon} alt={folder.label} width={48} height={48}
        className="drop-shadow-lg" draggable={false}
        style={{ objectFit: 'contain' }} />
      <span
        className="text-[11px] text-white/90 text-center leading-tight font-medium"
        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.8)' }}
      >
        {folder.label}
      </span>
    </button>
  )
}
