import React, { useRef, useMemo, forwardRef } from 'react'
import { Tooltip } from 'react-tooltip'
import { useWindowStore } from '@/store/useWindowStore'
import { useGSAPDock } from '@/hooks/useGSAPDock'
import { APPS } from '@/constants/apps'
import { gsap } from '@/utils/gsap'
import { cn } from '@/utils/cn'
import DockIcon from './DockIcon'

// ─── Dock ──────────────────────────────────────────────────────
/**
 * macOS-style dock with GSAP magnification effect.
 * Groups: core apps [0-4] | utilities [5+]
 */
const Dock = forwardRef(function Dock(props, ref) {
  const dockRef  = useRef(null)
  // Create a stable array of refs, one per app
  const iconRefs = useMemo(() => APPS.map(() => React.createRef()), [])

  useGSAPDock(dockRef, iconRefs)

  const coreApps      = APPS.filter(a => a.dockIndex <= 4)
  const utilityApps   = APPS.filter(a => a.dockIndex >= 5)
  const allApps       = [...coreApps, ...utilityApps]

  return (
    <div
      ref={ref}
      className="fixed bottom-3 left-0 right-0 flex justify-center pointer-events-none"
      style={{ zIndex: 5000 }}
    >
      <div
        ref={dockRef}
        className="dock-container flex items-end gap-1 px-3 py-1.5 rounded-2xl pointer-events-auto"
      >
        {/* Core apps */}
        {coreApps.map((app, idx) => (
          <DockIcon
            key={app.id}
            app={app}
            iconRef={iconRefs[idx]}
          />
        ))}

        {/* Divider */}
        {utilityApps.length > 0 && (
          <div className="w-px h-9 bg-white/20 mx-1 self-center flex-shrink-0" />
        )}

        {/* Utility apps */}
        {utilityApps.map((app, idx) => (
          <DockIcon
            key={app.id}
            app={app}
            iconRef={iconRefs[coreApps.length + idx]}
          />
        ))}
      </div>

      {/* Tooltip portal */}
      <Tooltip
        id="dock-tooltip"
        place="top"
        style={{
          background: 'rgba(30,30,32,0.92)',
          backdropFilter: 'blur(12px)',
          borderRadius: 8,
          fontSize: 12,
          fontWeight: 500,
          padding: '4px 10px',
          border: '1px solid rgba(255,255,255,0.12)',
          color: '#F2F2F7',
          pointerEvents: 'none',
        }}
      />
    </div>
  )
})

export default Dock
