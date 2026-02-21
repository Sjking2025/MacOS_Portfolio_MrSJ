import { useEffect, useRef, useCallback } from 'react'
import { gsap, Draggable, mapRange } from '@/utils/gsap'

/**
 * useGSAPDock — attaches GSAP magnification to the dock on mousemove.
 *
 * @param {React.RefObject} dockRef - ref to the dock container element
 * @param {React.RefObject[]} iconRefs - array of refs to each dock icon element
 * @returns {void}
 */
export function useGSAPDock(dockRef, iconRefs) {
    const rafRef = useRef(null)

    const handleMouseMove = useCallback((e) => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)

        rafRef.current = requestAnimationFrame(() => {
            iconRefs.forEach(ref => {
                if (!ref.current) return

                const rect = ref.current.getBoundingClientRect()
                const iconCenterX = rect.left + rect.width / 2
                const iconCenterY = rect.top + rect.height / 2

                const distance = Math.hypot(e.clientX - iconCenterX, e.clientY - iconCenterY)

                const scale = mapRange(distance, 0, 120, 1.65, 1.0)
                const translateY = mapRange(distance, 0, 120, -20, 0)

                gsap.to(ref.current, {
                    scale,
                    y: translateY,
                    duration: 0.2,
                    ease: 'power2.out',
                    overwrite: 'auto',
                })
            })
        })
    }, [iconRefs])

    const handleMouseLeave = useCallback(() => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)

        iconRefs.forEach(ref => {
            if (!ref.current) return
            gsap.to(ref.current, {
                scale: 1,
                y: 0,
                duration: 0.3,
                ease: 'power2.out',
                overwrite: 'auto',
            })
        })
    }, [iconRefs])

    useEffect(() => {
        const dock = dockRef.current
        if (!dock) return

        dock.addEventListener('mousemove', handleMouseMove)
        dock.addEventListener('mouseleave', handleMouseLeave)

        return () => {
            dock.removeEventListener('mousemove', handleMouseMove)
            dock.removeEventListener('mouseleave', handleMouseLeave)
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
        }
    }, [dockRef, handleMouseMove, handleMouseLeave])
}
