import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { getNextZ, resetZ } from '@/utils/zIndex'

/**
 * Window state shape per appId:
 * { isOpen, isMinimized, isMaximized, zIndex, position, size, defaultSize }
 */
const DEFAULT_WINDOW_STATE = (defaultSize = { width: 700, height: 500 }) => ({
    isOpen: false,
    isMinimized: false,
    isMaximized: false,
    zIndex: 100,
    position: null,            // null = center on first open
    size: { ...defaultSize },
    defaultSize: { ...defaultSize },
})

/**
 * Centers a window in the current viewport.
 * @param {{ width: number, height: number }} size
 * @returns {{ x: number, y: number }}
 */
function centerPosition(size) {
    const x = Math.max(0, (window.innerWidth - size.width) / 2)
    const y = Math.max(28, (window.innerHeight - size.height) / 2)
    return { x, y }
}

// ─── Store ────────────────────────────────────────────────────
export const useWindowStore = create(
    immer((set, get) => ({
        // State
        windows: {},       // { [appId]: WindowState }
        highestZ: 100,
        activeApp: null,

        // ── Helpers ──────────────────────────────────────────────

        /** Ensures an app entry exists in the windows map */
        _ensureWindow: (appId, defaultSize) => {
            set(state => {
                if (!state.windows[appId]) {
                    state.windows[appId] = DEFAULT_WINDOW_STATE(defaultSize)
                }
            })
        },

        // ── Actions ──────────────────────────────────────────────

        /**
         * Open a window. Initializes state if not present.
         * @param {string} appId
         * @param {{ width: number, height: number }} [defaultSize]
         */
        openWindow: (appId, defaultSize) => {
            set(state => {
                if (!state.windows[appId]) {
                    state.windows[appId] = DEFAULT_WINDOW_STATE(defaultSize)
                }
                const win = state.windows[appId]
                win.isOpen = true
                win.isMinimized = false
                if (!win.position) {
                    win.position = centerPosition(win.size)
                }
                const z = getNextZ()
                win.zIndex = z
                state.highestZ = z
                state.activeApp = appId
            })
        },

        /** Close a window and reset its position */
        closeWindow: (appId) => {
            set(state => {
                if (!state.windows[appId]) return
                state.windows[appId].isOpen = false
                state.windows[appId].isMinimized = false
                state.windows[appId].isMaximized = false
                state.windows[appId].position = null
                if (state.activeApp === appId) state.activeApp = null
            })
        },

        /** Minimize a window */
        minimizeWindow: (appId) => {
            set(state => {
                if (!state.windows[appId]) return
                state.windows[appId].isMinimized = true
                if (state.activeApp === appId) state.activeApp = null
            })
        },

        /** Toggle maximize / restore a window */
        maximizeWindow: (appId) => {
            set(state => {
                if (!state.windows[appId]) return
                const win = state.windows[appId]
                win.isMaximized = !win.isMaximized
                if (win.isMaximized) {
                    win.size = { width: window.innerWidth, height: window.innerHeight - 28 }
                    win.position = { x: 0, y: 28 }
                } else {
                    win.size = { ...win.defaultSize }
                    win.position = centerPosition(win.defaultSize)
                }
            })
        },

        /** Bring a window to the front and mark it active */
        focusWindow: (appId) => {
            set(state => {
                if (!state.windows[appId]) return
                const z = getNextZ()
                state.windows[appId].zIndex = z
                state.highestZ = z
                state.activeApp = appId
                // Un-minimize if focused while minimized
                if (state.windows[appId].isMinimized) {
                    state.windows[appId].isMinimized = false
                }
            })
        },

        /** Update drag position from GSAP Draggable */
        updatePosition: (appId, position) => {
            set(state => {
                if (state.windows[appId]) {
                    state.windows[appId].position = position
                }
            })
        },

        /** Update window size from resize handles */
        updateSize: (appId, size) => {
            set(state => {
                if (state.windows[appId]) {
                    state.windows[appId].size = size
                }
            })
        },

        /** Close all open windows */
        resetAll: () => {
            set(state => {
                Object.keys(state.windows).forEach(appId => {
                    state.windows[appId].isOpen = false
                    state.windows[appId].isMinimized = false
                    state.windows[appId].isMaximized = false
                    state.windows[appId].position = null
                })
                state.activeApp = null
            })
            resetZ()
        },
    }))
)

// ─── Selectors ────────────────────────────────────────────────

/**
 * Returns a single window's state slice.
 * @param {string} appId
 */
export const selectWindow = (appId) => (state) =>
    state.windows[appId] ?? DEFAULT_WINDOW_STATE()

/**
 * Returns whether a window is open.
 * @param {string} appId
 */
export const selectIsOpen = (appId) => (state) =>
    state.windows[appId]?.isOpen ?? false

/** Returns the currently active appId */
export const selectActiveApp = (state) => state.activeApp
