import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
    XIcon,
    SendIcon,
    MessageSquareIcon,
    MessageCircleIcon,
    CheckCheckIcon,
    ClockIcon,
    SmileIcon,
    SmilePlusIcon,
    HandIcon,
    HeartIcon,
    PartyPopperIcon,
    CalendarDaysIcon,
    ArrowDownIcon,
} from 'lucide-react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'

/* ---------- emoji data ---------- */
const EMOJI_TABS = [
    {
        id: 'smileys', Icon: SmileIcon,
        list: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '😉', '😍', '🥰', '😘', '😋', '😎', '🤩', '🥳', '🤔', '😮', '😢', '😭', '😡'],
    },
    {
        id: 'gestures', Icon: HandIcon,
        list: ['👍', '👎', '👏', '🙌', '🙏', '🤝', '👌', '✌️', '🤞', '🤟', '🤘', '👋', '💪', '🫶', '🫡', '☝️', '👀', '🧠', '🤌', '✋', '🖐️', '🤙', '👊', '🫰'],
    },
    {
        id: 'hearts', Icon: HeartIcon,
        list: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '💖', '💗', '💓', '💞', '💕', '💘', '💝', '❣️', '💔', '🔥', '✨', '⭐', '🌟', '💯', '💥', '🎯'],
    },
    {
        id: 'fun', Icon: PartyPopperIcon,
        list: ['🎉', '🎊', '🚀', '🎈', '🎁', '🏆', '🎵', '🎶', '☕', '🍕', '🍔', '🍿', '🌈', '☀️', '🌙', '⚡', '💡', '📌', '✅', '❌', '💻', '📱', '🎮', '🤖'],
    },
]

const QUICK_EMOJIS = ['👍', '❤️', '😂', '🔥', '🎉', '👏']
const MESSAGE_REACTIONS = ['👍', '❤️', '😂', '🔥', '🎉']

// 1–3 emojis and nothing else → shown jumbo, without a bubble
const EMOJI_ONLY = /^(?:\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*\s*){1,3}$/u

const SPRING = { type: 'spring', stiffness: 260, damping: 22 }

/* ---------- small animated pieces ---------- */

// three bouncing dots, shown when somebody is typing
const TypingIndicator = ({ names, reduce }) => (
    <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 10, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: reduce ? 0 : 6, height: 0 }}
        transition={SPRING}
        className='flex items-center gap-2 overflow-hidden'
    >
        <span className='flex items-center gap-1 rounded-2xl rounded-tl-md border border-white/10 bg-white/[0.08] px-3 py-2.5'>
            {[0, 1, 2].map((i) => (
                <motion.span
                    key={i}
                    animate={reduce ? { opacity: 0.7 } : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                    className='block size-1.5 rounded-full bg-[#a78bfa]'
                />
            ))}
        </span>
        <span className='text-[11px] text-white/50'>
            {names.join(', ')} {names.length === 1 ? 'is' : 'are'} typing…
        </span>
    </motion.div>
)

const ChatPanel = ({ isOpen, onClose, messages, onSendMessage, currentUser, typingUsers = [] }) => {

    const [text, setText] = useState('')
    const [pickerOpen, setPickerOpen] = useState(false)
    const [activeTab, setActiveTab] = useState('smileys')
    const [reactions, setReactions] = useState({})
    const [bursts, setBursts] = useState([])
    const [sendCount, setSendCount] = useState(0)
    const [showJump, setShowJump] = useState(false)
    const [unread, setUnread] = useState(0)
    const [focused, setFocused] = useState(false)

    const messagesEndRef = useRef(null)
    const scrollRef = useRef(null)
    const atBottomRef = useRef(true)
    const prevLenRef = useRef(messages.length)
    const tabDirRef = useRef(1)
    const inputRef = useRef(null)
    const pickerRef = useRef(null)
    const pickerBtnRef = useRef(null)
    const burstId = useRef(0)
    const reduce = useReducedMotion()

    /* ---------- smart auto-scroll ---------- */
    const scrollToBottom = useCallback((smooth = true) => {
        messagesEndRef.current?.scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'auto' })
        setUnread(0)
        setShowJump(false)
    }, [reduce])

    const handleScroll = () => {
        const el = scrollRef.current
        if (!el) return
        const away = el.scrollHeight - el.scrollTop - el.clientHeight
        atBottomRef.current = away < 80
        setShowJump(away > 160)
        if (away < 80) setUnread(0)
    }

    useEffect(() => {
        if (!isOpen) return
        const added = messages.length - prevLenRef.current
        prevLenRef.current = messages.length
        const last = messages[messages.length - 1]
        const mine = last && last.senderId === currentUser?.id

        if (added <= 0 || atBottomRef.current || mine) {
            scrollToBottom(added > 0)
        } else {
            setUnread((n) => n + added)
        }
    }, [messages, isOpen, currentUser?.id, scrollToBottom])

    // close the picker on outside click / Escape
    useEffect(() => {
        if (!pickerOpen) return
        const onDown = (e) => {
            if (pickerRef.current?.contains(e.target) || pickerBtnRef.current?.contains(e.target)) return
            setPickerOpen(false)
        }
        const onKey = (e) => e.key === 'Escape' && setPickerOpen(false)
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onDown)
            document.removeEventListener('keydown', onKey)
        }
    }, [pickerOpen])

    useEffect(() => {
        if (!isOpen) setPickerOpen(false)
    }, [isOpen])

    /* ---------- floating emoji burst ---------- */
    const launchBurst = useCallback((emoji, count = 6) => {
        if (reduce) return
        const fresh = Array.from({ length: count }, () => ({
            id: ++burstId.current,
            emoji,
            left: 20 + Math.random() * 60,
            rise: 220 + Math.random() * 180,
            drift: (Math.random() - 0.5) * 120,
            spin: (Math.random() - 0.5) * 80,
            delay: Math.random() * 0.25,
        }))
        setBursts((prev) => [...prev, ...fresh])
    }, [reduce])

    const removeBurst = (id) => setBursts((prev) => prev.filter((b) => b.id !== id))

    /* ---------- composer ---------- */
    const handleSubmit = (e) => {
        e.preventDefault()
        if (text.trim()) {
            onSendMessage(text)
            setText('')
            setPickerOpen(false)
            setSendCount((c) => c + 1)
        }
    }

    const insertEmoji = (emoji) => {
        const el = inputRef.current
        const start = el?.selectionStart ?? text.length
        const end = el?.selectionEnd ?? text.length
        setText(text.slice(0, start) + emoji + text.slice(end))
        requestAnimationFrame(() => {
            el?.focus()
            const pos = start + emoji.length
            el?.setSelectionRange(pos, pos)
        })
    }

    const sendQuick = (emoji) => {
        onSendMessage(emoji)
        launchBurst(emoji)
    }

    const changeTab = (id) => {
        const from = EMOJI_TABS.findIndex((t) => t.id === activeTab)
        const to = EMOJI_TABS.findIndex((t) => t.id === id)
        tabDirRef.current = to >= from ? 1 : -1
        setActiveTab(id)
    }

    /* ---------- reactions on messages ---------- */
    const toggleReaction = (key, emoji) => {
        const alreadyMine = reactions[key]?.[emoji]?.mine
        if (!alreadyMine) launchBurst(emoji, 4)

        setReactions((prev) => {
            const msgR = { ...(prev[key] || {}) }
            const cur = msgR[emoji]
            if (cur?.mine) {
                if (cur.count > 1) msgR[emoji] = { count: cur.count - 1, mine: false }
                else delete msgR[emoji]
            } else {
                msgR[emoji] = { count: (cur?.count || 0) + 1, mine: true }
            }
            return { ...prev, [key]: msgR }
        })
    }

    const currentTab = EMOJI_TABS.find((t) => t.id === activeTab)
    const hasText = !!text.trim()

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.aside
                    key='chat-panel'
                    initial={{ opacity: 0, x: reduce ? 0 : 80, rotateY: reduce ? 0 : 14 }}
                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                    exit={{ opacity: 0, x: reduce ? 0 : 80, rotateY: reduce ? 0 : 14 }}
                    transition={{ type: 'spring', stiffness: 130, damping: 20 }}
                    style={{
                        transformPerspective: 1400,
                        backgroundImage: 'linear-gradient(135deg, rgba(15,12,41,0.92) 0%, rgba(48,43,99,0.78) 50%, rgba(36,36,62,0.92) 100%)',
                    }}
                    className='relative w-full sm:w-80 h-full overflow-hidden border-l border-white/15 backdrop-blur-xl flex flex-col z-30 shadow-2xl shadow-[#8b5cf6]/25'
                >

                    {/* top glow line that sweeps in once on open + slow ambient glows */}
                    <motion.div
                        initial={{ scaleX: reduce ? 1 : 0, opacity: 0 }}
                        animate={{ scaleX: 1, opacity: 1 }}
                        transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
                        className='pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent'
                    />
                    <motion.div
                        animate={reduce ? undefined : { x: [0, -16, 0], y: [0, 14, 0] }}
                        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                        className='pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#8b5cf6]/25 blur-3xl'
                    />
                    <motion.div
                        animate={reduce ? undefined : { x: [0, 18, 0], y: [0, -12, 0] }}
                        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
                        className='pointer-events-none absolute -left-10 bottom-32 h-40 w-40 rounded-full bg-[#6366f1]/20 blur-3xl'
                    />

                    {/* floating emoji bursts */}
                    <div className='pointer-events-none absolute inset-0 z-50 overflow-hidden'>
                        {bursts.map((b) => (
                            <motion.span
                                key={b.id}
                                initial={{ y: 0, x: 0, opacity: 0, scale: 0.4, rotate: 0 }}
                                animate={{ y: -b.rise, x: b.drift, opacity: [0, 1, 1, 0], scale: [0.4, 1.5, 1.2, 1], rotate: b.spin }}
                                transition={{ duration: 1.8, delay: b.delay, ease: 'easeOut' }}
                                onAnimationComplete={() => removeBurst(b.id)}
                                className='absolute bottom-28 text-3xl drop-shadow-[0_6px_16px_rgba(139,92,246,0.6)]'
                                style={{ left: `${b.left}%` }}
                            >
                                {b.emoji}
                            </motion.span>
                        ))}
                    </div>

                    {/* Header */}
                    <motion.div
                        initial={{ opacity: 0, y: reduce ? 0 : -12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING, delay: 0.1 }}
                        className='relative p-4 border-b border-white/10 flex items-center justify-between'
                    >
                        <h3 className='font-semibold text-white tracking-tight flex items-center gap-3'>
                            <motion.span
                                animate={reduce ? undefined : { y: [0, -3, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                className='flex h-9 w-9 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-white shadow-lg shadow-[#8b5cf6]/40'
                            >
                                <MessageSquareIcon size={17} />
                            </motion.span>
                            <span className='flex flex-col leading-tight'>
                                In-Meeting Chat
                                <span className='flex items-center gap-1.5 text-[11px] font-medium text-[#a78bfa]'>
                                    <span className='relative flex size-1.5'>
                                        {!reduce && <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/60' />}
                                        <span className='relative inline-flex size-1.5 rounded-full bg-emerald-500' />
                                    </span>
                                    {/* counter rolls whenever the number changes */}
                                    <span className='relative inline-flex h-4 overflow-hidden'>
                                        <AnimatePresence mode='popLayout' initial={false}>
                                            <motion.span
                                                key={messages.length}
                                                initial={{ y: reduce ? 0 : 14, opacity: 0 }}
                                                animate={{ y: 0, opacity: 1 }}
                                                exit={{ y: reduce ? 0 : -14, opacity: 0 }}
                                                transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                                                className='inline-block tabular-nums'
                                            >
                                                {messages.length}
                                            </motion.span>
                                        </AnimatePresence>
                                    </span>
                                    {messages.length === 1 ? 'message' : 'messages'}
                                </span>
                            </span>
                        </h3>
                        <motion.button
                            onClick={onClose}
                            aria-label='Close chat'
                            whileHover={reduce ? undefined : { rotate: 90, scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                            className='p-1.5 rounded-full border border-white/15 bg-white/10 hover:bg-[#8b5cf6]/30 text-white/80 hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer'>
                            <XIcon className='w-5 h-5' />
                        </motion.button>
                    </motion.div>

                    {/* Messages Container */}
                    <div
                        ref={scrollRef}
                        onScroll={handleScroll}
                        className='relative flex-1 p-4 overflow-y-auto space-y-4 scroll-smooth [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]'
                    >
                        {messages.length === 0 ? (
                            <div className='h-full flex flex-col items-center justify-center text-center text-white/60 text-sm'>
                                <motion.span
                                    animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, 6, 0] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                    className='mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#302b63]/80 text-[#a78bfa] shadow-xl shadow-[#8b5cf6]/30'
                                >
                                    <MessageCircleIcon size={26} />
                                </motion.span>
                                <motion.p
                                    initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ ...SPRING, delay: 0.2 }}
                                    className='font-medium text-white/80'
                                >
                                    No Messages Yet...
                                </motion.p>
                                <motion.p
                                    initial={{ opacity: 0, y: reduce ? 0 : 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ ...SPRING, delay: 0.3 }}
                                    className='text-xs mt-1 text-white/50'
                                >
                                    Send A Message To Start Chatting With Participants!
                                </motion.p>
                            </div>
                        ) : (
                            <>
                                {/* day divider */}
                                <motion.div
                                    initial={{ opacity: 0, scaleX: reduce ? 1 : 0.6 }}
                                    animate={{ opacity: 1, scaleX: 1 }}
                                    transition={{ ...SPRING, delay: 0.2 }}
                                    className='flex items-center gap-3 text-[11px] font-semibold uppercase tracking-wider text-white/40'
                                >
                                    <span className='h-px flex-1 bg-gradient-to-r from-transparent to-white/15' />
                                    <span className='flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1'>
                                        <CalendarDaysIcon size={11} /> Today
                                    </span>
                                    <span className='h-px flex-1 bg-gradient-to-l from-transparent via-white/15 to-white/15' />
                                </motion.div>

                                <AnimatePresence initial={false}>
                                    {messages.map((msg, index) => {
                                        const key = msg.id || index
                                        const isMe = msg.senderId === currentUser?.id
                                        const jumbo = EMOJI_ONLY.test(msg.text?.trim() || '')
                                        const msgReactions = Object.entries(reactions[key] || {})

                                        return (
                                            <motion.div
                                                layout={!reduce}
                                                key={key}
                                                // bubbles slide in from the side they belong to
                                                initial={{ opacity: 0, x: reduce ? 0 : isMe ? 28 : -28, y: reduce ? 0 : 10, scale: reduce ? 1 : 0.94 }}
                                                animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                                                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                                style={{ transformOrigin: isMe ? 'bottom right' : 'bottom left' }}
                                                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                                            >
                                                <div className='flex items-center gap-1.5 mb-1'>
                                                    <span className='text-xs font-semibold text-white/80'>{isMe ? 'You' : msg.senderName}</span>
                                                    <ClockIcon size={10} className='text-white/40' />
                                                    <span className='text-[10px] text-white/50'>{msg.time}</span>
                                                    {isMe && (
                                                        <motion.span
                                                            initial={{ scale: 0, rotate: reduce ? 0 : -45 }}
                                                            animate={{ scale: 1, rotate: 0 }}
                                                            transition={{ type: 'spring', stiffness: 450, damping: 16, delay: 0.25 }}
                                                            className='inline-flex'
                                                        >
                                                            <CheckCheckIcon size={12} className='text-[#a78bfa]' />
                                                        </motion.span>
                                                    )}
                                                </div>

                                                <div className='group/msg relative max-w-[85%]'>

                                                    {/* hover reaction bar – emojis pop in one after another */}
                                                    <div className={`pointer-events-none absolute -top-4 z-10 flex items-center gap-0.5 rounded-full border border-white/15 bg-[#0f0c29]/90 px-1.5 py-1 opacity-0 shadow-lg shadow-[#8b5cf6]/30 backdrop-blur-xl transition-all duration-200 group-hover/msg:pointer-events-auto group-hover/msg:-translate-y-1 group-hover/msg:opacity-100 group-focus-within/msg:pointer-events-auto group-focus-within/msg:opacity-100 ${isMe ? 'right-2' : 'left-2'}`}>
                                                        {MESSAGE_REACTIONS.map((emoji, i) => (
                                                            <span
                                                                key={emoji}
                                                                style={{ transitionDelay: `${i * 35}ms` }}
                                                                className='inline-flex scale-50 opacity-0 transition-all duration-200 group-hover/msg:scale-100 group-hover/msg:opacity-100 group-focus-within/msg:scale-100 group-focus-within/msg:opacity-100'
                                                            >
                                                                <motion.button
                                                                    type='button'
                                                                    onClick={() => toggleReaction(key, emoji)}
                                                                    aria-label={`React with ${emoji}`}
                                                                    whileHover={reduce ? undefined : { scale: 1.4, y: -3 }}
                                                                    whileTap={{ scale: 0.85 }}
                                                                    transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                                                                    className='cursor-pointer rounded-full px-1 text-sm leading-none outline-none focus-visible:ring-2 focus-visible:ring-white/60'
                                                                >
                                                                    {emoji}
                                                                </motion.button>
                                                            </span>
                                                        ))}
                                                        <SmilePlusIcon size={14} className='ml-1 text-[#a78bfa]' />
                                                    </div>

                                                    {jumbo ? (
                                                        <motion.div
                                                            initial={{ scale: reduce ? 1 : 0, rotate: reduce ? 0 : -20 }}
                                                            animate={{ scale: 1, rotate: 0 }}
                                                            whileHover={reduce ? undefined : { scale: 1.25, rotate: [0, -8, 8, 0] }}
                                                            transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                                                            className='cursor-default px-1 text-5xl leading-tight drop-shadow-[0_8px_20px_rgba(139,92,246,0.5)]'
                                                        >
                                                            {msg.text}
                                                        </motion.div>
                                                    ) : (
                                                        <motion.div
                                                            whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
                                                            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                                                            className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed font-medium break-words ${isMe
                                                                ? 'bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white rounded-tr-md shadow-lg shadow-[#8b5cf6]/30 hover:shadow-xl hover:shadow-[#8b5cf6]/50' :
                                                                'bg-white/[0.08] backdrop-blur text-white/90 rounded-tl-md border border-white/10 hover:bg-white/[0.12] hover:border-white/20'
                                                                } transition-[box-shadow,background-color,border-color] duration-200`}>
                                                            {msg.text}
                                                        </motion.div>
                                                    )}
                                                </div>

                                                {/* reaction chips */}
                                                {msgReactions.length > 0 && (
                                                    <div className={`mt-1.5 flex flex-wrap gap-1.5 ${isMe ? 'justify-end' : 'justify-start'}`}>
                                                        <AnimatePresence initial={false}>
                                                            {msgReactions.map(([emoji, r]) => (
                                                                <motion.button
                                                                    layout={!reduce}
                                                                    key={emoji}
                                                                    type='button'
                                                                    onClick={() => toggleReaction(key, emoji)}
                                                                    initial={{ scale: 0 }}
                                                                    animate={{ scale: 1 }}
                                                                    exit={{ scale: 0 }}
                                                                    whileHover={reduce ? undefined : { y: -2, scale: 1.08 }}
                                                                    whileTap={{ scale: 0.9 }}
                                                                    transition={{ type: 'spring', stiffness: 380, damping: 16 }}
                                                                    className={`flex cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${r.mine
                                                                        ? 'border-[#8b5cf6]/70 bg-[#8b5cf6]/30 text-white shadow-md shadow-[#8b5cf6]/30'
                                                                        : 'border-white/15 bg-white/10 text-white/80'
                                                                        }`}
                                                                >
                                                                    <span>{emoji}</span>
                                                                    {/* count ticks up / down */}
                                                                    <span className='relative inline-flex h-4 overflow-hidden tabular-nums'>
                                                                        <AnimatePresence mode='popLayout' initial={false}>
                                                                            <motion.span
                                                                                key={r.count}
                                                                                initial={{ y: reduce ? 0 : 12, opacity: 0 }}
                                                                                animate={{ y: 0, opacity: 1 }}
                                                                                exit={{ y: reduce ? 0 : -12, opacity: 0 }}
                                                                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                                                                className='inline-block'
                                                                            >
                                                                                {r.count}
                                                                            </motion.span>
                                                                        </AnimatePresence>
                                                                    </span>
                                                                </motion.button>
                                                            ))}
                                                        </AnimatePresence>
                                                    </div>
                                                )}

                                            </motion.div>
                                        )
                                    })}
                                </AnimatePresence>

                                {/* typing indicator */}
                                <AnimatePresence>
                                    {typingUsers.length > 0 && <TypingIndicator key='typing' names={typingUsers} reduce={reduce} />}
                                </AnimatePresence>
                            </>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* jump-to-latest button (with unread badge) */}
                    <AnimatePresence>
                        {showJump && (
                            <motion.button
                                key='jump'
                                type='button'
                                onClick={() => scrollToBottom(true)}
                                aria-label={unread ? `Jump to latest, ${unread} new` : 'Jump to latest'}
                                initial={{ opacity: 0, y: reduce ? 0 : 16, scale: 0.8 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: reduce ? 0 : 16, scale: 0.8 }}
                                whileHover={reduce ? undefined : { y: -2, scale: 1.05 }}
                                whileTap={{ scale: 0.92 }}
                                transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                                className='absolute bottom-[8.5rem] left-1/2 z-20 flex -translate-x-1/2 cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-[#0f0c29]/90 px-3 py-1.5 text-xs font-semibold text-white shadow-lg shadow-[#8b5cf6]/40 backdrop-blur-xl outline-none focus-visible:ring-2 focus-visible:ring-white/60'
                            >
                                <motion.span
                                    animate={reduce ? undefined : { y: [0, 2, 0] }}
                                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                                    className='inline-flex'
                                >
                                    <ArrowDownIcon size={13} />
                                </motion.span>
                                {unread > 0 ? `${unread} new ${unread === 1 ? 'message' : 'messages'}` : 'Latest'}
                            </motion.button>
                        )}
                    </AnimatePresence>

                    {/* Composer area */}
                    <motion.div
                        initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING, delay: 0.15 }}
                        className='relative border-t border-white/10 bg-white/[0.04]'
                    >

                        {/* Emoji picker */}
                        <AnimatePresence>
                            {pickerOpen && (
                                <motion.div
                                    ref={pickerRef}
                                    key='emoji-picker'
                                    initial={{ opacity: 0, y: reduce ? 0 : 20, scale: 0.94, rotateX: reduce ? 0 : 18 }}
                                    animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                                    exit={{ opacity: 0, y: reduce ? 0 : 20, scale: 0.94, rotateX: reduce ? 0 : 18 }}
                                    transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                    style={{ transformPerspective: 900, transformOrigin: 'bottom center' }}
                                    className='absolute inset-x-3 bottom-full z-40 mb-2 overflow-hidden rounded-2xl border border-white/15 bg-[#0f0c29]/95 shadow-2xl shadow-[#8b5cf6]/30 backdrop-blur-xl'
                                >
                                    <div className='pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />

                                    {/* category tabs */}
                                    <div className='relative flex items-center justify-around border-b border-white/10 px-2 py-2'>
                                        {EMOJI_TABS.map(({ id, Icon }) => (
                                            <button
                                                key={id}
                                                type='button'
                                                onClick={() => changeTab(id)}
                                                aria-label={`${id} emojis`}
                                                className={`relative flex h-9 w-12 cursor-pointer items-center justify-center rounded-xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/60 ${activeTab === id ? 'text-white' : 'text-white/50 hover:text-white'}`}
                                            >
                                                {activeTab === id && (
                                                    <motion.span
                                                        layoutId='emoji-tab'
                                                        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                                                        className='absolute inset-0 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] shadow-lg shadow-[#8b5cf6]/40'
                                                    />
                                                )}
                                                <motion.span
                                                    className='relative inline-flex'
                                                    animate={activeTab === id && !reduce ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                                                    transition={{ duration: 0.35 }}
                                                >
                                                    <Icon size={17} />
                                                </motion.span>
                                            </button>
                                        ))}
                                    </div>

                                    {/* emoji grid – slides in the direction of the tab change */}
                                    <div className='max-h-44 overflow-x-hidden overflow-y-auto p-3'>
                                        <AnimatePresence mode='wait' initial={false} custom={tabDirRef.current}>
                                            <motion.div
                                                key={currentTab.id}
                                                custom={tabDirRef.current}
                                                initial={{ opacity: 0, x: reduce ? 0 : 24 * tabDirRef.current }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: reduce ? 0 : -24 * tabDirRef.current }}
                                                transition={{ duration: 0.16, ease: 'easeOut' }}
                                                className='grid grid-cols-8 gap-1'
                                            >
                                                {currentTab.list.map((emoji, i) => (
                                                    <motion.button
                                                        key={emoji + i}
                                                        type='button'
                                                        onClick={() => insertEmoji(emoji)}
                                                        initial={{ opacity: 0, scale: reduce ? 1 : 0 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        transition={{ delay: reduce ? 0 : i * 0.012, type: 'spring', stiffness: 400, damping: 18 }}
                                                        whileHover={reduce ? undefined : { scale: 1.35, y: -3 }}
                                                        whileTap={{ scale: 0.85 }}
                                                        className='flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-xl leading-none outline-none hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60'
                                                    >
                                                        {emoji}
                                                    </motion.button>
                                                ))}
                                            </motion.div>
                                        </AnimatePresence>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Quick reactions */}
                        <div className='flex items-center justify-between gap-1 px-3 pt-3'>
                            {QUICK_EMOJIS.map((emoji, i) => (
                                <motion.button
                                    key={emoji}
                                    type='button'
                                    onClick={() => sendQuick(emoji)}
                                    aria-label={`Send ${emoji}`}
                                    initial={{ opacity: 0, y: reduce ? 0 : 10, scale: 0.8 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    whileHover={reduce ? undefined : { y: -5, scale: 1.25 }}
                                    whileTap={{ scale: 0.8 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 15, delay: 0.3 + i * 0.05 }}
                                    className='flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-lg leading-none outline-none hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/20 hover:shadow-lg hover:shadow-[#8b5cf6]/30 focus-visible:ring-2 focus-visible:ring-white/60'
                                >
                                    {emoji}
                                </motion.button>
                            ))}
                        </div>

                        {/* Send Form */}
                        <form onSubmit={handleSubmit} className='relative p-3 flex items-center gap-2' >
                            <motion.button
                                ref={pickerBtnRef}
                                type='button'
                                onClick={() => setPickerOpen((v) => !v)}
                                aria-label='Toggle emoji picker'
                                aria-pressed={pickerOpen}
                                whileHover={reduce ? undefined : { y: -3, rotate: -8, scale: 1.08 }}
                                whileTap={{ scale: 0.9 }}
                                animate={{ rotate: pickerOpen && !reduce ? 360 : 0 }}
                                transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                                className={`shrink-0 p-2.5 rounded-full border cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${pickerOpen
                                    ? 'border-white/20 bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white shadow-lg shadow-[#8b5cf6]/40'
                                    : 'border-white/15 bg-white/10 text-[#a78bfa] hover:bg-[#8b5cf6]/30 hover:text-white'
                                    }`}
                            >
                                <SmileIcon className='w-4 h-4' />
                            </motion.button>

                            {/* input with an animated glow while focused */}
                            <div className='relative flex-1 min-w-0'>
                                <motion.span
                                    aria-hidden
                                    animate={{ opacity: focused ? 1 : 0, scale: focused ? 1 : 0.97 }}
                                    transition={{ duration: 0.25 }}
                                    className='pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-[#8b5cf6]/40 to-[#6366f1]/40 blur-md'
                                />
                                <input type="text"
                                    ref={inputRef}
                                    placeholder='Type A Message...'
                                    value={text}
                                    onChange={(e) => setText(e.target.value)}
                                    onFocus={() => setFocused(true)}
                                    onBlur={() => setFocused(false)}
                                    className='relative w-full bg-[#15122f]/80 border border-white/15 hover:border-white/30 focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/40 rounded-full px-4 py-2.5 text-sm text-white placeholder-white/40 outline-none transition-all' />
                            </div>

                            <motion.button type='submit'
                                disabled={!hasText}
                                aria-label='Send message'
                                animate={{ scale: hasText ? 1 : 0.92, opacity: hasText ? 1 : 0.4 }}
                                whileHover={reduce || !hasText ? undefined : { y: -3, scale: 1.05, boxShadow: '0 14px 34px -8px rgba(139,92,246,0.7)' }}
                                whileTap={!hasText ? undefined : { scale: 0.88 }}
                                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                                className='group/send relative shrink-0 overflow-hidden p-2.5 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white disabled:cursor-not-allowed cursor-pointer shadow-lg shadow-[#8b5cf6]/30 outline-none focus-visible:ring-2 focus-visible:ring-white/60' >
                                {/* the plane flies off and a new one slides in after each send */}
                                <AnimatePresence mode='popLayout' initial={false}>
                                    <motion.span
                                        key={sendCount}
                                        initial={{ x: reduce ? 0 : -14, y: reduce ? 0 : 14, opacity: 0 }}
                                        animate={{ x: 0, y: 0, opacity: 1 }}
                                        exit={{ x: reduce ? 0 : 18, y: reduce ? 0 : -18, opacity: 0 }}
                                        transition={{ duration: 0.3, ease: 'easeOut' }}
                                        className='block'
                                    >
                                        <SendIcon className='w-4 h-4 transition-transform duration-300 group-hover/send:translate-x-0.5 group-hover/send:-translate-y-0.5' />
                                    </motion.span>
                                </AnimatePresence>
                            </motion.button>

                        </form>
                    </motion.div>

                </motion.aside>
            )}
        </AnimatePresence>
    )
}

export default ChatPanel