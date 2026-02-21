import React, { useState } from 'react'
import { ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import windowWrapper from '@/hoc/windowWrapper'

function ResumeWindow() {
  const [page, setPage]   = useState(1)
  const [zoom, setZoom]   = useState(100)
  const [error, setError] = useState(false)
  const TOTAL_PAGES = 2
  const ZOOM_LEVELS = [75, 100, 125, 150]

  const cycleZoom = (dir) => {
    const idx = ZOOM_LEVELS.indexOf(zoom)
    const next = dir === 'in'
      ? ZOOM_LEVELS[Math.min(idx + 1, ZOOM_LEVELS.length - 1)]
      : ZOOM_LEVELS[Math.max(idx - 1, 0)]
    setZoom(next)
  }

  return (
    <div className="flex flex-col h-full bg-[#1c1c1e]">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/8 flex-shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-1 text-white/50 hover:text-white disabled:opacity-25 transition-colors"
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-[12px] text-white/60">
            Page <span className="text-white font-medium">{page}</span> of {TOTAL_PAGES}
          </span>
          <button
            onClick={() => setPage(p => Math.min(TOTAL_PAGES, p + 1))}
            disabled={page === TOTAL_PAGES}
            className="p-1 text-white/50 hover:text-white disabled:opacity-25 transition-colors"
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => cycleZoom('out')} className="p-1 text-white/50 hover:text-white transition-colors" aria-label="Zoom out">
            <ZoomOut size={14} />
          </button>
          <span className="text-[12px] text-white/60 w-10 text-center">{zoom}%</span>
          <button onClick={() => cycleZoom('in')} className="p-1 text-white/50 hover:text-white transition-colors" aria-label="Zoom in">
            <ZoomIn size={14} />
          </button>
          <a
            href="/resume.pdf"
            download="Alex_Chen_Resume.pdf"
            className="flex items-center gap-1.5 ml-2 px-3 py-1 bg-macos-blue rounded-md text-white text-[12px] font-medium hover:bg-blue-500 transition-colors"
            aria-label="Download resume"
          >
            <Download size={12} />
            Download
          </a>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 window-scroll overflow-y-auto flex items-start justify-center p-4 bg-[#111113]">
        {error ? (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <span className="text-5xl">📄</span>
            <p className="text-[14px] text-white/60">PDF not found</p>
            <p className="text-[12px] text-white/30">Place your resume at <code className="text-white/50">/public/resume.pdf</code></p>
            <a
              href="/resume.pdf"
              download
              className="mt-2 px-4 py-2 bg-macos-blue rounded-lg text-white text-[13px] font-medium hover:bg-blue-500 transition-colors"
            >
              Download Anyway
            </a>
          </div>
        ) : (
          <div
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease',
            }}
          >
            <iframe
              src={`/resume.pdf#page=${page}`}
              title="Resume PDF"
              width="595"
              height="842"
              className="rounded-lg shadow-2xl"
              style={{ border: 'none', background: 'white' }}
              onError={() => setError(true)}
            />
          </div>
        )}
      </div>
    </div>
  )
}

export default windowWrapper(ResumeWindow, {
  appId: 'resume',
  title: 'Resume',
  icon: '📄',
  defaultWidth: 680,
  defaultHeight: 880,
  minWidth: 680,
  minHeight: 500,
  resizable: false,
  scrollable: false,
})
