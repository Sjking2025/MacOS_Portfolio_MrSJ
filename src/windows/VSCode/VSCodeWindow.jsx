import React, { useState } from 'react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { ChevronRight } from 'lucide-react'
import windowWrapper from '@/hoc/windowWrapper'
import { cn } from '@/utils/cn'

const FILE_TREE = [
  { name: 'src', type: 'folder', children: [
    { name: 'App.jsx', type: 'file', lang: 'jsx' },
    { name: 'hoc', type: 'folder', children: [
      { name: 'windowWrapper.jsx', type: 'file', lang: 'jsx' },
    ]},
    { name: 'store', type: 'folder', children: [
      { name: 'useWindowStore.js', type: 'file', lang: 'javascript' },
      { name: 'useThemeStore.js',  type: 'file', lang: 'javascript' },
    ]},
    { name: 'hooks', type: 'folder', children: [
      { name: 'useGSAPDock.js',    type: 'file', lang: 'javascript' },
      { name: 'useKeyboard.js',    type: 'file', lang: 'javascript' },
    ]},
  ]},
]

const CODE_SAMPLES = {
  'App.jsx': `import React, { useState } from 'react'
import Desktop from '@/components/desktop/Desktop'
import TopBar from '@/components/navbar/TopBar'
import Dock from '@/components/dock/Dock'
import BootSequence from '@/components/BootSequence'
import NotificationStack from '@/components/NotificationStack'

export default function App() {
  const [booted, setBooted] = useState(false)
  
  return (
    <>
      {!booted && <BootSequence onComplete={() => setBooted(true)} />}
      <div className="relative w-screen h-screen overflow-hidden">
        <TopBar />
        <Desktop />
        <Dock />
        <NotificationStack />
      </div>
    </>
  )
}`,
  'windowWrapper.jsx': `import React, { useRef, useEffect } from 'react'
import { gsap, Draggable } from '@/utils/gsap'
import { useWindowStore } from '@/store/useWindowStore'
import WindowHeader from '@/components/shared/WindowHeader'

function windowWrapper(WrappedComponent, config) {
  const { appId, title, icon, defaultWidth, defaultHeight } = config

  function WindowComponent(props) {
    const containerRef = useRef(null)
    const { isOpen, zIndex, position, size } = useWindowStore(
      s => s.windows[appId] ?? {}
    )

    // Open animation
    useEffect(() => {
      if (!isOpen || !containerRef.current) return
      gsap.fromTo(containerRef.current,
        { scale: 0.85, opacity: 0, y: 20 },
        { scale: 1, opacity: 1, y: 0,
          duration: 0.28, ease: 'back.out(1.4)' }
      )
    }, [isOpen])

    // ... GSAP Draggable, close/minimize/maximize handlers

    return (
      <div ref={containerRef} style={{ zIndex, position: 'fixed' }}>
        <WindowHeader title={title} icon={icon} />
        <WrappedComponent {...props} />
      </div>
    )
  }
  return WindowComponent
}

export default windowWrapper`,
  'useWindowStore.js': `import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'

export const useWindowStore = create(
  immer((set, get) => ({
    windows: {},
    highestZ: 100,
    activeApp: null,

    openWindow: (appId, defaultSize) => {
      set(state => {
        if (!state.windows[appId]) {
          state.windows[appId] = createDefault(defaultSize)
        }
        const win = state.windows[appId]
        win.isOpen = true
        win.isMinimized = false
        win.zIndex = ++state.highestZ
        state.activeApp = appId
      })
    },

    closeWindow: (appId) => {
      set(state => {
        state.windows[appId].isOpen = false
        state.windows[appId].position = null
      })
    },

    focusWindow: (appId) => {
      set(state => {
        state.windows[appId].zIndex = ++state.highestZ
        state.activeApp = appId
      })
    },
  }))
)`,
  'useGSAPDock.js': `import { useEffect, useCallback, useRef } from 'react'
import { gsap, mapRange } from '@/utils/gsap'

export function useGSAPDock(dockRef, iconRefs) {
  const rafRef = useRef(null)

  const handleMouseMove = useCallback((e) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)

    rafRef.current = requestAnimationFrame(() => {
      iconRefs.forEach(ref => {
        if (!ref.current) return
        const rect = ref.current.getBoundingClientRect()
        const distance = Math.hypot(
          e.clientX - (rect.left + rect.width / 2),
          e.clientY - (rect.top + rect.height / 2)
        )
        gsap.to(ref.current, {
          scale: mapRange(distance, 0, 120, 1.65, 1),
          y:     mapRange(distance, 0, 120, -20, 0),
          duration: 0.2,
          ease: 'power2.out',
        })
      })
    })
  }, [iconRefs])

  useEffect(() => {
    const dock = dockRef.current
    if (!dock) return
    dock.addEventListener('mousemove', handleMouseMove)
    return () => dock.removeEventListener('mousemove', handleMouseMove)
  }, [dockRef, handleMouseMove])
}`,
}

function VSCodeWindow() {
  const [openFiles, setOpenFiles] = useState(['App.jsx'])
  const [activeFile, setActiveFile] = useState('App.jsx')
  const [expanded, setExpanded] = useState({ src: true, hoc: false, store: false, hooks: false })

  const openFile = (name) => {
    if (!openFiles.includes(name)) setOpenFiles(f => [...f, name])
    setActiveFile(name)
  }

  const closeFile = (name, e) => {
    e.stopPropagation()
    const newOpen = openFiles.filter(f => f !== name)
    setOpenFiles(newOpen)
    if (activeFile === name) setActiveFile(newOpen[newOpen.length - 1] ?? null)
  }

  const code = CODE_SAMPLES[activeFile] ?? `// Select a file from the explorer`

  function TreeNode({ node, depth = 0 }) {
    const isFolder = node.type === 'folder'
    const isExpanded = expanded[node.name] ?? false

    return (
      <div>
        <button
          onClick={() => isFolder
            ? setExpanded(e => ({ ...e, [node.name]: !isExpanded }))
            : openFile(node.name)
          }
          className={cn(
            'w-full flex items-center gap-1 py-0.5 px-2 text-[12px] text-white/70 hover:bg-white/8 hover:text-white transition-colors text-left',
            activeFile === node.name && 'bg-white/10 text-white'
          )}
          style={{ paddingLeft: `${8 + depth * 12}px` }}
        >
          {isFolder && (
            <ChevronRight
              size={10}
              className={cn('transition-transform', isExpanded && 'rotate-90')}
            />
          )}
          {!isFolder && <span className="w-2.5" />}
          <span>{isFolder ? '📁' : '📄'}</span>
          <span className="ml-1">{node.name}</span>
        </button>
        {isFolder && isExpanded && node.children?.map(c => (
          <TreeNode key={c.name} node={c} depth={depth + 1} />
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] text-[13px]">
      {/* File tabs */}
      <div className="flex items-center bg-[#252526] border-b border-white/8 overflow-x-auto flex-shrink-0">
        {openFiles.map(f => (
          <div
            key={f}
            onClick={() => setActiveFile(f)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 cursor-default border-r border-white/5 text-[12px] flex-shrink-0 transition-colors',
              activeFile === f ? 'bg-[#1e1e1e] text-white border-t border-t-macos-blue' : 'text-white/50 hover:bg-white/5'
            )}
          >
            <span>📄</span>
            <span>{f}</span>
            <button onClick={e => closeFile(f, e)} className="text-white/30 hover:text-white ml-1" aria-label="Close tab">×</button>
          </div>
        ))}
      </div>

      {/* Main area */}
      <div className="flex flex-1 overflow-hidden">
        {/* File explorer */}
        <div className="w-48 bg-[#252526] border-r border-white/8 flex-shrink-0 overflow-y-auto">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-white/40 px-2 py-2">Explorer</p>
          {FILE_TREE.map(node => <TreeNode key={node.name} node={node} />)}
        </div>

        {/* Code pane */}
        <div className="flex-1 overflow-auto">
          <SyntaxHighlighter
            language="jsx"
            style={vscDarkPlus}
            showLineNumbers
            customStyle={{ margin: 0, padding: '16px', background: '#1e1e1e', height: '100%', fontSize: 12 }}
            lineNumberStyle={{ color: 'rgba(255,255,255,0.2)', minWidth: 36 }}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between px-3 py-0.5 bg-macos-blue text-white text-[11px] flex-shrink-0">
        <div className="flex items-center gap-3">
          <span>⎇ main</span>
          <span>✓ 0 errors</span>
        </div>
        <div className="flex items-center gap-3">
          <span>{activeFile?.split('.').pop()?.toUpperCase() ?? 'JSX'}</span>
          <span>UTF-8</span>
          <span>React 18</span>
        </div>
      </div>
    </div>
  )
}

export default windowWrapper(VSCodeWindow, {
  appId: 'vscode',
  title: 'VS Code',
  icon: '💻',
  defaultWidth: 920,
  defaultHeight: 620,
  minWidth: 700,
  minHeight: 460,
  resizable: true,
  scrollable: false,
  dark: true,
})
