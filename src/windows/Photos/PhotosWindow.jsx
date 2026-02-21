import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import windowWrapper from '@/hoc/windowWrapper'
import { PROJECTS } from '@/constants/projects'
import { cn } from '@/utils/cn'

const GRADIENT_PALETTES = [
  'from-blue-900 via-indigo-900 to-purple-900',
  'from-green-900 via-teal-900 to-cyan-900',
  'from-orange-900 via-red-900 to-pink-900',
  'from-purple-900 via-violet-900 to-blue-900',
  'from-yellow-900 via-orange-900 to-red-900',
  'from-teal-900 via-emerald-900 to-green-900',
]

// Build photo grid from projects (using gradient placeholders since no images)
const PHOTOS = PROJECTS.flatMap((p, pi) =>
  [1, 2].map((_, si) => ({
    id: `${p.id}-${si}`,
    title: si === 0 ? p.name : `${p.name} — UI`,
    gradient: GRADIENT_PALETTES[(pi * 2 + si) % GRADIENT_PALETTES.length],
    icon: p.icon,
    tags: p.tags,
  }))
)

function PhotosWindow() {
  const [lightbox, setLightbox] = useState(null)
  const [filter, setFilter]     = useState('All')

  const TAG_FILTERS = ['All', 'ai', 'fullstack', 'frontend', 'backend']

  const displayed = filter === 'All'
    ? PHOTOS
    : PHOTOS.filter(p => p.tags.includes(filter))

  return (
    <div className="flex flex-col h-full bg-[#111113]">
      {/* Toolbar */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-white/8 flex-shrink-0">
        <span className="text-[14px] font-semibold text-white" style={{ fontFamily: 'var(--font-display)' }}>
          Projects Gallery
        </span>
        <div className="ml-auto flex items-center gap-1">
          {TAG_FILTERS.map(tag => (
            <button
              key={tag}
              onClick={() => setFilter(tag)}
              className={cn(
                'px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors',
                filter === tag ? 'bg-macos-blue text-white' : 'bg-white/8 text-white/60 hover:bg-white/12 hover:text-white'
              )}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Photo Grid */}
      <div className="flex-1 window-scroll overflow-y-auto p-4">
        <div className="grid grid-cols-3 gap-3">
          <AnimatePresence>
            {displayed.map((photo, i) => (
              <motion.button
                key={photo.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.04, duration: 0.2 }}
                onClick={() => setLightbox(photo)}
                className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer"
                aria-label={`View ${photo.title}`}
              >
                <div className={cn('absolute inset-0 bg-gradient-to-br', photo.gradient)} />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 opacity-80">
                  <span className="text-4xl">{photo.icon}</span>
                </div>
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-end p-2">
                  <p className="text-[11px] font-medium text-white leading-tight">{photo.title}</p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/90 flex items-center justify-center z-50"
            onClick={() => setLightbox(null)}
          >
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 24 }}
              onClick={e => e.stopPropagation()}
              className="relative max-w-lg w-full mx-6 rounded-2xl overflow-hidden shadow-2xl"
            >
              <div className={cn('w-full aspect-video bg-gradient-to-br flex items-center justify-center', lightbox.gradient)}>
                <span className="text-8xl">{lightbox.icon}</span>
              </div>
              <div className="p-4 bg-[#1c1c1e]">
                <div className="flex flex-wrap gap-1 mb-2">
                  {lightbox.tags.map(t => (
                    <span key={t} className="text-[10px] bg-macos-blue/20 text-macos-blue px-1.5 py-0.5 rounded-full">{t}</span>
                  ))}
                </div>
                <p className="text-[15px] font-semibold text-white" style={{ fontFamily: 'var(--font-display)' }}>
                  {lightbox.title}
                </p>
              </div>
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 flex items-center justify-center text-white/80 hover:text-white hover:bg-black/70 transition-colors"
                aria-label="Close lightbox"
              >
                <X size={15} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default windowWrapper(PhotosWindow, {
  appId: 'photos',
  title: 'Photos',
  icon: '🖼️',
  defaultWidth: 820,
  defaultHeight: 580,
  minWidth: 600,
  minHeight: 420,
  resizable: true,
  scrollable: false,
})
