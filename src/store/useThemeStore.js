import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { immer } from 'zustand/middleware/immer'

/**
 * Theme store — toggles between 'light' and 'dark' mode.
 * Persisted to localStorage via Zustand persist middleware.
 * On load, applies the appropriate Tailwind 'dark' class to <html>.
 */
export const useThemeStore = create(
    persist(
        immer((set) => ({
            theme: 'dark',   // Default to dark (macOS dark theme)

            /** Toggle between light and dark */
            toggleTheme: () => {
                set(state => {
                    state.theme = state.theme === 'dark' ? 'light' : 'dark'
                })
                // Apply to DOM immediately after state update
                setTimeout(() => {
                    const { theme } = useThemeStore.getState()
                    applyTheme(theme)
                }, 0)
            },

            /** Set a specific theme */
            setTheme: (theme) => {
                set(state => { state.theme = theme })
                applyTheme(theme)
            },
        })),
        {
            name: 'macos-portfolio-theme',
            onRehydrateStorage: () => (state) => {
                // Apply theme to DOM on initial load from localStorage
                if (state) applyTheme(state.theme)
            },
        }
    )
)

/** Applies the theme class to <html> element */
function applyTheme(theme) {
    const root = document.documentElement
    if (theme === 'dark') {
        root.classList.add('dark')
    } else {
        root.classList.remove('dark')
    }
}

// Apply dark theme immediately on module load (before rehydration)
applyTheme('dark')
