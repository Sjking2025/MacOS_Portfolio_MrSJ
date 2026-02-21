import React, { useState, useEffect, useRef, Suspense } from 'react'
import BootSequence from '@/components/BootSequence'
import TopBar from '@/components/navbar/TopBar'
import Dock from '@/components/dock/Dock'
import Desktop from '@/components/desktop/Desktop'
import NotificationStack from '@/components/NotificationStack'
import Screensaver from '@/components/desktop/Screensaver'
import MobileFallback from '@/components/MobileFallback'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useWindowStore } from '@/store/useWindowStore'
import { APPS } from '@/constants/apps'
import { gsap } from '@/utils/gsap'
import ICON_PATHS from '@/components/icons/AppIcons'

// ─── Lazy-loaded app windows ───────────────────────────────────
// (They self-register in windowWrapper, so we just mount them all)
import FinderWindow  from '@/windows/Finder/FinderWindow'
import TerminalWindow from '@/windows/Terminal/TerminalWindow'
import SafariWindow  from '@/windows/Safari/SafariWindow'
import ResumeWindow  from '@/windows/Resume/ResumeWindow'
import ContactWindow from '@/windows/Contact/ContactWindow'
import VSCodeWindow  from '@/windows/VSCode/VSCodeWindow'
import PhotosWindow  from '@/windows/Photos/PhotosWindow'

// ─── Window layer ──────────────────────────────────────────────
const WINDOW_COMPONENTS = [
  FinderWindow,
  TerminalWindow,
  SafariWindow,
  ResumeWindow,
  ContactWindow,
  VSCodeWindow,
  PhotosWindow,
]

// ─── Keyboard hooks consumer ───────────────────────────────────
function KeyboardHandler() {
  useKeyboard()
  return null
}

// ─── App Switcher overlay (Cmd+Tab) ───────────────────────────
function AppSwitcher({ onClose }) {
  const windows    = useWindowStore(s => s.windows)
  const focusWindow = useWindowStore(s => s.focusWindow)
  const openApps   = APPS.filter(a => windows[a.id]?.isOpen)

  if (openApps.length === 0) return null

  return (
    <div
      className="fixed inset-0 z-[10002] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex items-center gap-4 p-6 rounded-2xl glass"
        onClick={e => e.stopPropagation()}
      >
        {openApps.map(app => (
          <button
            key={app.id}
            onClick={() => { focusWindow(app.id); onClose() }}
            className="flex flex-col items-center gap-2 group"
            aria-label={`Switch to ${app.label}`}
          >
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center
              group-hover:bg-white/20 transition-colors overflow-hidden">
              {ICON_PATHS[app.id]
                ? <img src={ICON_PATHS[app.id]} alt={app.label} width={56} height={56}
                    style={{ objectFit: 'contain' }} draggable={false} />
                : <span className="text-4xl">{app.icon}</span>
              }
            </div>
            <span className="text-[11px] text-white/70 group-hover:text-white transition-colors">
              {app.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── App Root ─────────────────────────────────────────────────
export default function App() {
  const hasBooted   = typeof sessionStorage !== 'undefined'
    ? sessionStorage.getItem('macos-booted') === 'true'
    : false

  const [booted, setBooted]       = useState(hasBooted)
  const [switcher, setSwitcher]   = useState(false)
  const [isMobile, setIsMobile]   = useState(window.innerWidth < 768)

  // Refs for staggered desktop reveal
  const desktopLayerRef = useRef(null)
  const navbarRef       = useRef(null)
  const dockRef         = useRef(null)

  // Track viewport width for mobile fallback
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Cmd+Tab app switcher
  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Tab') {
        e.preventDefault()
        setSwitcher(v => !v)
      }
      if (e.key === 'Escape') setSwitcher(false)
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const handleBootComplete = () => {
    sessionStorage.setItem('macos-booted', 'true')
    setBooted(true)
  }

  // Staggered desktop reveal after boot (Blueprint §1.2)
  useEffect(() => {
    if (!booted) return
    const dl = desktopLayerRef.current
    const nb = navbarRef.current
    const dk = dockRef.current
    if (!dl) return

    if (hasBooted) {
      // Already booted before — skip animation
      gsap.set(dl, { opacity: 1 })
      if (nb) gsap.set(nb, { y: 0, opacity: 1 })
      if (dk) gsap.set(dk, { y: 0, opacity: 1 })
      return
    }

    const tl = gsap.timeline()
    tl.fromTo(dl, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' })
    if (nb) {
      tl.fromTo(nb,
        { y: -28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, ease: 'back.out(1.2)' },
        '-=0.2'
      )
    }
    if (dk) {
      tl.fromTo(dk,
        { y: 120, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, ease: 'back.out(1.4)' },
        '-=0.3'
      )
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booted])

  // Mobile fallback: show simplified page on narrow viewports
  if (isMobile) return <MobileFallback />

  return (
    <>
      {/* Boot sequence — only on first load */}
      {!booted && <BootSequence onComplete={handleBootComplete} />}

      {/* Main desktop — always mounted to preserve state */}
      <div
        ref={desktopLayerRef}
        className="relative w-screen h-screen overflow-hidden"
        style={{ opacity: 0 }}
      >
        {/* Background layers */}
        <TopBar ref={navbarRef} />
        <Desktop />

        {/* Keyboard shortcuts (hooks only, no render) */}
        <KeyboardHandler />

        {/* Window layer — all app components self-manage visibility */}
        <Suspense fallback={null}>
          {WINDOW_COMPONENTS.map((Win, i) => (
            <Win key={i} />
          ))}
        </Suspense>

        {/* Dock */}
        <Dock ref={dockRef} />

        {/* Toast notifications */}
        <NotificationStack />

        {/* Screensaver — activates after 60s idle */}
        <Screensaver />

        {/* App Switcher overlay */}
        {switcher && <AppSwitcher onClose={() => setSwitcher(false)} />}
      </div>
    </>
  )
}

