import { useEffect } from 'react'
import { useWindowStore, selectActiveApp } from '@/store/useWindowStore'
import { useNotificationStore } from '@/store/useNotificationStore'

/**
 * useKeyboard — global keyboard shortcut handler.
 * Listens for macOS-style Cmd+ shortcuts.
 *
 * Shortcuts:
 *  Cmd+W → closeWindow(activeApp)
 *  Cmd+M → minimizeWindow(activeApp)
 *  Cmd+Q → "Can't quit" toast
 *  Escape → (dispatched as custom event for context menus / modals)
 *
 * Note: Cmd+Tab app switcher is handled in App.jsx directly.
 */
export function useKeyboard() {
    const closeWindow = useWindowStore(s => s.closeWindow)
    const minimizeWindow = useWindowStore(s => s.minimizeWindow)
    const activeApp = useWindowStore(selectActiveApp)
    const addNotification = useNotificationStore(s => s.addNotification)

    useEffect(() => {
        function onKeyDown(e) {
            const isMeta = e.metaKey || e.ctrlKey

            // Cmd+W — Close active window
            if (isMeta && e.key === 'w') {
                e.preventDefault()
                if (activeApp) closeWindow(activeApp)
                return
            }

            // Cmd+M — Minimize active window
            if (isMeta && e.key === 'm') {
                e.preventDefault()
                if (activeApp) minimizeWindow(activeApp)
                return
            }

            // Cmd+Q — Cosmetic "can't quit"
            if (isMeta && e.key === 'q') {
                e.preventDefault()
                addNotification({
                    title: 'Cannot Quit',
                    body: "You can't quit a browser app! 😄",
                    icon: '😄',
                })
                return
            }

            // Escape — dispatch custom event for menus/modals to listen to
            if (e.key === 'Escape') {
                document.dispatchEvent(new CustomEvent('macos:escape'))
            }
        }

        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [activeApp, closeWindow, minimizeWindow, addNotification])
}
