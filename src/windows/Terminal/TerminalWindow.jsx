import React, { useState, useRef, useEffect, useCallback } from 'react'
import { useWindowStore } from '@/store/useWindowStore'
import { SKILLS } from '@/constants/skills'
import { PROJECTS } from '@/constants/projects'
import { SOCIALS } from '@/constants/socials'
import windowWrapper from '@/hoc/windowWrapper'
import { cn } from '@/utils/cn'

const WELCOME_BANNER = `
 █████╗ ██╗     ███████╗██╗  ██╗     ██████╗██╗  ██╗███████╗███╗   ██╗
██╔══██╗██║     ██╔════╝╚██╗██╔╝    ██╔════╝██║  ██║██╔════╝████╗  ██║
███████║██║     █████╗   ╚███╔╝     ██║     ███████║█████╗  ██╔██╗ ██║
██╔══██║██║     ██╔══╝   ██╔██╗     ██║     ██╔══██║██╔══╝  ██║╚██╗██║
██║  ██║███████╗███████╗██╔╝ ██╗    ╚██████╗██║  ██║███████╗██║ ╚████║
╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝     ╚═════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═══╝
`

const COMMANDS = {
  help: () => ({
    type: 'info',
    lines: [
      '╔══════════════════════════════════╗',
      '║  Available Commands              ║',
      '╠══════════════════════════════════╣',
      '║  whoami      — About me          ║',
      '║  skills      — Tech stack        ║',
      '║  projects    — My projects       ║',
      '║  contact     — How to reach me   ║',
      '║  open [app]  — Open an app       ║',
      '║  neofetch    — System info       ║',
      '║  clear       — Clear terminal    ║',
      '║  help        — This help menu    ║',
      '║  sudo hire-me — Easter egg 😄   ║',
      '╚══════════════════════════════════╝',
    ],
  }),
  whoami: () => ({
    type: 'info',
    lines: [
      '  Name     : Alex Chen',
      '  Title    : Full Stack Engineer',
      '  Location : San Francisco, CA',
      '  Focus    : React, Node.js, AI/ML',
      '  Status   : Open to new opportunities',
      '  Email    : alex@example.com',
    ],
  }),
  projects: () => ({
    type: 'success',
    lines: PROJECTS.map(p =>
      `  ${p.icon}  ${p.name.padEnd(20)} — ${p.description.slice(0, 45)}…`
    ),
  }),
  contact: () => ({
    type: 'info',
    lines: SOCIALS.map(s => `  ${s.icon}  ${s.platform.padEnd(14)} ${s.url}`),
  }),
  neofetch: () => ({
    type: 'system',
    lines: [
      '         _____           OS: Portfolio OS 2.0',
      '        /     \\          Host: Alex Chen Portfolio',
      '       / ,---. \\         Kernel: React 18.3.1',
      '       \\ \\___, /         Uptime: Since Jan 2024',
      '        \\     /          Shell: Custom JS Shell v1.0',
      '         -----           Resolution: 1920x1080',
      '                         DE: macOS-style (Web)',
      '                         WM: Zustand + GSAP',
      '                         Theme: Dark Glassmorphism',
      '                         Icons: Unicode Emoji',
      '                         Terminal: Custom React',
      '                         CPU: Client\'s Browser',
      '                         Memory: Your RAM 😄',
      '                         Framework: Vite + React',
    ],
  }),
  'sudo hire-me': () => ({
    type: 'easter_egg',
    lines: [
      '🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉',
      '',
      '  Password: ******* (correct!)',
      '  Verifying credentials...',
      '  ✅ sudo: you are now admin',
      '',
      '  Congratulations! You found the Easter egg!',
      '  Your good taste in engineers is noted. 😄',
      '',
      '  Redirecting to: alex@example.com...',
      '  Sending hire request... ✅',
      '',
      '  P.S. Actually just email me. 📧',
      '',
      '🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉🎉',
    ],
  }),
}

function TerminalWindow() {
  const [lines, setLines]       = useState([])
  const [input, setInput]       = useState('')
  const [history, setHistory]   = useState([])
  const [histIdx, setHistIdx]   = useState(-1)
  const [booted, setBooted]     = useState(false)
  const inputRef   = useRef(null)
  const bottomRef  = useRef(null)
  const openWindow = useWindowStore(s => s.openWindow)

  // Boot: show welcome banner + auto-run help
  useEffect(() => {
    if (booted) return
    setBooted(true)

    const welcomeLines = WELCOME_BANNER.split('\n').map(t => ({ type: 'banner', text: t }))
    const initLines = [
      ...welcomeLines,
      { type: 'info', text: 'Welcome to Alex\'s portfolio terminal. Type help for commands.' },
      { type: 'blank', text: '' },
    ]
    setLines(initLines)
  }, [booted])

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [lines])

  const printLines = useCallback((newLines) => {
    let delay = 0
    newLines.forEach((text, i) => {
      setTimeout(() => {
        setLines(prev => [...prev, { type: newLines.type ?? 'output', text }])
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
      }, delay)
      delay += 40
    })
  }, [])

  const runCommand = useCallback((raw) => {
    const cmd = raw.trim().toLowerCase()

    // Echo the command
    setLines(prev => [
      ...prev,
      { type: 'prompt', text: `alex@portfolio:~$ ${raw}` },
    ])

    if (!cmd) return

    // History
    setHistory(h => [raw, ...h.slice(0, 49)])
    setHistIdx(-1)

    if (cmd === 'clear') {
      setLines([])
      return
    }

    if (cmd.startsWith('open ')) {
      const appId = cmd.split(' ')[1]
      openWindow(appId, {})
      printLines([`Opening ${appId}...`])
      return
    }

    if (cmd === 'skills') {
      const out = []
      Object.values(SKILLS).forEach(cat => {
        out.push('')
        out.push(`  ${cat.icon} ${cat.label}`)
        out.push('  ' + '─'.repeat(30))
        cat.items.forEach(item => out.push(`    ▸ ${item}`))
      })
      printLines(out)
      return
    }

    const handler = COMMANDS[cmd]
    if (handler) {
      const result = handler()
      printLines(result.lines)
    } else {
      setLines(prev => [
        ...prev,
        { type: 'error', text: `command not found: ${cmd}. Type 'help' for available commands.` },
      ])
    }
  }, [openWindow, printLines])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter') {
      runCommand(input)
      setInput('')
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const idx = Math.min(histIdx + 1, history.length - 1)
      setHistIdx(idx)
      setInput(history[idx] ?? '')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const idx = Math.max(histIdx - 1, -1)
      setHistIdx(idx)
      setInput(idx === -1 ? '' : history[idx] ?? '')
    }
  }, [histIdx, history, input, runCommand])

  const lineColor = (type) => {
    switch (type) {
      case 'banner':  return '#0A84FF'
      case 'prompt':  return '#30D158'
      case 'error':   return '#FF453A'
      case 'success': return '#A8FF60'
      case 'info':    return '#64ADFF'
      case 'system':  return '#FFD60A'
      case 'easter_egg': return '#FF9F0A'
      default:        return 'rgba(255,255,255,0.8)'
    }
  }

  return (
    <div
      className="terminal-window h-full flex flex-col p-3 text-[13px] leading-5"
      style={{ fontFamily: 'var(--font-mono)' }}
      onClick={() => inputRef.current?.focus()}
    >
      <div className="flex-1 window-scroll overflow-y-auto">
        {lines.map((line, i) => (
          <div key={i} style={{ color: lineColor(line.type), whiteSpace: 'pre' }}>
            {line.text}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input row */}
      <div className="flex items-center gap-2 mt-1 pt-2 border-t border-white/8">
        <span style={{ color: '#30D158' }}>alex@portfolio:~$</span>
        <input
          ref={inputRef}
          autoFocus
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-transparent outline-none text-white/90 caret-green-400"
          style={{ fontFamily: 'var(--font-mono)', fontSize: 13 }}
          aria-label="Terminal input"
          spellCheck={false}
          autoComplete="off"
        />
        <span className="cursor-blink w-[8px] h-[14px] bg-white/70 inline-block" />
      </div>
    </div>
  )
}

export default windowWrapper(TerminalWindow, {
  appId: 'terminal',
  title: 'Terminal',
  icon: '⌨️',
  defaultWidth: 680,
  defaultHeight: 440,
  minWidth: 500,
  minHeight: 320,
  resizable: true,
  scrollable: false,
  dark: true,
})
