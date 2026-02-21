import React, { forwardRef, useState } from 'react'
import { cn } from '@/utils/cn'
import ICON_PATHS from '@/components/icons/AppIcons'

/**
 * WindowHeader — the title bar of every window.
 * Contains traffic lights + icon + title + optional right-side controls.
 *
 * @param {object} props
 * @param {string}       props.title
 * @param {string}       props.icon
 * @param {() => void}   props.onClose
 * @param {() => void}   props.onMinimize
 * @param {() => void}   props.onMaximize
 * @param {boolean}      props.isMaximized
 * @param {React.ReactNode} [props.headerControls]
 * @param {React.RefObject} ref - forwarded to the header element (drag handle)
 */
const WindowHeader = forwardRef(function WindowHeader(
  { title, icon, appId, onClose, onMinimize, onMaximize, isMaximized, headerControls, dark },
  ref
) {
  const headerCls = dark ? 'window-header-dark' : 'window-header'
  const titleColor = dark ? 'text-white/80' : 'text-black/75'

  return (
    <div
      ref={ref}
      className={`${headerCls} h-11 flex items-center px-3 gap-2 flex-shrink-0 select-none`}
      style={{ cursor: 'grab' }}
    >
      {/* Traffic Lights */}
      <TrafficLights
        onClose={onClose}
        onMinimize={onMinimize}
        onMaximize={onMaximize}
      />

      {/* Center: Icon + Title */}
      <div className="flex-1 flex items-center justify-center gap-1.5 min-w-0">
        {ICON_PATHS[appId] 
          ? <img src={ICON_PATHS[appId]} alt={title} width={16} height={16}
              style={{ objectFit: 'contain' }} draggable={false} />
          : <span className="text-sm leading-none">{icon}</span>
        }
        <span
          className={`text-[13px] font-medium ${titleColor} truncate`}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title}
        </span>
      </div>

      {/* Right: Optional controls */}
      <div className="flex items-center gap-1">
        {headerControls ?? null}
      </div>
    </div>
  )
})

// ─── Traffic Lights ────────────────────────────────────────────
function TrafficLights({ onClose, onMinimize, onMaximize }) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="flex items-center gap-[6px] flex-shrink-0"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Red — Close */}
      <button
        onClick={e => { e.stopPropagation(); onClose() }}
        aria-label="Close window"
        className={cn(
          'traffic-red w-[13px] h-[13px] rounded-full flex items-center justify-center',
          'transition-all duration-150 hover:brightness-90 active:brightness-75'
        )}
        style={{ fontSize: 9, lineHeight: 1, color: 'rgba(0,0,0,0.5)' }}
      >
        {hovered && '×'}
      </button>

      {/* Yellow — Minimize */}
      <button
        onClick={e => { e.stopPropagation(); onMinimize() }}
        aria-label="Minimize window"
        className={cn(
          'traffic-yellow w-[13px] h-[13px] rounded-full flex items-center justify-center',
          'transition-all duration-150 hover:brightness-90 active:brightness-75'
        )}
        style={{ fontSize: 9, lineHeight: 1, color: 'rgba(0,0,0,0.5)' }}
      >
        {hovered && '−'}
      </button>

      {/* Green — Maximize */}
      <button
        onClick={e => { e.stopPropagation(); onMaximize() }}
        aria-label="Maximize window"
        className={cn(
          'traffic-green w-[13px] h-[13px] rounded-full flex items-center justify-center',
          'transition-all duration-150 hover:brightness-90 active:brightness-75'
        )}
        style={{ fontSize: 9, lineHeight: 1, color: 'rgba(0,0,0,0.5)' }}
      >
        {hovered && (
          <svg width="8" height="8" viewBox="0 0 8 8" fill="currentColor">
            <path d="M1 1L7 7M7 1L1 7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
        )}
      </button>
    </div>
  )
}

export default WindowHeader
