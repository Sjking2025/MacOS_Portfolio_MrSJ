import { useEffect, useRef, useCallback } from 'react'
import { gsap, mapRange } from '@/utils/gsap'

/**
 * useMouseDistance — animates font-variation-settings wght on a
 * collection of letter elements based on cursor distance.
 *
 * @param {React.RefObject} containerRef - ref to the hero container
 * @param {React.RefObject[]} letterRefs - array of refs to individual letter spans
 * @param {{ maxWeight?: number, minWeight?: number, radius?: number }} options
 */
export function useMouseDistance(
    containerRef,
    letterRefs,
    { maxWeight = 900, minWeight = 100, radius = 160 } = {}
) {
    const rafRef = useRef(null)

    const handleMouseMove = useCallback((e) => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)

        rafRef.current = requestAnimationFrame(() => {
            letterRefs.forEach(ref => {
                if (!ref.current) return

                const rect = ref.current.getBoundingClientRect()
                const centerX = rect.left + rect.width / 2
                const centerY = rect.top + rect.height / 2

                const distance = Math.hypot(e.clientX - centerX, e.clientY - centerY)
                const weight = mapRange(distance, 0, radius, maxWeight, minWeight)

                gsap.to(ref.current, {
                    duration: 0.15,
                    ease: 'power2.out',
                    fontVariationSettings: `'wght' ${Math.round(weight)}`,
                    overwrite: 'auto',
                })
            })
        })
    }, [letterRefs, maxWeight, minWeight, radius])

    const handleMouseLeave = useCallback(() => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current)
        letterRefs.forEach(ref => {
            if (!ref.current) return
            gsap.to(ref.current, {
                duration: 0.4,
                ease: 'power2.out',
                fontVariationSettings: `'wght' 300`,
                overwrite: 'auto',
            })
        })
    }, [letterRefs])

    useEffect(() => {
        const container = containerRef.current
        if (!container) return

        container.addEventListener('mousemove', handleMouseMove)
        container.addEventListener('mouseleave', handleMouseLeave)

        return () => {
            container.removeEventListener('mousemove', handleMouseMove)
            container.removeEventListener('mouseleave', handleMouseLeave)
            if (rafRef.current) cancelAnimationFrame(rafRef.current)
        }
    }, [containerRef, handleMouseMove, handleMouseLeave])
}
