import gsap from 'gsap'
import { Draggable } from 'gsap/Draggable'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Register all GSAP plugins once at module load time
gsap.registerPlugin(Draggable, ScrollTrigger)

// Helper: map a value from one range to another
export function mapRange(value, inMin, inMax, outMin, outMax) {
    const clamped = Math.max(inMin, Math.min(inMax, value))
    return outMin + ((clamped - inMin) / (inMax - inMin)) * (outMax - outMin)
}

export { gsap, Draggable, ScrollTrigger }
