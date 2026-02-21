import { useEffect, useRef } from 'react'

/**
 * useClickOutside — fires `handler` when a click occurs outside `ref`.
 *
 * @param {React.RefObject} ref - element to detect clicks outside of
 * @param {() => void} handler - callback to fire on outside click
 * @param {boolean} [enabled=true] - whether the listener is active
 */
export function useClickOutside(ref, handler, enabled = true) {
    const handlerRef = useRef(handler)
    handlerRef.current = handler

    useEffect(() => {
        if (!enabled) return

        function onPointerDown(e) {
            if (ref.current && !ref.current.contains(e.target)) {
                handlerRef.current(e)
            }
        }

        // Use pointerdown for faster response, capture phase to catch all events
        document.addEventListener('pointerdown', onPointerDown, true)
        return () => document.removeEventListener('pointerdown', onPointerDown, true)
    }, [ref, enabled])
}
