import React, { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import windowWrapper from '@/hoc/windowWrapper'
import { useLocationStore } from '@/store/useLocationStore'
import { PROJECTS } from '@/constants/projects'
import { cn } from '@/utils/cn'

// ─── Finder App ────────────────────────────────────────────────
function FinderWindow({ windowSize }) {
  const [view, setView] = useState('grid')
  const currentPath  = useLocationStore(s => s.currentPath)
  const history      = useLocationStore(s => s.history)
  const selectedFile = useLocationStore(s => s.selectedFile)
  const navigateTo   = useLocationStore(s => s.navigateTo)
  const goBack       = useLocationStore(s => s.goBack)
  const openFile     = useLocationStore(s => s.openFile)
  const closeFile    = useLocationStore(s => s.closeFile)

  const SIDEBAR_SECTIONS = [
    {
      label: 'Favorites',
      items: [
        { label: 'All Projects',  icon: '🗂️', path: ['Favorites', 'Projects'] },
        { label: 'Frontend',      icon: '🎨', path: ['Favorites', 'Frontend'] },
        { label: 'Backend',       icon: '⚙️', path: ['Favorites', 'Backend']  },
        { label: 'AI Projects',   icon: '🤖', path: ['Favorites', 'AI']       },
      ],
    },
    {
      label: 'Tags',
      items: [
        { label: 'fullstack', icon: '🟦', path: ['Tags', 'fullstack'] },
        { label: 'ai',        icon: '🟧', path: ['Tags', 'ai']        },
        { label: 'frontend',  icon: '🟩', path: ['Tags', 'frontend']  },
        { label: 'backend',   icon: '🟥', path: ['Tags', 'backend']   },
      ],
    },
  ]

  // Determine which projects to show based on path
  const displayedProjects = currentPath.includes('Frontend')
    ? PROJECTS.filter(p => p.tags.includes('frontend'))
    : currentPath.includes('Backend')
    ? PROJECTS.filter(p => p.tags.includes('backend'))
    : currentPath.includes('AI')
    ? PROJECTS.filter(p => p.tags.includes('ai'))
    : PROJECTS

  return (
    <div className="flex h-full text-sm" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Sidebar */}
      <aside className="finder-sidebar w-48 flex-shrink-0 py-3 overflow-y-auto">
        {SIDEBAR_SECTIONS.map(sec => (
          <div key={sec.label} className="mb-4">
            <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-black/40">
              {sec.label}
            </p>
            {sec.items.map(item => {
              const active = JSON.stringify(currentPath) === JSON.stringify(item.path)
              return (
                <button
                  key={item.label}
                  onClick={() => navigateTo(item.path)}
                  className={cn(
                    'w-full flex items-center gap-2 px-2 py-1 mx-1 rounded-md text-[13px] transition-colors',
                    active
                      ? 'bg-macos-blue text-white'
                      : 'text-black/70 hover:bg-black/8 hover:text-black'
                  )}
                  style={{ width: 'calc(100% - 8px)' }}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        ))}
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar row */}
        <div className="flex items-center gap-2 px-3 py-2 border-b border-black/10">
          {/* Back */}
          <button
            onClick={goBack}
            disabled={history.length === 0}
            className="text-black/40 hover:text-black disabled:opacity-20 transition-colors"
            aria-label="Go back"
          >
            ‹
          </button>

          {/* Breadcrumb */}
          <div className="flex items-center gap-1 flex-1 min-w-0 overflow-hidden">
            {currentPath.map((crumb, i) => (
              <React.Fragment key={i}>
                {i > 0 && <ChevronRight size={12} className="text-black/25 flex-shrink-0" />}
                <button
                  onClick={() => navigateTo(currentPath.slice(0, i + 1))}
                  className={cn(
                    'text-[12px] hover:text-black transition-colors truncate',
                    i === currentPath.length - 1 ? 'text-black/80 font-medium' : 'text-black/40'
                  )}
                >
                  {crumb}
                </button>
              </React.Fragment>
            ))}
          </div>

          {/* View toggle */}
          <div className="flex items-center gap-1 p-0.5 rounded-md bg-black/8">
            {['grid', 'list'].map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={cn(
                  'px-2 py-0.5 rounded text-[11px] transition-colors',
                  view === v ? 'bg-white text-black shadow-sm' : 'text-black/40 hover:text-black'
                )}
              >
                {v === 'grid' ? '⊞' : '≡'}
              </button>
            ))}
          </div>
        </div>

        {/* File area */}
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 window-scroll p-3">
            {view === 'grid'
              ? <FileGrid projects={PROJECTS} onOpen={openFile} />
              : <FileList projects={PROJECTS} onOpen={openFile} />
            }
          </div>

          {/* Quick Look panel */}
          {selectedFile && (
            <QuickLook file={selectedFile} onClose={closeFile} />
          )}
        </div>
      </div>
    </div>
  )
}

// ─── File Grid ─────────────────────────────────────────────────
function FileGrid({ projects, onOpen }) {
  const [selected, setSelected] = useState(null)

  return (
    <div className="grid grid-cols-4 gap-3">
      {projects.map(p => (
        <button
          key={p.id}
          onClick={() => setSelected(p.id)}
          onDoubleClick={() => onOpen(p)}
          className={cn(
            'finder-file-card flex flex-col items-center gap-2 p-3 rounded-xl transition-all cursor-default',
            selected === p.id
              ? 'bg-macos-blue/20 ring-2 ring-macos-blue/60'
              : 'hover:bg-black/5'
          )}
        >
          <span className="text-4xl leading-none">{p.icon}</span>
          <span className="text-[11px] text-black/70 text-center leading-tight line-clamp-2">
            {p.name}
          </span>
        </button>
      ))}
    </div>
  )
}

// ─── File List ─────────────────────────────────────────────────
function FileList({ projects, onOpen }) {
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-black/10">
          {['Name', 'Tags', 'Modified', 'Size'].map(col => (
            <th key={col} className="text-left text-[11px] text-black/40 font-medium py-1 px-2">{col}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {projects.map((p, i) => (
          <tr
            key={p.id}
            onDoubleClick={() => onOpen(p)}
            className={cn(
              'border-b border-black/5 hover:bg-macos-blue/10 cursor-default transition-colors',
              i % 2 === 0 && 'bg-black/2'
            )}
          >
            <td className="py-1.5 px-2">
              <div className="flex items-center gap-2">
                <span>{p.icon}</span>
                <span className="text-[12px] text-black/70">{p.name}</span>
              </div>
            </td>
            <td className="py-1.5 px-2">
              <div className="flex flex-wrap gap-0.5">
                {p.tags.slice(0, 2).map(t => (
                  <span key={t} className="text-[10px] bg-black/8 text-black/50 px-1.5 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            </td>
            <td className="py-1.5 px-2 text-[11px] text-black/40">{p.dateModified}</td>
            <td className="py-1.5 px-2 text-[11px] text-black/40">{p.size}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

// ─── Quick Look ────────────────────────────────────────────────
function QuickLook({ file, onClose }) {
  return (
    <div className="w-64 border-l border-black/10 p-4 flex flex-col gap-3 flex-shrink-0 overflow-y-auto bg-white/50">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold text-black/60">Quick Look</span>
        <button onClick={onClose} className="text-black/30 hover:text-black text-xl leading-none">×</button>
      </div>

      <div className="flex flex-col items-center gap-2 py-4">
        <span className="text-6xl">{file.icon}</span>
        <p className="text-[13px] font-semibold text-black/80 text-center">{file.name}</p>
      </div>

      <div className="space-y-2 text-[12px]">
        <p className="text-black/50">{file.description}</p>
        <div className="flex flex-wrap gap-1 mt-2">
          {file.tech?.map(t => (
            <span key={t} className="bg-macos-blue/15 text-macos-blue px-1.5 py-0.5 rounded text-[10px]">{t}</span>
          ))}
        </div>
        <div className="flex gap-2 pt-2">
          {file.liveUrl && (
            <a href={file.liveUrl} target="_blank" rel="noreferrer"
              className="flex-1 text-center py-1 rounded-md bg-macos-blue text-white text-[11px] font-medium hover:bg-macos-blue-dark transition-colors">
              Open ↗
            </a>
          )}
          {file.repoUrl && (
            <a href={file.repoUrl} target="_blank" rel="noreferrer"
              className="flex-1 text-center py-1 rounded-md bg-black/10 text-black/60 text-[11px] font-medium hover:bg-black/15 transition-colors">
              GitHub
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default windowWrapper(FinderWindow, {
  appId: 'finder',
  title: 'Finder',
  icon: '🗂️',
  defaultWidth: 780,
  defaultHeight: 520,
  minWidth: 600,
  minHeight: 400,
  resizable: true,
  scrollable: false,
})
