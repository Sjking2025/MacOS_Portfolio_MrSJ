import React, {
  useRef,
  useEffect,
  useLayoutEffect,
  useCallback,
  useState,
} from 'react'
import { gsap, Draggable } from '@/utils/gsap'
import { cn } from '@/utils/cn'
import { useWindowStore } from '@/store/useWindowStore'
import WindowHeader from '@/components/shared/WindowHeader'

/**
 * windowWrapper HOC — wraps any app component with:
 *  - GSAP-powered dragging (header handle only)
 *  - Open / close / minimize animations
 *  - focusWindow on click
 *  - z-index management
 *  - Optional resize handles
 *
 * @param {React.ComponentType} WrappedComponent
 * @param {{
 *   appId: string,
 *   title: string,
 *   icon: string,
 *   minWidth?: number,
 *   minHeight?: number,
 *   defaultWidth?: number,
 *   defaultHeight?: number,
 *   resizable?: boolean,
 *   scrollable?: boolean,
 * }} config
 * @returns {React.ComponentType}
 */
function windowWrapper(WrappedComponent, config) {
  const {
    appId,
    title,
    icon,
    minWidth  = 400,
    minHeight = 300,
    defaultWidth  = 700,
    defaultHeight = 500,
    resizable = false,
    scrollable = true,
    dark = false,
  } = config

  const defaultSize = { width: defaultWidth, height: defaultHeight }

  function WindowComponent(props) {
    const containerRef = useRef(null)
    const headerRef    = useRef(null)
    const draggableRef = useRef(null)

    // Store selectors
    const win          = useWindowStore(s => s.windows[appId])
    const openWindow   = useWindowStore(s => s.openWindow)
    const closeWindow  = useWindowStore(s => s.closeWindow)
    const minimizeWindow  = useWindowStore(s => s.minimizeWindow)
    const maximizeWindow  = useWindowStore(s => s.maximizeWindow)
    const focusWindow  = useWindowStore(s => s.focusWindow)
    const updatePosition = useWindowStore(s => s.updatePosition)

    // Register this window in the store without opening it,
    // and immediately position it to the center so it never flashes at (0,0)
    useEffect(() => {
      useWindowStore.getState()._ensureWindow(appId, defaultSize)
      if (containerRef.current) {
        const cx = Math.max(0, (window.innerWidth  - defaultSize.width)  / 2)
        const cy = Math.max(28, (window.innerHeight - defaultSize.height) / 2)
        gsap.set(containerRef.current, { x: cx, y: cy, opacity: 0 })
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const isOpen      = win?.isOpen      ?? false
    const isMinimized = win?.isMinimized ?? false
    const isMaximized = win?.isMaximized ?? false
    const zIndex      = win?.zIndex      ?? 100
    const position    = win?.position    ?? null
    const size        = win?.size        ?? defaultSize

    // Position from store (after dragging) or compute center
    const targetX = position?.x ?? Math.max(0, (window.innerWidth  - size.width)  / 2)
    const targetY = position?.y ?? Math.max(28, (window.innerHeight - size.height) / 2)

    // ── Open / close visibility ────────────────────────────────
    // Track previous isOpen so we can animate close as well
    const prevOpenRef = useRef(false)
    useLayoutEffect(() => {
      const el = containerRef.current
      if (!el) return

      if (isOpen && !isMinimized) {
        // Position first, then animate in
        gsap.set(el, { x: targetX, y: targetY, pointerEvents: 'auto' })
        gsap.fromTo(el,
          { scale: 0.88, opacity: 0 },
          { scale: 1, opacity: 1, duration: 0.26, ease: 'back.out(1.5)', clearProps: 'scale' }
        )
        prevOpenRef.current = true
      } else if (!isOpen && prevOpenRef.current) {
        // Animate out then hide
        gsap.to(el, {
          scale: 0.88, opacity: 0, duration: 0.18, ease: 'power2.in',
          onComplete: () => gsap.set(el, { pointerEvents: 'none' })
        })
        prevOpenRef.current = false
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, isMinimized])

    // ── GSAP Draggable ─────────────────────────────────────────
    useEffect(() => {
      if (!containerRef.current || !headerRef.current || isMaximized) return

      // Destroy existing Draggable instance
      draggableRef.current?.kill()

      draggableRef.current = Draggable.create(containerRef.current, {
        type: 'x,y',
        trigger: headerRef.current,
        cursor: 'grab',
        activeCursor: 'grabbing',
        bounds: {
          minX: 0,
          minY: 28,
          maxX: window.innerWidth  - size.width,
          maxY: window.innerHeight - size.height,
        },
        onDragStart() {
          focusWindow(appId)
        },
        onDrag() {
          updatePosition(appId, {
            x: this.x,
            y: this.y,
          })
        },
      })[0]

      return () => {
        draggableRef.current?.kill()
      }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, isMaximized, size.width, size.height])

    const handleClose = useCallback(() => {
      closeWindow(appId)
    }, [closeWindow])

    // ── Minimize handler ───────────────────────────────────────
    const handleMinimize = useCallback(() => {
      if (!containerRef.current) return

      // Get dock icon position to animate toward
      const dockIcon = document.querySelector(`[data-dock-id="${appId}"]`)
      const target = dockIcon
        ? dockIcon.getBoundingClientRect()
        : { left: window.innerWidth / 2, top: window.innerHeight - 60 }

      gsap.to(containerRef.current, {
        x: target.left - size.width / 2,
        y: target.top,
        scale: 0.12,
        opacity: 0,
        duration: 0.35,
        ease: 'power3.in',
        onComplete: () => {
          minimizeWindow(appId)
          // Reset position for when it's restored
          gsap.set(containerRef.current, {
            x: targetX,
            y: targetY,
            scale: 1,
            opacity: 1,
          })
        },
      })
    }, [minimizeWindow, size, targetX, targetY])

    // ── Maximize handler ───────────────────────────────────────
    const handleMaximize = useCallback(() => {
      if (!containerRef.current) return

      if (!isMaximized) {
        gsap.to(containerRef.current, {
          x: 0,
          y: 28,
          width: window.innerWidth,
          height: window.innerHeight - 28,
          duration: 0.3,
          ease: 'power3.inOut',
        })
      } else {
        gsap.to(containerRef.current, {
          x: targetX,
          y: targetY,
          width: size.width,
          height: size.height,
          duration: 0.3,
          ease: 'power3.inOut',
        })
      }
      maximizeWindow(appId)
    }, [isMaximized, maximizeWindow, targetX, targetY, size])

    // ── Focus on click ─────────────────────────────────────────
    const handleMouseDown = useCallback(() => {
      focusWindow(appId)
    }, [focusWindow])


    return (
      <div
        ref={containerRef}
        data-window-id={appId}
        onMouseDown={handleMouseDown}
        style={{
          position: 'fixed',
          // GSAP controls transform (x, y, scale, opacity) — no inline transform
          zIndex: isOpen && !isMinimized ? zIndex : -1,
          width:  isMaximized ? '100vw' : size.width,
          height: isMaximized ? 'calc(100vh - 28px)' : size.height,
          top: 0,
          left: 0,
          minWidth:  minWidth,
          minHeight: minHeight,
          borderRadius: isMaximized ? 0 : 12,
          overflow: 'hidden',
          // Keep in DOM but visually hidden when not open
          visibility: isOpen && !isMinimized ? 'visible' : 'hidden',
          pointerEvents: isOpen && !isMinimized ? 'auto' : 'none',
        }}
        className={cn(
          dark ? 'window-chrome-dark' : 'window-chrome',
          'flex flex-col',
          isMaximized && 'rounded-none'
        )}
      >
        {/* ── Window Header (drag handle) ── */}
        <WindowHeader
          ref={headerRef}
          title={title}
          icon={icon}
          appId={appId}
          dark={dark}
          onClose={handleClose}
          onMinimize={handleMinimize}
          onMaximize={handleMaximize}
          isMaximized={isMaximized}
          headerControls={props.headerControls}
        />

        {/* ── App Content ── */}
        <div
          className={cn(
            'flex-1 overflow-hidden relative',
            scrollable && 'window-scroll'
          )}
        >
          <WrappedComponent {...props} appId={appId} windowSize={size} />
        </div>

        {/* ── Resize Handles ── */}
        {resizable && !isMaximized && (
          <>
            <ResizeHandle appId={appId} direction="bottom" containerRef={containerRef} />
            <ResizeHandle appId={appId} direction="corner" containerRef={containerRef} />
          </>
        )}
      </div>
    )
  }

  WindowComponent.displayName = `Window(${appId})`
  return WindowComponent
}

// ─── ResizeHandle ──────────────────────────────────────────────
function ResizeHandle({ appId, direction, containerRef }) {
  const handleRef = useRef(null)
  const updateSize = useWindowStore(s => s.updateSize)

  useEffect(() => {
    if (!handleRef.current || !containerRef.current) return

    const dragInstance = Draggable.create(handleRef.current, {
      type: direction === 'bottom' ? 'y' : 'x,y',
      onDrag() {
        const container = containerRef.current
        if (!container) return
        const rect = container.getBoundingClientRect()
        const newWidth  = direction !== 'bottom' ? Math.max(400, rect.width  + this.deltaX) : rect.width
        const newHeight = Math.max(300, rect.height + this.deltaY)
        gsap.set(container, { width: newWidth, height: newHeight })
        updateSize(appId, { width: newWidth, height: newHeight })
      },
    })[0]

    return () => dragInstance.kill()
  }, [appId, direction, containerRef, updateSize])

  return (
    <div
      ref={handleRef}
      className={cn(
        'absolute bg-transparent z-50',
        direction === 'bottom'
          ? 'bottom-0 left-4 right-4 h-2 cursor-s-resize'
          : 'bottom-0 right-0 w-4 h-4 cursor-se-resize'
      )}
    />
  )
}

export default windowWrapper
