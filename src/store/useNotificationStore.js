import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

let _nextId = 1

/**
 * Notification store — manages system toast notifications.
 *
 * State shape:
 *  notifications: [{ id, title, body, icon, timestamp, read, exiting }]
 */
export const useNotificationStore = create(
    immer((set) => ({
        notifications: [],

        /**
         * Add a new notification. Auto-dismisses after 4 seconds.
         * @param {{ title: string, body: string, icon?: string }} args
         */
        addNotification: ({ title, body, icon = '🔔' }) => {
            const id = _nextId++
            const notification = {
                id,
                title,
                body,
                icon,
                timestamp: Date.now(),
                read: false,
                exiting: false,
            }

            set(state => {
                // Keep max 5 notifications
                if (state.notifications.length >= 5) {
                    state.notifications.shift()
                }
                state.notifications.push(notification)
            })

            // Auto-dismiss
            setTimeout(() => {
                useNotificationStore.getState().dismissNotification(id)
            }, 4000)
        },

        /**
         * Dismiss (remove) a notification by id.
         * Sets exiting=true first for the exit animation, then removes after delay.
         */
        dismissNotification: (id) => {
            // Mark as exiting for animation
            set(state => {
                const n = state.notifications.find(n => n.id === id)
                if (n) n.exiting = true
            })
            // Remove from state after animation duration
            setTimeout(() => {
                set(state => {
                    state.notifications = state.notifications.filter(n => n.id !== id)
                })
            }, 300)
        },

        /** Mark all notifications as read */
        markAllRead: () => {
            set(state => {
                state.notifications.forEach(n => { n.read = true })
            })
        },

        /** Clear all notifications */
        clearAll: () => {
            set(state => { state.notifications = [] })
        },
    }))
)
