import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useNotificationStore } from '@/store/useNotificationStore'

/**
 * NotificationStack — renders toast notifications in the top-right corner.
 * Stacks and auto-dismisses each toast. Wires into useNotificationStore.
 */
export default function NotificationStack() {
  const notifications = useNotificationStore(s => s.notifications)
  const dismiss       = useNotificationStore(s => s.dismissNotification)

  return (
    <div
      className="fixed top-10 right-3 z-[10001] flex flex-col gap-2 pointer-events-none"
      aria-live="polite"
    >
      <AnimatePresence>
        {notifications.map(n => (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0,  scale: 1   }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="pointer-events-auto"
          >
            <div
              className="glass-dark rounded-xl p-3 flex items-start gap-3 w-80"
              style={{ border: '1px solid rgba(255,255,255,0.1)' }}
            >
              <span className="text-2xl flex-shrink-0 mt-0.5">{n.icon}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-semibold text-white leading-tight">{n.title}</p>
                <p className="text-[12px] text-white/60 mt-0.5 leading-snug">{n.body}</p>
              </div>
              <button
                onClick={() => dismiss(n.id)}
                className="flex-shrink-0 text-white/30 hover:text-white/70 transition-colors mt-0.5 text-lg leading-none"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
