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
  } = config

  const defaultSize = { width: defaultWidth, height: defaultHeight }

  function WindowComponent(props) {
    const containerRef = useRef(null)
    const headerRef    = useRef(null)
    const draggableRef = useRef(null)
    const [isClosing, setIsClosing] = useState(false)

    // Store selectors
    const win          = useWindowStore(s => s.windows[appId])
    const openWindow   = useWindowStore(s => s.openWindow)
    const closeWindow  = useWindowStore(s => s.closeWindow)
    const minimizeWindow  = useWindowStore(s => s.minimizeWindow)
    const maximizeWindow  = useWindowStore(s => s.maximizeWindow)
    const focusWindow  = useWindowStore(s => s.focusWindow)
    const updatePosition = useWindowStore(s => s.updatePosition)

    // Ensure the window is registered in the store on first render
    useEffect(() => {
      openWindow(appId, defaultSize)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const isOpen      = win?.isOpen      ?? false
    const isMinimized = win?.isMinimized ?? false
    const isMaximized = win?.isMaximized ?? false
    const zIndex      = win?.zIndex      ?? 100
    const position    = win?.position    ?? null
    const size        = win?.size        ?? defaultSize

    // ── Initial position ──────────────────────────────────────
    const initialX = position?.x ?? Math.max(0, (window.innerWidth  - size.width)  / 2)
    const initialY = position?.y ?? Math.max(28, (window.innerHeight - size.height) / 2)

    // ── Open animation ────────────────────────────────────────
    useLayoutEffect(() => {
      if (!isOpen || !containerRef.current || isMinimized) return

      gsap.fromTo(
        containerRef.current,
        { scale: 0.85, opacity: 0, y: 20 },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          duration: 0.28,
          ease: 'back.out(1.4)',
          clearProps: 'scale,y',
        }
      )
    }, [isOpen])

    // ── GSAP Draggable ─────────────────────────────────────────
    useEffect(() => {
      if (!containerRef.current || !headerRef.current || isMaximized) return

      // Set initial position
      gsap.set(containerRef.current, { x: initialX, y: initialY })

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

    // ── Close handler (animated) ───────────────────────────────
    const handleClose = useCallback(() => {
      if (!containerRef.current || isClosing) return
      setIsClosing(true)

      gsap.to(containerRef.current, {
        scale: 0.85,
        opacity: 0,
        y: 20,
        duration: 0.22,
        ease: 'power2.in',
        onComplete: () => {
          closeWindow(appId)
          setIsClosing(false)
        },
      })
    }, [closeWindow, isClosing])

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
            x: initialX,
            y: initialY,
            scale: 1,
            opacity: 1,
          })
        },
      })
    }, [minimizeWindow, size, initialX, initialY])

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
          x: initialX,
          y: initialY,
          width: size.width,
          height: size.height,
          duration: 0.3,
          ease: 'power3.inOut',
        })
      }
      maximizeWindow(appId)
    }, [isMaximized, maximizeWindow, initialX, initialY, size])

    // ── Focus on click ─────────────────────────────────────────
    const handleMouseDown = useCallback(() => {
      focusWindow(appId)
    }, [focusWindow])

    // Don't render if not open
    if (!isOpen) return null

    // Hidden placeholder when minimized (for dock targeting)
    if (isMinimized) {
      return (
        <div
          data-window-id={appId}
          style={{ position: 'fixed', visibility: 'hidden', pointerEvents: 'none' }}
        />
      )
    }

    return (
      <div
        ref={containerRef}
        data-window-id={appId}
        onMouseDown={handleMouseDown}
        style={{
          position: 'fixed',
          zIndex,
          width:  isMaximized ? '100vw' : size.width,
          height: isMaximized ? 'calc(100vh - 28px)' : size.height,
          top: 0,
          left: 0,
          transform: `translate(${initialX}px, ${initialY}px)`,
          minWidth:  minWidth,
          minHeight: minHeight,
          borderRadius: isMaximized ? 0 : 12,
          overflow: 'hidden',
        }}
        className={cn(
          'window-chrome flex flex-col',
          isMaximized && 'rounded-none'
        )}
      >
        {/* ── Window Header (drag handle) ── */}
        <WindowHeader
          ref={headerRef}
          title={title}
          icon={icon}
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
