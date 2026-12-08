import React, { useState, useRef, useEffect } from 'react'
import toast from 'react-hot-toast'
import {
    motion,
    AnimatePresence,
    useReducedMotion,
    useMotionValue,
    useSpring,
    useTransform,
    useMotionTemplate,
} from 'framer-motion'
import {
    CheckIcon,
    Link2Icon,
    HashIcon,
    PhoneOffIcon,
    LogOutIcon,
    LayoutGridIcon,
    TimerIcon,
} from 'lucide-react'

/* ---------- keycap tones: face classes + edge (3D thickness) + glow ---------- */
const tone = {
    micOn: { cls: 'border-emerald-300/40 bg-gradient-to-b from-emerald-400/35 to-emerald-600/20 text-white', edge: 'rgba(4,120,87,0.8)', glow: '16,185,129' },
    camOn: { cls: 'border-sky-300/40 bg-gradient-to-b from-sky-400/35 to-sky-600/20 text-white', edge: 'rgba(3,105,161,0.8)', glow: '14,165,233' },
    off: { cls: 'border-rose-300/40 bg-gradient-to-b from-rose-400/40 to-rose-600/30 text-white', edge: 'rgba(159,18,57,0.85)', glow: '244,63,94' },
    idle: { cls: 'border-white/25 bg-gradient-to-b from-white/25 to-white/5 text-white', edge: 'rgba(255,255,255,0.14)', glow: '139,92,246' },
    chatActive: { cls: 'border-white/30 bg-gradient-to-b from-[#a78bfa] to-[#6366f1] text-white', edge: 'rgba(76,29,149,0.95)', glow: '139,92,246' },
    peopleActive: { cls: 'border-white/30 bg-gradient-to-b from-[#22d3ee] to-[#3b82f6] text-white', edge: 'rgba(3,105,161,0.95)', glow: '6,182,212' },
    danger: { cls: 'border-white/30 bg-gradient-to-b from-rose-500 to-red-600 text-white', edge: 'rgba(127,29,29,0.95)', glow: '239,68,68' },
}

const keyShadow = (t, pressed = false) =>
    `inset 0 1px 0 rgba(255,255,255,0.35), 0 ${pressed ? 2 : 5}px 0 0 ${t.edge}, 0 ${pressed ? 8 : 16}px 24px -8px rgba(${t.glow},0.6)`

/* icon that pops in whenever its key changes (set key where it is used) */
const SwapIcon = ({ children }) => (
    <motion.span
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 16 }}
        className='flex'
    >
        {children}
    </motion.span>
)

/* one digit that rolls up when it changes (used by the meeting timer) */
const RollDigit = ({ value, reduce }) => (
    <span className='relative inline-flex h-4 w-[0.62em] justify-center overflow-hidden'>
        <AnimatePresence mode='popLayout' initial={false}>
            <motion.span
                key={value}
                initial={{ y: reduce ? 0 : 12, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: reduce ? 0 : -12, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 32 }}
                className='inline-block leading-4'
            >
                {value}
            </motion.span>
        </AnimatePresence>
    </span>
)

const formatElapsed = (s) => {
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = s % 60
    const pad = (n) => String(n).padStart(2, '0')
    return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`
}

/* =========================================================
   ANIMATED ICON SET
   Each icon reacts to the parent button's hover through
   framer-motion variants ("rest" / "hover").
========================================================= */
const IconSvg = ({ children }) => (
    <svg
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth={2}
        strokeLinecap='round'
        strokeLinejoin='round'
        className='h-5 w-5 overflow-visible'
    >
        {children}
    </svg>
)

/* slash that draws itself when a device is turned off */
const Slash = () => (
    <motion.path
        d='M3 3 21 21'
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
    />
)

const MicAnimIcon = ({ on }) => {
    const reduce = useReducedMotion()
    return (
        <IconSvg>
            {/* live pulse while the mic is on */}
            {on && !reduce && (
                <motion.circle
                    cx='12' cy='8' r='5'
                    fill='currentColor' stroke='none'
                    style={{ originX: 0.5, originY: 0.5 }}
                    initial={{ scale: 0.6, opacity: 0.35 }}
                    animate={{ scale: [0.6, 1.8], opacity: [0.35, 0] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                />
            )}
            <motion.g
                variants={{ rest: { rotate: 0 }, hover: { rotate: [0, -10, 10, -6, 0], transition: { duration: 0.5 } } }}
                style={{ originX: 0.5, originY: 0.9, opacity: on ? 1 : 0.65 }}
            >
                <path d='M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z' />
                <path d='M19 10v2a7 7 0 0 1-14 0v-2' />
                <path d='M12 19v3' />
            </motion.g>
            {!on && <Slash />}
        </IconSvg>
    )
}

const CamAnimIcon = ({ on }) => {
    const reduce = useReducedMotion()
    return (
        <IconSvg>
            <g opacity={on ? 1 : 0.65}>
                <rect x='2' y='6' width='14' height='12' rx='2' />
                <motion.path
                    d='m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5'
                    variants={{ rest: { x: 0 }, hover: { x: [0, 1.6, 0], transition: { duration: 0.45 } } }}
                />
            </g>
            {/* blinking "recording" dot */}
            {on && (
                <motion.circle
                    cx='5.5' cy='9.5' r='1.1'
                    fill='currentColor' stroke='none'
                    animate={reduce ? undefined : { opacity: [1, 0.15, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                />
            )}
            {!on && <Slash />}
        </IconSvg>
    )
}

const ChatAnimIcon = () => (
    <IconSvg>
        <motion.path
            d='M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z'
            variants={{ rest: { scale: 1 }, hover: { scale: 1.06 } }}
            style={{ originX: 0.5, originY: 0.5 }}
        />
        {/* typing dots bounce on hover */}
        {[8, 12, 16].map((cx, i) => (
            <motion.circle
                key={cx}
                cx={cx} cy='10' r='1'
                fill='currentColor' stroke='none'
                variants={{ rest: { y: 0 }, hover: { y: [0, -2.6, 0], transition: { duration: 0.5, delay: i * 0.1, repeat: 1 } } }}
            />
        ))}
    </IconSvg>
)

const UsersAnimIcon = () => (
    <IconSvg>
        <motion.circle
            cx='10' cy='8' r='5'
            variants={{ rest: { scale: 1 }, hover: { scale: 1.12 } }}
            style={{ originX: 0.5, originY: 0.5 }}
        />
        <path d='M18 21a8 8 0 0 0-16 0' />
        <motion.path
            d='M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3'
            variants={{ rest: { x: 0, opacity: 0.85 }, hover: { x: 1.4, opacity: 1 } }}
        />
    </IconSvg>
)

/* =========================================================
   DOCK ITEM
   - drops in with a stagger when the bar mounts
   - magnifies as the cursor gets close (macOS-dock style)
   - 3D keycap that presses down, with a click ripple
   - lights up when its keyboard shortcut is pressed
   - tooltip with keyboard shortcut, badge, active dot
========================================================= */
const DockItem = ({ mouseX, reduce, label, shortcut, t, onClick, badge, dot, index = 0, flash = 0, wide = false, children }) => {

    const ref = useRef(null)
    const rippleId = useRef(0)
    const [ripples, setRipples] = useState([])

    const distance = useTransform(mouseX, (v) => {
        const b = ref.current?.getBoundingClientRect()
        if (!b) return Infinity
        return v - (b.left + b.width / 2)
    })
    const scaleRaw = useTransform(distance, [-150, 0, 150], [1, 1.4, 1])
    const scale = useSpring(scaleRaw, { mass: 0.1, stiffness: 220, damping: 14 })
    const lift = useTransform(scale, [1, 1.4], [0, -8])

    const addRipple = () => {
        if (reduce) return
        const id = ++rippleId.current
        setRipples((r) => [...r, id])
    }

    // keyboard shortcut pressed → same ripple + a ring, so the key visibly "responds"
    useEffect(() => {
        if (flash > 0) addRipple()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [flash])

    const handleClick = (e) => {
        addRipple()
        if (typeof onClick !== 'function') {
            console.warn(`ControlBar: no handler was passed for "${label}". Check the prop names in MeetingRoom.jsx.`)
            return
        }
        onClick(e)
    }

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: reduce ? 0 : 24, scale: reduce ? 1 : 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20, delay: reduce ? 0 : 0.25 + index * 0.07 }}
            className='group relative flex h-12 items-center justify-center'
        >

            <motion.div
                style={reduce ? undefined : { scale, y: lift, transformOrigin: 'bottom center' }}
                className='relative'
            >
                <motion.button
                    type='button'
                    onClick={handleClick}
                    aria-label={label}
                    initial='rest'
                    animate='rest'
                    whileHover='hover'
                    whileTap={{ scale: 0.94, y: 3, boxShadow: keyShadow(t, true) }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    style={{ boxShadow: keyShadow(t) }}
                    className={`relative flex h-12 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-2xl border outline-none backdrop-blur transition-[filter] duration-200 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/60 ${wide ? 'px-4 text-xs font-semibold text-white' : 'w-12'} ${t.cls}`}
                >
                    {/* glossy sheen */}
                    <span className='pointer-events-none absolute inset-x-1 top-0.5 h-1/2 rounded-t-[0.9rem] bg-gradient-to-b from-white/25 to-transparent' />

                    {/* click ripples */}
                    {ripples.map((id) => (
                        <motion.span
                            key={id}
                            initial={{ scale: 0, opacity: 0.55 }}
                            animate={{ scale: 3, opacity: 0 }}
                            transition={{ duration: 0.6, ease: 'easeOut' }}
                            onAnimationComplete={() => setRipples((r) => r.filter((x) => x !== id))}
                            className='pointer-events-none absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60'
                        />
                    ))}

                    <span className='relative flex items-center gap-2'>{children}</span>
                </motion.button>

                {/* ring flash for keyboard shortcuts */}
                {flash > 0 && !reduce && (
                    <motion.span
                        key={flash}
                        aria-hidden
                        initial={{ opacity: 0.9, scale: 1 }}
                        animate={{ opacity: 0, scale: 1.35 }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                        className='pointer-events-none absolute inset-0 rounded-2xl border-2 border-white/80'
                    />
                )}

                {badge}
            </motion.div>

            {/* active indicator dot (pulses softly while active) */}
            <AnimatePresence>
                {dot && (
                    <motion.span
                        key='dot'
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                        className='pointer-events-none absolute -bottom-3 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full'
                        style={{ backgroundColor: dot, boxShadow: `0 0 10px ${dot}` }}
                    >
                        {!reduce && (
                            <motion.span
                                className='absolute inset-0 rounded-full'
                                style={{ backgroundColor: dot }}
                                animate={{ scale: [1, 2.6], opacity: [0.6, 0] }}
                                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                            />
                        )}
                    </motion.span>
                )}
            </AnimatePresence>

            {/* tooltip */}
            <span className='pointer-events-none absolute -top-16 left-1/2 flex -translate-x-1/2 translate-y-1 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-[#0f0c29]/95 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 shadow-lg shadow-[#8b5cf6]/30 backdrop-blur-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100'>
                {label}
                {shortcut && (
                    <kbd className='rounded-md border border-white/25 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white'>
                        {shortcut}
                    </kbd>
                )}
                {/* little arrow pointing at the key */}
                <span className='absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 border-b border-r border-white/15 bg-[#0f0c29]' />
            </span>
        </motion.div>
    )
}

const Divider = ({ reduce, delay = 0.4 }) => (
    <motion.span
        initial={{ scaleY: reduce ? 1 : 0, opacity: 0 }}
        animate={{ scaleY: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: reduce ? 0 : delay, ease: 'easeOut' }}
        className='mx-1 h-8 w-px bg-gradient-to-b from-transparent via-white/20 to-transparent'
    />
)

/* =========================================================
   CONTROL BAR
   Optional new prop: startedAt (ms timestamp). If omitted,
   the meeting timer starts counting from when the bar mounts.
========================================================= */
const ControlBar = ({ roomId, audioEnabled = true, videoEnabled = true, onToggleAudio, onToggleVideo, onToggleChat, onToggleParticipants, isChatOpen, isParticipantsOpen, unreadCount, participantCount, isHost, onLeave, onEndMeeting, startedAt }) => {

    const [copied, setCopied] = useState(false)
    const [idCopied, setIdCopied] = useState(false)
    const [burstKey, setBurstKey] = useState(0)
    const [flash, setFlash] = useState({ m: 0, v: 0, c: 0, p: 0 })
    const [elapsed, setElapsed] = useState(0)
    const startRef = useRef(startedAt || Date.now())
    const reduce = useReducedMotion()

    /* ---------- meeting timer ---------- */
    useEffect(() => {
        if (startedAt) startRef.current = startedAt
        const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - startRef.current) / 1000)))
        tick()
        const id = setInterval(tick, 1000)
        return () => clearInterval(id)
    }, [startedAt])

    const copyMeetingId = () => {
        navigator.clipboard.writeText(window.location.href)
        setCopied(true)
        setBurstKey((k) => k + 1)
        toast.success('Meeting Link Copied!!')
        setTimeout(() => setCopied(false), 2000)
    }

    const copyRoomId = () => {
        navigator.clipboard.writeText(String(roomId))
        setIdCopied(true)
        toast.success('Meeting ID Copied!')
        setTimeout(() => setIdCopied(false), 1800)
    }

    /* ---------- keyboard shortcuts: M, V, C, P ---------- */
    useEffect(() => {
        const onKey = (e) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return
            const el = e.target
            if (el?.tagName === 'INPUT' || el?.tagName === 'TEXTAREA' || el?.isContentEditable) return
            const k = e.key.toLowerCase()
            const bump = () => setFlash((f) => ({ ...f, [k]: f[k] + 1 }))
            if (k === 'm') { onToggleAudio?.(); bump() }
            else if (k === 'v') { onToggleVideo?.(); bump() }
            else if (k === 'c') { onToggleChat?.(); bump() }
            else if (k === 'p') { onToggleParticipants?.(); bump() }
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [onToggleAudio, onToggleVideo, onToggleChat, onToggleParticipants])

    /* ---------- dock: cursor tracking for magnify + 3D tilt ---------- */
    const mouseX = useMotionValue(Infinity)
    const px = useMotionValue(0.5)
    const py = useMotionValue(0.5)
    const sx = useSpring(px, { stiffness: 140, damping: 18 })
    const sy = useSpring(py, { stiffness: 140, damping: 18 })
    const rotateY = useTransform(sx, [0, 1], [-5, 5])
    const rotateX = useTransform(sy, [0, 1], [6, -6])
    const parX = useTransform(sx, [0, 1], [5, -5])
    const parY = useTransform(sy, [0, 1], [3, -3])
    const gx = useTransform(sx, (v) => `${v * 100}%`)
    const gy = useTransform(sy, (v) => `${v * 100}%`)
    const glare = useMotionTemplate`radial-gradient(260px circle at ${gx} ${gy}, rgba(255,255,255,0.14), transparent 55%)`

    const handleDockMove = (e) => {
        if (reduce) return
        mouseX.set(e.clientX)
        const r = e.currentTarget.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width)
        py.set((e.clientY - r.top) / r.height)
    }

    const handleDockLeave = () => {
        mouseX.set(Infinity)
        px.set(0.5)
        py.set(0.5)
    }

    const burstColors = ['#a78bfa', '#22d3ee', '#34d399', '#f472b6', '#fbbf24', '#60a5fa', '#c084fc', '#fb7185']

    const timeText = formatElapsed(elapsed)

    return (
        <motion.footer
            initial={{ opacity: 0, y: reduce ? 0 : 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className='relative w-full bg-white/[0.06] backdrop-blur-xl border-t border-white/10 px-6 py-4 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-4 z-40 text-white shadow-[0_-10px_40px_-12px_rgba(139,92,246,0.35)]'
        >
            {/* glow line draws outward from the centre once on mount */}
            <motion.div
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                className='pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent'
            />
            <motion.div
                animate={reduce ? undefined : { opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className='pointer-events-none absolute left-1/2 top-0 h-24 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8b5cf6]/15 blur-3xl'
            />

            {/* light sweep along the top edge */}
            {!reduce && (
                <div className='pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden'>
                    <motion.div
                        className='h-full w-1/4 bg-gradient-to-r from-transparent via-white to-transparent'
                        animate={{ x: ['-100%', '500%'] }}
                        transition={{ duration: 5, repeat: Infinity, repeatDelay: 2, ease: 'linear' }}
                    />
                </div>
            )}

            {/* Left Info */}
            <motion.div
                initial={{ opacity: 0, x: reduce ? 0 : -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.2 }}
                className='hidden lg:flex min-w-0 items-center gap-3 justify-self-start'
            >

                {/* Meeting timer: digits roll as time passes */}
                <motion.span
                    whileHover={reduce ? undefined : { y: -3, scale: 1.05 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    aria-label={`Meeting duration ${timeText}`}
                    className='flex cursor-default items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 font-mono text-xs font-semibold text-white backdrop-blur transition-colors duration-300 hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/25'
                >
                    <motion.span
                        animate={reduce ? undefined : { rotate: [0, 0, 360] }}
                        transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                        className='flex'
                    >
                        <TimerIcon size={13} className='text-[#a78bfa]' />
                    </motion.span>
                    <span className='flex items-center tabular-nums'>
                        {timeText.split('').map((ch, i) =>
                            ch === ':'
                                ? <span key={`c${i}`} className='px-px opacity-60'>:</span>
                                : <RollDigit key={`d${timeText.length - i}`} value={ch} reduce={reduce} />
                        )}
                    </span>
                </motion.span>

                {/* Room ID: click to copy */}
                <motion.button
                    type='button'
                    onClick={copyRoomId}
                    aria-label='Copy meeting ID'
                    whileHover={reduce ? undefined : { y: -3, scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className={`group relative flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-white outline-none backdrop-blur transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white/60 ${idCopied
                        ? 'border-emerald-400/40 bg-emerald-500/20 shadow-md shadow-emerald-500/30'
                        : 'border-white/15 bg-white/10 hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/25'
                        }`}
                >
                    <SwapIcon key={idCopied ? 'ok' : 'hash'}>
                        {idCopied ? <CheckIcon size={13} className='text-emerald-300' /> : <HashIcon size={13} className='text-[#a78bfa]' />}
                    </SwapIcon>
                    ID: {roomId}
                    <span className='pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-lg border border-white/15 bg-[#0f0c29]/95 px-2.5 py-1 font-sans text-[11px] font-semibold tracking-normal text-white opacity-0 shadow-lg shadow-[#8b5cf6]/30 backdrop-blur-xl transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100'>
                        {idCopied ? 'Copied!' : 'Click to copy ID'}
                    </span>
                </motion.button>

                {/* Copy link with sparkle burst */}
                <div className='relative'>
                    <motion.button
                        type='button'
                        onClick={copyMeetingId}
                        whileHover={reduce ? undefined : { y: -3, scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                        className={`flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold text-white outline-none backdrop-blur transition-colors duration-300 focus-visible:ring-2 focus-visible:ring-white/60 ${copied
                            ? 'border-emerald-400/40 bg-emerald-500/20 shadow-md shadow-emerald-500/30'
                            : 'border-white/15 bg-white/10 hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/25'
                            }`}
                    >
                        <SwapIcon key={copied ? 'copied' : 'copy'}>
                            {copied ? <CheckIcon className='w-3.5 h-3.5 text-emerald-300' /> : <Link2Icon className='w-3.5 h-3.5 text-[#a78bfa]' />}
                        </SwapIcon>
                        {/* label cross-fades between "Copy Link" and "Copied" */}
                        <span className='relative inline-flex overflow-hidden'>
                            <AnimatePresence mode='popLayout' initial={false}>
                                <motion.span
                                    key={copied ? 'copied' : 'copy'}
                                    initial={{ y: reduce ? 0 : 12, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: reduce ? 0 : -12, opacity: 0 }}
                                    transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                                    className='inline-block'
                                >
                                    {copied ? 'Copied' : 'Copy Link'}
                                </motion.span>
                            </AnimatePresence>
                        </span>
                    </motion.button>

                    {!reduce && burstKey > 0 && (
                        <span key={burstKey} className='pointer-events-none absolute left-1/2 top-1/2'>
                            {burstColors.map((c, i) => {
                                const angle = (i / burstColors.length) * Math.PI * 2
                                return (
                                    <motion.span
                                        key={i}
                                        initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                                        animate={{ x: Math.cos(angle) * 44, y: Math.sin(angle) * 36, scale: 0, opacity: 0 }}
                                        transition={{ duration: 0.75, ease: 'easeOut' }}
                                        className='absolute h-2 w-2 rounded-full'
                                        style={{ backgroundColor: c, boxShadow: `0 0 10px ${c}` }}
                                    />
                                )
                            })}
                        </span>
                    )}
                </div>
            </motion.div>

            {/* Center Dock (3D) */}
            <div
                className='relative z-20 mx-auto justify-self-center'
                onMouseMove={handleDockMove}
                onMouseLeave={handleDockLeave}
            >
                {/* decorative 3D glass: tilts with the cursor, never receives clicks */}
                <div className='pointer-events-none absolute inset-0' style={{ perspective: 1200 }}>
                    <motion.div
                        initial={{ opacity: 0, scaleX: reduce ? 1 : 0.7 }}
                        animate={{ opacity: 1, scaleX: 1 }}
                        transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.15 }}
                        className='absolute inset-0'
                    >
                        <motion.div
                            style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
                            className='absolute inset-0'
                        >
                            {/* back plates for depth */}
                            <div
                                className='pointer-events-none absolute inset-0 rounded-full border border-white/10 bg-white/[0.03]'
                                style={{ transform: 'translateZ(-30px) translateY(8px) scaleX(0.96)' }}
                            />
                            <div
                                className='pointer-events-none absolute inset-0 rounded-full border border-white/5 bg-white/[0.02]'
                                style={{ transform: 'translateZ(-60px) translateY(16px) scaleX(0.92)' }}
                            />

                            {/* dock face */}
                            <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-full border border-white/15 bg-white/[0.07] shadow-2xl shadow-[#8b5cf6]/25 backdrop-blur-xl'>
                                <div className='absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
                                <motion.div className='absolute inset-0' style={{ backgroundImage: glare }} />
                            </div>

                        </motion.div>
                    </motion.div>
                </div>

                {/* controls layer: plain 2D so every click lands, with a light parallax shift */}
                <motion.div
                    style={reduce ? undefined : { x: parX, y: parY }}
                    className='relative z-10 flex items-center gap-3 px-4 py-3'
                >

                    {/* Audio Toggle */}
                    <DockItem
                        mouseX={mouseX}
                        reduce={reduce}
                        index={0}
                        flash={flash.m}
                        onClick={onToggleAudio}
                        label={audioEnabled ? 'Mute Microphone' : 'Unmute Microphone'}
                        shortcut='M'
                        t={audioEnabled ? tone.micOn : tone.off}
                    >
                        <SwapIcon key={audioEnabled ? 'mic-on' : 'mic-off'}>
                            <MicAnimIcon on={audioEnabled} />
                        </SwapIcon>
                    </DockItem>

                    {/* Video Toggle */}
                    <DockItem
                        mouseX={mouseX}
                        reduce={reduce}
                        index={1}
                        flash={flash.v}
                        onClick={onToggleVideo}
                        label={videoEnabled ? 'Turn Off Camera' : 'Turn On Camera'}
                        shortcut='V'
                        t={videoEnabled ? tone.camOn : tone.off}
                    >
                        <SwapIcon key={videoEnabled ? 'cam-on' : 'cam-off'}>
                            <CamAnimIcon on={videoEnabled} />
                        </SwapIcon>
                    </DockItem>

                    <Divider reduce={reduce} delay={0.45} />

                    {/* Chat Toggle */}
                    <DockItem
                        mouseX={mouseX}
                        reduce={reduce}
                        index={2}
                        flash={flash.c}
                        onClick={onToggleChat}
                        label='Toggle In-Meeting Chat'
                        shortcut='C'
                        t={isChatOpen ? tone.chatActive : tone.idle}
                        dot={isChatOpen ? '#a78bfa' : null}
                        badge={
                            <AnimatePresence>
                                {unreadCount > 0 && !isChatOpen && (
                                    <motion.span
                                        key='unread'
                                        initial={{ scale: 0, rotate: -90 }}
                                        animate={{ scale: 1, rotate: 0 }}
                                        exit={{ scale: 0 }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                                        className='absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#1b1745] bg-rose-500 px-1 text-[10px] font-bold text-white shadow-lg shadow-rose-500/50'
                                    >
                                        {!reduce && <span className='absolute inset-0 animate-ping rounded-full bg-rose-400/50' />}
                                        {/* number pops each time a new message arrives */}
                                        <motion.span
                                            key={unreadCount}
                                            initial={{ scale: reduce ? 1 : 1.6 }}
                                            animate={{ scale: 1 }}
                                            transition={{ type: 'spring', stiffness: 500, damping: 14 }}
                                            className='relative'
                                        >
                                            {unreadCount}
                                        </motion.span>
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        }
                    >
                        <ChatAnimIcon />
                    </DockItem>

                    {/* Participants Toggle */}
                    <DockItem
                        mouseX={mouseX}
                        reduce={reduce}
                        index={3}
                        flash={flash.p}
                        onClick={onToggleParticipants}
                        label='Toggle Participants List'
                        shortcut='P'
                        t={isParticipantsOpen ? tone.peopleActive : tone.idle}
                        dot={isParticipantsOpen ? '#22d3ee' : null}
                        badge={
                            <motion.span
                                key={participantCount}
                                initial={{ scale: 0.5, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                                className='absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-[#1b1745] bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-1 text-[10px] font-bold text-white shadow-md shadow-[#8b5cf6]/40'
                            >
                                {participantCount}
                            </motion.span>
                        }
                    >
                        <UsersAnimIcon />
                    </DockItem>

                    <Divider reduce={reduce} delay={0.6} />

                    {/* Leave Meeting Button */}
                    {isHost ? (
                        <DockItem
                            mouseX={mouseX}
                            reduce={reduce}
                            index={4}
                            onClick={onEndMeeting}
                            label='End Meeting For All'
                            t={tone.danger}
                            wide
                        >
                            <motion.span
                                variants={{ rest: { rotate: 0 }, hover: { rotate: [0, -16, 16, -10, 10, 0], transition: { duration: 0.6 } } }}
                                className='flex'
                            >
                                <motion.span
                                    animate={reduce ? undefined : { rotate: [0, -12, 12, 0] }}
                                    transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                                    className='flex'
                                >
                                    <PhoneOffIcon className='w-5 h-5' />
                                </motion.span>
                            </motion.span>
                            <span className='hidden lg:inline'>End Meeting</span>
                        </DockItem>
                    ) : (
                        <DockItem
                            mouseX={mouseX}
                            reduce={reduce}
                            index={4}
                            onClick={onLeave}
                            label='Leave Meeting'
                            t={tone.danger}
                        >
                            <motion.span
                                variants={{ rest: { x: 0 }, hover: { x: [0, 3, 0], transition: { duration: 0.5 } } }}
                                className='flex'
                            >
                                <LogOutIcon className='w-5 h-5' />
                            </motion.span>
                        </DockItem>
                    )}

                </motion.div>

                {/* ground shadow that breathes */}
                {!reduce && (
                    <motion.div
                        className='pointer-events-none absolute -bottom-3 left-1/2 h-5 w-3/4 -translate-x-1/2 rounded-full bg-[#8b5cf6]/30 blur-xl'
                        animate={{ scaleX: [1, 0.88, 1], opacity: [0.6, 0.35, 0.6] }}
                        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    />
                )}
            </div>

            {/* Right: room label */}
            <motion.div
                initial={{ opacity: 0, x: reduce ? 0 : 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.2 }}
                className='hidden lg:flex min-w-0 items-center justify-end gap-3 justify-self-end'
            >
                <motion.span
                    whileHover={reduce ? undefined : { y: -3, scale: 1.06 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                    className='group flex cursor-default items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur transition-colors duration-300 hover:border-[#8b5cf6]/60 hover:bg-[#8b5cf6]/25'
                >
                    <motion.span
                        animate={reduce ? undefined : { rotate: [0, 90, 0] }}
                        transition={{ duration: 6, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                        className='flex'
                    >
                        <LayoutGridIcon size={14} className='text-[#a78bfa] transition-transform duration-300 group-hover:scale-125' />
                    </motion.span>
                    Meeting Room
                </motion.span>
            </motion.div>

        </motion.footer>
    )
}

export default ControlBar