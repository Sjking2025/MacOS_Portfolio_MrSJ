import React, { useState, useRef, useEffect, forwardRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import dayjs from 'dayjs'
import { useWindowStore, selectActiveApp } from '@/store/useWindowStore'
import { useNotificationStore } from '@/store/useNotificationStore'
import { useThemeStore } from '@/store/useThemeStore'
import { useClickOutside } from '@/hooks/useClickOutside'
import { APPS, APP_MAP } from '@/constants/apps'
import { cn } from '@/utils/cn'

// ─── TopBar ────────────────────────────────────────────────────
const TopBar = forwardRef(function TopBar(props, ref) {
  const activeApp = useWindowStore(selectActiveApp)
  const openWindow = useWindowStore(s => s.openWindow)
  const [appleMenuOpen, setAppleMenuOpen] = useState(false)
  const [activeMenuIndex, setActiveMenuIndex] = useState(null)
  const [notifTrayOpen, setNotifTrayOpen] = useState(false)
  const appleRef     = useRef(null)
  const menuBarRef   = useRef(null)
  const notifRef     = useRef(null)
  const toggleTheme  = useThemeStore(s => s.toggleTheme)
  const theme        = useThemeStore(s => s.theme)
  const notifications = useNotificationStore(s => s.notifications)
  const unread = notifications.filter(n => !n.read).length

  useClickOutside(appleRef,   () => setAppleMenuOpen(false),  appleMenuOpen)
  useClickOutside(menuBarRef, () => setActiveMenuIndex(null),  activeMenuIndex !== null)
  useClickOutside(notifRef,   () => setNotifTrayOpen(false),   notifTrayOpen)

  // Close menus on Escape
  useEffect(() => {
    const handler = () => {
      setAppleMenuOpen(false)
      setActiveMenuIndex(null)
      setNotifTrayOpen(false)
    }
    document.addEventListener('macos:escape', handler)
    return () => document.removeEventListener('macos:escape', handler)
  }, [])

  const appConfig = activeApp ? APP_MAP[activeApp] : null
  const menuItems = appConfig?.menuItems ?? []

  return (
    <header
      ref={ref}
      className="navbar-chrome fixed top-0 left-0 right-0 h-7 flex items-center px-3 gap-1"
      style={{ zIndex: 9999 }}
    >
      {/* Left side */}
      <div className="flex items-center gap-0.5" ref={appleRef}>
        {/* Apple Logo */}
        <button
          className="px-2 py-0.5 rounded hover:bg-white/10 transition-colors"
          onClick={() => setAppleMenuOpen(v => !v)}
          aria-label="Apple menu"
        >
          <AppleLogo />
        </button>

        <AnimatePresence>
          {appleMenuOpen && (
            <AppleMenu
              onClose={() => setAppleMenuOpen(false)}
              onToggleTheme={toggleTheme}
              theme={theme}
              onOpenApp={id => { openWindow(id); setAppleMenuOpen(false) }}
            />
          )}
        </AnimatePresence>

        {/* Active app name */}
        {appConfig && (
          <span className="text-[13px] font-semibold text-white px-2">
            {appConfig.label}
          </span>
        )}

        {/* App menu items */}
        <div ref={menuBarRef} className="flex items-center">
          {menuItems.map((item, i) => item.divider ? null : (
            <div key={i} className="relative">
              <button
                className={cn(
                  'text-[13px] text-white/80 px-2 py-0.5 rounded transition-colors',
                  activeMenuIndex === i ? 'bg-white/15 text-white' : 'hover:bg-white/10'
                )}
                onClick={() => setActiveMenuIndex(activeMenuIndex === i ? null : i)}
              >
                {item.label}
              </button>

              <AnimatePresence>
                {activeMenuIndex === i && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -4 }}
                    transition={{ duration: 0.12 }}
                    className="context-menu absolute top-[calc(100%+4px)] left-0 rounded-lg py-1 min-w-[180px]"
                    style={{ transformOrigin: 'top left' }}
                  >
                    <MenuItem label={item.label} shortcut={item.shortcut} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-3">
        {/* Battery (cosmetic) */}
        <BatteryIcon />
        {/* WiFi (cosmetic) */}
        <WifiIcon />
        {/* Clock */}
        <LiveClock />
        {/* Notification bell */}
        <div ref={notifRef} className="relative">
          <button
            onClick={() => setNotifTrayOpen(v => !v)}
            className="relative p-0.5 rounded hover:bg-white/10 transition-colors"
            aria-label="Notifications"
          >
            <NotifBell />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 border border-black" />
            )}
          </button>

          <AnimatePresence>
            {notifTrayOpen && <NotifTray onClose={() => setNotifTrayOpen(false)} />}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
})

// ─── Sub-components ────────────────────────────────────────────

function MenuItem({ label, shortcut }) {
  return (
    <div className="flex items-center justify-between px-3 py-1.5 hover:bg-macos-blue/80 cursor-default rounded-sm mx-1 group">
      <span className="text-[13px] text-white/90">{label}</span>
      {shortcut && <span className="text-[11px] text-white/50 ml-8">{shortcut}</span>}
    </div>
  )
}

function AppleMenu({ onClose, onToggleTheme, theme, onOpenApp }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -6 }}
      transition={{ duration: 0.15 }}
      className="context-menu absolute top-[calc(100%+4px)] left-1 rounded-xl py-2 w-56"
      style={{ zIndex: 10001, transformOrigin: 'top left' }}
    >
      <div className="px-3 py-1">
        <p className="text-[13px] font-semibold text-white">Alex Chen</p>
        <p className="text-[11px] text-white/50">Full Stack Engineer</p>
      </div>
      <div className="h-px bg-white/10 my-1.5 mx-3" />
      {[
        { label: 'About This Portfolio', icon: 'ℹ️', action: () => {} },
        { label: 'System Preferences…', icon: '⚙️', action: () => {} },
        { label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode', icon: '🌗', action: onToggleTheme },
        { divider: true },
        { label: 'Open Finder',   icon: '🗂️', action: () => onOpenApp('finder') },
        { label: 'Open Terminal', icon: '⌨️', action: () => onOpenApp('terminal') },
        { divider: true },
        { label: 'Sleep', icon: '💤', action: () => {} },
      ].map((item, i) =>
        item.divider
          ? <div key={i} className="h-px bg-white/10 my-1.5 mx-3" />
          : (
            <button
              key={i}
              onClick={() => { item.action(); onClose() }}
              className="w-full flex items-center gap-2.5 px-3 py-1.5 hover:bg-macos-blue rounded-sm mx-auto text-left transition-colors"
              style={{ width: 'calc(100% - 8px)', marginLeft: 4, borderRadius: 6 }}
            >
              <span>{item.icon}</span>
              <span className="text-[13px] text-white/90">{item.label}</span>
            </button>
          )
      )}
    </motion.div>
  )
}

function NotifTray({ onClose }) {
  const notifications = useNotificationStore(s => s.notifications)
  const dismissAll    = useNotificationStore(s => s.clearAll)
  const markAllRead   = useNotificationStore(s => s.markAllRead)

  useEffect(() => { markAllRead() }, [markAllRead])

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="context-menu absolute right-0 top-[calc(100%+6px)] w-80 rounded-xl py-3"
      style={{ zIndex: 10001 }}
    >
      <div className="flex items-center justify-between px-3 mb-2">
        <span className="text-[12px] font-semibold text-white/80">Notifications</span>
        {notifications.length > 0 &&
          <button onClick={dismissAll} className="text-[11px] text-macos-blue hover:text-blue-300">Clear All</button>}
      </div>
      {notifications.length === 0 ? (
        <p className="text-center text-[12px] text-white/40 py-4">No notifications</p>
      ) : (
        <div className="space-y-1 px-2">
          {[...notifications].reverse().map(n => (
            <div key={n.id} className="flex gap-2 p-2 rounded-lg bg-white/5">
              <span className="text-xl flex-shrink-0">{n.icon}</span>
              <div>
                <p className="text-[12px] font-medium text-white">{n.title}</p>
                <p className="text-[11px] text-white/60">{n.body}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  )
}

function LiveClock() {
  const [time, setTime] = useState(dayjs().format('ddd MMM D  h:mm A'))

  useEffect(() => {
    const tick = () => setTime(dayjs().format('ddd MMM D  h:mm A'))
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <span className="text-[13px] text-white font-medium tracking-tight whitespace-nowrap">
      {time}
    </span>
  )
}

function AppleLogo() {
  return (
    <svg width="14" height="17" viewBox="0 0 814 1000" fill="white">
      <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105-57.9-155.5-127.4C46 790.8 0 663.4 0 541.8c0-207.8 135.4-317.8 268.7-317.8 100.5 0 184 66.8 245.8 66.8 56.4 0 152.9-70.4 268.7-70.4zm-134.5-185.2c-13.4 56.9-51.1 108.7-91.1 144.5-35.5 31.9-90.3 55.3-143.5 55.3l-2.6-5.8c4.5-60.3 40.2-116.5 78.4-152.7 44.4-42.1 103.5-68.3 152.5-68.3 3.2 3.2 5.2 5.8 6.3 27z"/>
    </svg>
  )
}

function BatteryIcon() {
  return (
    <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
      <rect x="0.5" y="0.5" width="21" height="11" rx="2.5" stroke="white" strokeOpacity="0.6"/>
      <rect x="1.5" y="1.5" width="17" height="9" rx="1.5" fill="white" fillOpacity="0.85"/>
      <path d="M22.5 4v4a2 2 0 000-4z" fill="white" fillOpacity="0.5"/>
    </svg>
  )
}

function WifiIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="white" fillOpacity="0.8">
      <path d="M8 9.5a1.5 1.5 0 110 2.5 1.5 1.5 0 010-2.5z"/>
      <path d="M8 6a5 5 0 013.5 1.5L13 6a7 7 0 00-10 0l1.5 1.5A5 5 0 018 6z"/>
      <path d="M8 2.5A9.5 9.5 0 0114.5 5L16 3.5A11.5 11.5 0 000 3.5L1.5 5A9.5 9.5 0 018 2.5z"/>
    </svg>
  )
}

function NotifBell() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.8">
      <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 01-3.46 0"/>
    </svg>
  )
}

export default TopBar
