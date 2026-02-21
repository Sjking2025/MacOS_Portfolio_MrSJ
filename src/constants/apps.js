import FinderWindow from '@/windows/Finder/FinderWindow'
import TerminalWindow from '@/windows/Terminal/TerminalWindow'
import SafariWindow from '@/windows/Safari/SafariWindow'
import ResumeWindow from '@/windows/Resume/ResumeWindow'
import ContactWindow from '@/windows/Contact/ContactWindow'
import VSCodeWindow from '@/windows/VSCode/VSCodeWindow'
import PhotosWindow from '@/windows/Photos/PhotosWindow'

// ─── App Registry ────────────────────────────────────────────
// Each app must have: id, label, icon (emoji), component, dockIndex,
// defaultSize { width, height }, and optional menuItems.

export const APPS = [
    {
        id: 'finder',
        label: 'Finder',
        icon: '🗂️',
        component: FinderWindow,
        dockIndex: 0,
        defaultSize: { width: 780, height: 520 },
        minSize: { width: 600, height: 400 },
        resizable: true,
        menuItems: [
            { label: 'New Finder Window', shortcut: '⌘N', action: 'openWindow:finder' },
            { label: 'Close Window', shortcut: '⌘W', action: 'closeWindow' },
            { divider: true },
            { label: 'Show All', shortcut: '⌘J', action: null },
        ],
    },
    {
        id: 'terminal',
        label: 'Terminal',
        icon: '⌨️',
        component: TerminalWindow,
        dockIndex: 1,
        defaultSize: { width: 680, height: 440 },
        minSize: { width: 500, height: 320 },
        resizable: true,
        menuItems: [
            { label: 'New Tab', shortcut: '⌘T', action: null },
            { label: 'Close Tab', shortcut: '⌘W', action: 'closeWindow' },
        ],
    },
    {
        id: 'safari',
        label: 'Safari',
        icon: '🧭',
        component: SafariWindow,
        dockIndex: 2,
        defaultSize: { width: 900, height: 560 },
        minSize: { width: 640, height: 400 },
        resizable: true,
        menuItems: [
            { label: 'New Tab', shortcut: '⌘T', action: null },
            { label: 'Back', shortcut: '⌘[', action: null },
            { label: 'Forward', shortcut: '⌘]', action: null },
            { divider: true },
            { label: 'Close', shortcut: '⌘W', action: 'closeWindow' },
        ],
    },
    {
        id: 'resume',
        label: 'Resume',
        icon: '📄',
        component: ResumeWindow,
        dockIndex: 3,
        defaultSize: { width: 680, height: 880 },
        minSize: { width: 680, height: 500 },
        resizable: false,
        menuItems: [
            { label: 'Download PDF', shortcut: '⌘S', action: 'download' },
            { label: 'Close', shortcut: '⌘W', action: 'closeWindow' },
        ],
    },
    {
        id: 'contact',
        label: 'Contact',
        icon: '💬',
        component: ContactWindow,
        dockIndex: 4,
        defaultSize: { width: 500, height: 560 },
        minSize: { width: 420, height: 460 },
        resizable: false,
        menuItems: [],
    },
    {
        id: 'vscode',
        label: 'VS Code',
        icon: '💻',
        component: VSCodeWindow,
        dockIndex: 5,
        defaultSize: { width: 920, height: 620 },
        minSize: { width: 700, height: 460 },
        resizable: true,
        menuItems: [],
    },
    {
        id: 'photos',
        label: 'Photos',
        icon: '🖼️',
        component: PhotosWindow,
        dockIndex: 6,
        defaultSize: { width: 820, height: 580 },
        minSize: { width: 600, height: 420 },
        resizable: true,
        menuItems: [],
    },
]

/** O(1) lookup by appId */
export const APP_MAP = Object.fromEntries(APPS.map(a => [a.id, a]))
