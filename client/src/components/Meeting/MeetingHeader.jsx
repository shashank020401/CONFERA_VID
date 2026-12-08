import React, { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { VideoIcon, KeyboardIcon, ShieldCheckIcon, HomeIcon, Link2Icon, ChevronRightIcon, CheckIcon } from 'lucide-react'
import {
    motion,
    AnimatePresence,
    useReducedMotion,
    useMotionValue,
    useMotionTemplate,
    useSpring,
} from 'framer-motion'

/* tiny floating particles (fixed positions so the layout is stable) */
const PARTICLES = [
    { left: '6%', top: '72%', size: 3, dur: 7, delay: 0 },
    { left: '17%', top: '30%', size: 2, dur: 9, delay: 1.2 },
    { left: '31%', top: '78%', size: 3, dur: 8, delay: 2.4 },
    { left: '46%', top: '24%', size: 2, dur: 10, delay: 0.6 },
    { left: '59%', top: '74%', size: 3, dur: 7.5, delay: 3 },
    { left: '73%', top: '28%', size: 2, dur: 9.5, delay: 1.8 },
    { left: '86%', top: '70%', size: 3, dur: 8.5, delay: 0.9 },
    { left: '94%', top: '34%', size: 2, dur: 11, delay: 2.1 },
]

/* animated hamburger -> X */
const HamburgerLines = ({ open }) => (
    <span className='relative block h-4 w-5'>
        <motion.span
            className='absolute left-0 top-0 h-0.5 w-5 rounded-full bg-white'
            animate={open ? { y: 7, rotate: 45 } : { y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 26 }}
        />
        <motion.span
            className='absolute left-0 top-[7px] h-0.5 w-5 origin-left rounded-full bg-white'
            animate={open ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.2 }}
        />
        <motion.span
            className='absolute left-0 top-[14px] h-0.5 w-5 rounded-full bg-white'
            animate={open ? { y: -7, rotate: -45 } : { y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 26 }}
        />
    </span>
)

const menuVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.08 } },
}

const menuItemVariants = {
    hidden: { opacity: 0, x: -16 },
    show: { opacity: 1, x: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
}

/* =========================================================
   MEETING HEADER
   props: title, meetingId, ready (plays the entrance when true)
========================================================= */
const MeetingHeader = ({ title, meetingId, ready = true, homePath = '/dashboard', onHome }) => {

    const reduce = useReducedMotion()
    const navigate = useNavigate()

    /* ---------- hamburger menu ---------- */
    const [menuOpen, setMenuOpen] = useState(false)
    const [hoverKey, setHoverKey] = useState(null)
    const [idCopied, setIdCopied] = useState(false)
    const menuRef = useRef(null)
    const itemRefs = useRef([])

    useEffect(() => {
        if (!menuOpen) {
            setHoverKey(null)
            return
        }
        const onDown = (e) => {
            if (!menuRef.current?.contains(e.target)) setMenuOpen(false)
        }
        const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
        document.addEventListener('mousedown', onDown)
        document.addEventListener('keydown', onKey)
        return () => {
            document.removeEventListener('mousedown', onDown)
            document.removeEventListener('keydown', onKey)
        }
    }, [menuOpen])

    // arrow keys move between menu items
    const onMenuKeyDown = (e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        const items = itemRefs.current.filter(Boolean)
        const i = items.indexOf(document.activeElement)
        const next = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length
        items[next]?.focus()
    }

    const goHome = () => {
        setMenuOpen(false)
        if (onHome) onHome()
        else navigate(homePath)
    }

    const copyLink = () => {
        setMenuOpen(false)
        navigator.clipboard.writeText(window.location.href)
        toast.success('Meeting Link Copied!!')
    }

    const copyMeetingId = () => {
        navigator.clipboard.writeText(String(meetingId))
        setIdCopied(true)
        toast.success('Meeting ID Copied!')
        setTimeout(() => setIdCopied(false), 1800)
    }

    const menuItems = [
        { key: 'home', label: 'Home', hint: 'Back to dashboard', Icon: HomeIcon, grad: 'from-[#8b5cf6] to-[#6366f1]', glow: '139,92,246', onClick: goHome },
        { key: 'link', label: 'Copy Link', hint: 'Share this meeting', Icon: Link2Icon, grad: 'from-[#06b6d4] to-[#3b82f6]', glow: '6,182,212', onClick: copyLink },
    ]

    /* cursor spotlight that follows the mouse along the bar */
    const mx = useMotionValue(-400)
    const spotlight = useMotionTemplate`radial-gradient(280px circle at ${mx}px 50%, rgba(167,139,250,0.2), transparent 70%)`

    const onMove = (e) => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(e.clientX - r.left)
    }

    /* magnetic hamburger: drifts slightly toward the cursor */
    const magX = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
    const magY = useSpring(useMotionValue(0), { stiffness: 220, damping: 16 })
    const onMagMove = (e) => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        magX.set((e.clientX - (r.left + r.width / 2)) * 0.25)
        magY.set((e.clientY - (r.top + r.height / 2)) * 0.25)
    }
    const onMagLeave = () => {
        magX.set(0)
        magY.set(0)
    }

    /* entrance: the bar slides in, then its parts follow one by one */
    const headerVariants = {
        hidden: { opacity: 0, y: reduce ? 0 : -24 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], staggerChildren: reduce ? 0 : 0.08, delayChildren: 0.2 },
        },
    }
    const partVariants = {
        hidden: { opacity: 0, y: reduce ? 0 : -10, filter: reduce ? 'blur(0px)' : 'blur(4px)' },
        show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { type: 'spring', stiffness: 220, damping: 22 } },
    }

    return (
        <motion.header
            variants={headerVariants}
            initial='hidden'
            animate={ready ? 'show' : 'hidden'}
            onMouseMove={onMove}
            onMouseLeave={() => mx.set(-400)}
            className='group/header relative w-full border-b border-white/10 bg-white/[0.04] px-6 py-3.5 backdrop-blur-xl flex items-center justify-between gap-4 z-30 shadow-lg shadow-[#8b5cf6]/10'
        >

            {/* ================= background design ================= */}
            <div className='pointer-events-none absolute inset-0 overflow-hidden'>

                {/* soft colour wash */}
                <div
                    className='absolute inset-0'
                    style={{ backgroundImage: 'linear-gradient(90deg, rgba(139,92,246,0.16) 0%, rgba(99,102,241,0.06) 38%, rgba(6,182,212,0.07) 70%, rgba(236,72,153,0.09) 100%)' }}
                />

                {/* drifting aurora blobs */}
                <motion.div
                    animate={reduce ? undefined : { x: [0, 80, 0], opacity: [0.5, 0.8, 0.5] }}
                    transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                    className='absolute -left-16 -top-16 h-40 w-72 rounded-full bg-[#8b5cf6]/30 blur-3xl'
                />
                <motion.div
                    animate={reduce ? undefined : { x: [0, -90, 0], opacity: [0.35, 0.65, 0.35] }}
                    transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
                    className='absolute -right-20 -bottom-20 h-40 w-80 rounded-full bg-[#06b6d4]/25 blur-3xl'
                />

                {/* dotted texture, slowly sliding, faded at the edges */}
                <motion.div
                    className='absolute inset-0 opacity-[0.16]'
                    style={{
                        backgroundImage: 'radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)',
                        backgroundSize: '18px 18px',
                        maskImage: 'linear-gradient(90deg, transparent 0%, black 22%, black 78%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, black 22%, black 78%, transparent 100%)',
                    }}
                    animate={reduce ? undefined : { backgroundPosition: ['0px 0px', '36px 0px'] }}
                    transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                />

                {/* floating particles */}
                {!reduce && PARTICLES.map((p, i) => (
                    <motion.span
                        key={i}
                        className='absolute rounded-full bg-white'
                        style={{ left: p.left, top: p.top, width: p.size, height: p.size, boxShadow: '0 0 8px rgba(196,181,253,0.9)' }}
                        animate={{ y: [0, -16, 0], opacity: [0, 0.8, 0] }}
                        transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
                    />
                ))}

                {/* diagonal light sweep */}
                {!reduce && (
                    <motion.div
                        className='absolute inset-y-0 left-0 w-1/5 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.07] to-transparent'
                        animate={{ x: ['-120%', '600%'] }}
                        transition={{ duration: 7, repeat: Infinity, repeatDelay: 3, ease: 'linear' }}
                    />
                )}

                {/* cursor spotlight */}
                {!reduce && (
                    <motion.div
                        className='absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/header:opacity-100'
                        style={{ backgroundImage: spotlight }}
                    />
                )}

                {/* top hairline draws in from the centre on entrance */}
                <motion.div
                    initial={{ scaleX: reduce ? 1 : 0 }}
                    animate={{ scaleX: ready ? 1 : 0 }}
                    transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                    className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a78bfa] to-transparent'
                />

                {/* flowing gradient line along the bottom edge */}
                <motion.div
                    className='absolute inset-x-0 bottom-0 h-[2px]'
                    style={{
                        backgroundImage: 'linear-gradient(90deg, transparent, #8b5cf6, #22d3ee, #ec4899, #8b5cf6, transparent)',
                        backgroundSize: '200% 100%',
                    }}
                    animate={reduce ? undefined : { backgroundPosition: ['0% 0%', '200% 0%'] }}
                    transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                />
            </div>

            {/* ================= left: icon, title, id, live ================= */}
            <div className='relative flex min-w-0 items-center gap-4'>

                {/* hamburger menu */}
                <motion.div variants={partVariants} ref={menuRef} className='relative shrink-0'>
                    <motion.button
                        type='button'
                        onClick={() => setMenuOpen((v) => !v)}
                        onMouseMove={onMagMove}
                        onMouseLeave={onMagLeave}
                        aria-label='Open menu'
                        aria-expanded={menuOpen}
                        style={reduce ? undefined : { x: magX, y: magY }}
                        whileHover={reduce ? undefined : { scale: 1.08 }}
                        whileTap={{ scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                        className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-2xl border outline-none backdrop-blur transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white/60 ${menuOpen
                            ? 'border-[#8b5cf6]/70 bg-[#8b5cf6]/30 shadow-lg shadow-[#8b5cf6]/40'
                            : 'border-white/15 bg-white/10 hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/25'
                            }`}
                    >
                        <HamburgerLines open={menuOpen} />
                    </motion.button>

                    <AnimatePresence>
                        {menuOpen && (
                            <motion.div
                                key='menu'
                                initial={{ opacity: 0, y: reduce ? 0 : -12, scale: 0.94, rotateX: reduce ? 0 : -14 }}
                                animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
                                exit={{ opacity: 0, y: reduce ? 0 : -12, scale: 0.94, rotateX: reduce ? 0 : -14 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                                style={{ transformPerspective: 900, transformOrigin: 'top left' }}
                                onKeyDown={onMenuKeyDown}
                                className='absolute left-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-white/15 bg-[#0f0c29]/95 p-2 shadow-2xl shadow-[#8b5cf6]/30 backdrop-blur-xl'
                            >
                                <div className='pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
                                <div className='pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#8b5cf6]/25 blur-2xl' />

                                <p className='relative px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-widest text-white/70'>Menu</p>

                                <motion.div
                                    variants={menuVariants}
                                    initial='hidden'
                                    animate='show'
                                    onMouseLeave={() => setHoverKey(null)}
                                    className='relative flex flex-col gap-1'
                                >
                                    {menuItems.map(({ key, label, hint, Icon, grad, glow, onClick }, i) => (
                                        <motion.button
                                            key={key}
                                            ref={(el) => { itemRefs.current[i] = el }}
                                            type='button'
                                            variants={menuItemVariants}
                                            onClick={onClick}
                                            onMouseEnter={() => setHoverKey(key)}
                                            onFocus={() => setHoverKey(key)}
                                            whileHover={reduce ? undefined : { x: 4 }}
                                            whileTap={{ scale: 0.97 }}
                                            className='group/item relative flex w-full cursor-pointer items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-white/60'
                                        >
                                            {/* one highlight that glides between items */}
                                            {hoverKey === key && (
                                                <motion.span
                                                    layoutId='menu-highlight'
                                                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                                                    className='absolute inset-0 rounded-xl border border-white/15 bg-white/[0.08]'
                                                />
                                            )}
                                            <motion.span
                                                whileHover={reduce ? undefined : { rotate: -8, scale: 1.1 }}
                                                className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-gradient-to-br ${grad} text-white`}
                                                style={{ boxShadow: `0 8px 20px -6px rgba(${glow},0.7)` }}
                                            >
                                                <Icon size={17} />
                                            </motion.span>
                                            <span className='relative flex min-w-0 flex-1 flex-col leading-tight'>
                                                <span className='text-sm font-semibold text-white'>{label}</span>
                                                <span className='text-[11px] text-white/70'>{hint}</span>
                                            </span>
                                            <ChevronRightIcon size={16} className='relative shrink-0 text-white/60 transition-transform duration-200 group-hover/item:translate-x-1 group-hover/item:text-white' />
                                        </motion.button>
                                    ))}
                                </motion.div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </motion.div>

                {/* icon chip with orbit ring */}
                <motion.div variants={partVariants} className='shrink-0'>
                    <motion.div
                        animate={reduce ? undefined : { y: [0, -3, 0] }}
                        whileHover={reduce ? undefined : { rotate: -8, scale: 1.1 }}
                        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                        className='relative cursor-default'
                    >
                        {!reduce && (
                            <span className='absolute -inset-1.5 animate-[spin_14s_linear_infinite] rounded-[1.15rem] border border-dashed border-[#a78bfa]/45' />
                        )}
                        {!reduce && <span className='absolute inset-0 animate-ping rounded-2xl bg-[#8b5cf6]/20' />}
                        <div className='relative flex h-10 w-10 items-center justify-center rounded-2xl border border-white/25 bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-white shadow-lg shadow-[#8b5cf6]/50'>
                            <VideoIcon size={20} />
                        </div>
                    </motion.div>
                </motion.div>

                {/* title with a growing underline */}
                <motion.div variants={partVariants} className='min-w-0'>
                    <motion.h2
                        whileHover={reduce ? undefined : { y: -2 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                        className='group/title relative cursor-default truncate text-lg font-semibold tracking-tight text-white transition-[text-shadow] duration-300 hover:[text-shadow:0_6px_30px_rgba(139,92,246,0.7)]'
                    >
                        {title}
                        <span className='absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#a78bfa] to-transparent transition-transform duration-500 group-hover/title:scale-x-100' />
                    </motion.h2>
                </motion.div>

                {/* meeting id: click to copy */}
                <motion.div variants={partVariants} className='hidden shrink-0 sm:block'>
                    <motion.button
                        type='button'
                        onClick={copyMeetingId}
                        aria-label='Copy meeting ID'
                        whileHover={reduce ? undefined : { y: -2, scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        className={`group/id relative inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-sm font-bold outline-none backdrop-blur transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white/60 ${idCopied
                            ? 'border-emerald-400/40 bg-emerald-500/20 text-emerald-200 shadow-md shadow-emerald-500/30'
                            : 'border-white/15 bg-white/10 text-[#c4b5fd] hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/20'
                            }`}
                    >
                        <motion.span
                            key={idCopied ? 'ok' : 'kbd'}
                            initial={{ scale: 0, rotate: -90 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 380, damping: 16 }}
                            className='flex'
                        >
                            {idCopied ? <CheckIcon size={16} /> : <KeyboardIcon size={16} />}
                        </motion.span>
                        {meetingId}
                        <span className='pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-lg border border-white/15 bg-[#0f0c29]/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-white opacity-0 shadow-lg shadow-[#8b5cf6]/30 backdrop-blur-xl transition-all duration-200 group-hover/id:translate-y-0 group-hover/id:opacity-100'>
                            {idCopied ? 'Copied!' : 'Click to copy ID'}
                        </span>
                    </motion.button>
                </motion.div>

                {/* live */}
                <motion.div variants={partVariants} className='shrink-0'>
                    <motion.span
                        whileHover={reduce ? undefined : { y: -2, scale: 1.05 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                        className='inline-flex cursor-default items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-white'
                    >
                        <span className='relative flex size-2'>
                            {!reduce && <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-green-500' />}
                            <span className='relative inline-flex size-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(16,185,129,0.9)]' />
                        </span>
                        Live
                    </motion.span>
                </motion.div>
            </div>

            {/* ================= right: private badge ================= */}
            <motion.div variants={partVariants} className='relative hidden shrink-0 md:block'>
                <motion.div
                    whileHover={reduce ? undefined : { scale: 1.05, y: -2 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className='relative inline-flex cursor-default items-center gap-2.5 overflow-hidden rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-xs font-semibold text-white backdrop-blur transition-colors duration-300 hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/20'
                >
                    {/* shimmer across the badge */}
                    {!reduce && (
                        <motion.span
                            className='pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent'
                            animate={{ x: ['-150%', '450%'] }}
                            transition={{ duration: 3, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
                        />
                    )}
                    <motion.span
                        animate={reduce ? undefined : { rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
                        className='relative flex'
                    >
                        <ShieldCheckIcon size={16} className='text-[#a78bfa]' />
                    </motion.span>
                    <span className='relative'>Private Meeting</span>
                </motion.div>
            </motion.div>
        </motion.header>
    )
}

export default MeetingHeader