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

// Helper: clamp a value between min and max
export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

// Helper: Euclidean distance between two points
export const distance = (x1, y1, x2, y2) =>
    Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2)

export { gsap, Draggable, ScrollTrigger }
