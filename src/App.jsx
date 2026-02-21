import React, { useState, useEffect, Suspense } from 'react'
import BootSequence from '@/components/BootSequence'
import TopBar from '@/components/navbar/TopBar'
import Dock from '@/components/dock/Dock'
import Desktop from '@/components/desktop/Desktop'
import NotificationStack from '@/components/NotificationStack'
import { useKeyboard } from '@/hooks/useKeyboard'
import { useWindowStore } from '@/store/useWindowStore'
import { APPS } from '@/constants/apps'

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
            <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-4xl
              group-hover:bg-white/20 transition-colors">
              {app.icon}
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

  return (
    <>
      {/* Boot sequence — only on first load */}
      {!booted && <BootSequence onComplete={handleBootComplete} />}

      {/* Main desktop — always mounted to preserve state */}
      <div
        className="relative w-screen h-screen overflow-hidden"
        style={{ opacity: booted ? 1 : 0, transition: 'opacity 0.5s ease' }}
      >
        {/* Background layers */}
        <TopBar />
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
        <Dock />

        {/* Toast notifications */}
        <NotificationStack />

        {/* App Switcher overlay */}
        {switcher && <AppSwitcher onClose={() => setSwitcher(false)} />}
      </div>
    </>
  )
}
