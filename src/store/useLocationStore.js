import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

/**
 * Location store — used by the Finder for breadcrumb navigation.
 *
 * State shape:
 *  currentPath:  string[]        e.g. ['Favorites', 'Projects']
 *  history:      string[][]      stack of previous paths
 *  selectedFile: object | null   currently quick-looked file
 */
export const useLocationStore = create(
    immer((set) => ({
        currentPath: ['Favorites'],
        history: [],
        selectedFile: null,

        /** Navigate to a new path, pushing the current one onto history */
        navigateTo: (pathArray) => {
            set(state => {
                state.history.push([...state.currentPath])
                state.currentPath = pathArray
                state.selectedFile = null
            })
        },

        /** Navigate one step back in history */
        goBack: () => {
            set(state => {
                if (state.history.length === 0) return
                state.currentPath = state.history.pop()
                state.selectedFile = null
            })
        },

        /** Open a file in Quick Look panel */
        openFile: (fileObject) => {
            set(state => { state.selectedFile = fileObject })
        },

        /** Close Quick Look panel */
        closeFile: () => {
            set(state => { state.selectedFile = null })
        },

        /** Reset to the root path */
        reset: () => {
            set(state => {
                state.currentPath = ['Favorites']
                state.history = []
                state.selectedFile = null
            })
        },
    }))
)
