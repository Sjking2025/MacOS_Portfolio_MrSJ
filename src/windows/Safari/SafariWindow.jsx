import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, RefreshCw, Bookmark, Plus, X } from 'lucide-react'
import windowWrapper from '@/hoc/windowWrapper'
import { POSTS } from '@/constants/blog'
import { SOCIALS } from '@/constants/socials'
import { cn } from '@/utils/cn'

const FAVORITES = [
  { label: 'GitHub',   icon: '🐙', url: 'https://github.com/alexchen' },
  { label: 'LinkedIn', icon: '💼', url: 'https://linkedin.com/in/alex-chen-dev' },
  { label: 'Dev.to',   icon: '📝', url: 'https://dev.to/alexchen' },
  { label: 'Twitter',  icon: '🐦', url: 'https://twitter.com/alexcodes' },
  { label: 'Portfolio',icon: '🌐', url: 'portfolio.dev' },
  { label: 'Medium',   icon: '✍️', url: 'https://medium.com/@alexchen' },
]

function SafariWindow() {
  const [tabs, setTabs] = useState([
    { id: 1, title: 'Start Page', url: 'portfolio.dev', page: 'start' },
    { id: 2, title: 'Blog',       url: 'portfolio.dev/blog', page: 'blog' },
  ])
  const [activeTab, setActiveTab] = useState(1)
  const [urlInput, setUrlInput]   = useState('portfolio.dev')
  const [post, setPost]           = useState(null)

  const currentTab = tabs.find(t => t.id === activeTab) ?? tabs[0]

  const addTab = () => {
    const newId = Date.now()
    setTabs(t => [...t.slice(0, 5), { id: newId, title: 'New Tab', url: 'portfolio.dev', page: 'start' }])
    setActiveTab(newId)
  }

  const closeTab = (id, e) => {
    e.stopPropagation()
    if (tabs.length === 1) return
    const remaining = tabs.filter(t => t.id !== id)
    setTabs(remaining)
    if (activeTab === id) setActiveTab(remaining[0].id)
  }

  return (
    <div className="flex flex-col h-full bg-[#1c1c1e] text-sm">
      {/* Tab bar */}
      <div className="flex items-center gap-1 px-2 pt-1.5 bg-[#2c2c2e] border-b border-white/8">
        {tabs.map(tab => (
          <div
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-t-lg cursor-default transition-colors min-w-[100px] max-w-[180px]',
              activeTab === tab.id ? 'bg-[#1c1c1e] text-white' : 'bg-transparent text-white/50 hover:bg-white/5'
            )}
          >
            <span className="text-[10px] truncate flex-1">{tab.title}</span>
            <button onClick={e => closeTab(tab.id, e)} className="opacity-0 hover:opacity-100 group-hover:opacity-100 text-white/40 hover:text-white leading-none" aria-label="Close tab">
              <X size={10} />
            </button>
          </div>
        ))}
        <button onClick={addTab} className="p-1.5 text-white/40 hover:text-white transition-colors" aria-label="New tab">
          <Plus size={14} />
        </button>
      </div>

      {/* URL bar */}
      <div className="flex items-center gap-2 px-3 py-2 bg-[#2c2c2e] border-b border-white/8">
        <button className="text-white/40 hover:text-white" aria-label="Back"><ChevronLeft size={16} /></button>
        <button className="text-white/40 hover:text-white" aria-label="Forward"><ChevronRight size={16} /></button>
        <button className="text-white/40 hover:text-white" aria-label="Refresh"><RefreshCw size={14} /></button>
        <div className="flex-1 bg-white/8 rounded-lg px-3 py-1 flex items-center gap-2">
          <span className="text-white/30 text-[11px]">🔒</span>
          <input
            value={urlInput}
            onChange={e => setUrlInput(e.target.value)}
            className="bg-transparent flex-1 text-[12px] text-white/80 outline-none"
            onFocus={e => e.target.select()}
          />
        </div>
        <button className="text-white/40 hover:text-white" aria-label="Bookmark"><Bookmark size={14} /></button>
      </div>

      {/* Page content */}
      <div className="flex-1 window-scroll overflow-y-auto">
        <AnimatePresence mode="wait">
          {currentTab?.page === 'start' && (
            <motion.div
              key="start"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-8"
            >
              <h2 className="text-[20px] font-semibold text-white/80 mb-6 text-center"
                style={{ fontFamily: 'var(--font-display)' }}>
                Favorites
              </h2>
              <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto">
                {FAVORITES.map(fav => (
                  <a
                    key={fav.label}
                    href={fav.url.startsWith('http') ? fav.url : '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex flex-col items-center gap-2 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    <span className="text-3xl">{fav.icon}</span>
                    <span className="text-[11px] text-white/60">{fav.label}</span>
                  </a>
                ))}
              </div>
            </motion.div>
          )}

          {currentTab?.page === 'blog' && !post && (
            <motion.div
              key="blog"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              <h2 className="text-[18px] font-semibold text-white mb-4" style={{ fontFamily: 'var(--font-display)' }}>
                Blog — Technical Articles
              </h2>
              <div className="space-y-3">
                {POSTS.map(p => (
                  <BlogCard key={p.id} post={p} onReadMore={() => setPost(p)} />
                ))}
              </div>
            </motion.div>
          )}

          {currentTab?.page === 'blog' && post && (
            <motion.div
              key="post"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-6"
            >
              <button
                onClick={() => setPost(null)}
                className="flex items-center gap-1 text-macos-blue text-[13px] mb-4 hover:text-blue-300 transition-colors"
              >
                <ChevronLeft size={14} /> Back to Blog
              </button>
              <div className="max-w-2xl">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {post.tags.map(t => (
                    <span key={t} className="text-[10px] bg-macos-blue/20 text-macos-blue px-2 py-0.5 rounded-full">{t}</span>
                  ))}
                </div>
                <h1 className="text-[20px] font-bold text-white mb-2" style={{ fontFamily: 'var(--font-display)' }}>{post.title}</h1>
                <p className="text-[12px] text-white/40 mb-4">{post.date} · {post.readTime} min read</p>
                <p className="text-[14px] text-white/70 leading-relaxed mb-4">{post.excerpt}</p>
                {post.url && (
                  <a href={post.url} target="_blank" rel="noreferrer"
                    className="inline-block px-4 py-2 bg-macos-blue rounded-lg text-white text-[13px] font-medium hover:bg-blue-500 transition-colors">
                    Read Full Article ↗
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

function BlogCard({ post, onReadMore }) {
  const GRAD_COLORS = ['from-blue-900 to-indigo-900', 'from-purple-900 to-pink-900', 'from-green-900 to-teal-900', 'from-orange-900 to-red-900', 'from-cyan-900 to-blue-900']
  const grad = GRAD_COLORS[post.id.charCodeAt(post.id.length - 1) % GRAD_COLORS.length]

  return (
    <div className="flex gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
      <div className={cn('w-20 h-16 rounded-lg bg-gradient-to-br flex-shrink-0', grad)} />
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap gap-1 mb-1">
          {post.tags.slice(0, 2).map(t => (
            <span key={t} className="text-[10px] bg-white/10 text-white/60 px-1.5 py-0.5 rounded-full">{t}</span>
          ))}
        </div>
        <h3 className="text-[13px] font-semibold text-white line-clamp-2 mb-1">{post.title}</h3>
        <p className="text-[11px] text-white/40 mb-2">{post.date} · {post.readTime} min read</p>
        <button
          onClick={onReadMore}
          className="text-[11px] text-macos-blue hover:text-blue-300 transition-colors"
        >
          Read more →
        </button>
      </div>
    </div>
  )
}

export default windowWrapper(SafariWindow, {
  appId: 'safari',
  title: 'Safari',
  icon: '🧭',
  defaultWidth: 900,
  defaultHeight: 560,
  minWidth: 640,
  minHeight: 400,
  resizable: true,
  scrollable: false,
})
