/** Z-Index layers for the macOS portfolio */
export const Z = {
    WALLPAPER: 0,
    DESKTOP_ICON: 10,
    WINDOW_BASE: 100,   // windows start here (bumped dynamically)
    DOCK: 5000,
    NAVBAR: 9999,
    CONTEXT_MENU: 10000,
    NOTIFICATION: 10001,
    SCREENSAVER: 10002,
    BOOT: 10003,
}

let _counter = Z.WINDOW_BASE

/** Returns the next available z-index for a focused window */
export function getNextZ() {
    _counter += 1
    return _counter
}

/** Resets the window z-index counter (call on resetAll) */
export function resetZ() {
    _counter = Z.WINDOW_BASE
}
