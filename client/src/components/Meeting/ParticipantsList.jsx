import React, { useState } from 'react'
import {
    CrownIcon,
    MicIcon,
    MicOffIcon,
    VideoIcon,
    VideoOffIcon,
    XIcon,
    UsersIcon,
    SearchIcon,
    SearchXIcon,
    SparklesIcon,
    ChevronDownIcon,
} from 'lucide-react'
import {
    motion,
    AnimatePresence,
    useReducedMotion,
    useMotionValue,
    useMotionTemplate,
} from 'framer-motion'

/* ---------- motion variants ---------- */
const ease = [0.22, 1, 0.36, 1]

const listVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.07, delayChildren: 0.15 } },
}

const rowVariants = {
    hidden: { opacity: 0, x: 40 },
    show: { opacity: 1, x: 0, transition: { duration: 0.55, ease } },
}

const detailVariants = {
    hidden: { opacity: 0, y: 8 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease } },
}

/* ---------- accent palette: SAME colours + SAME name-hash as VideoTitle,
   so a person has one colour everywhere (tile avatar = list avatar) ---------- */
const ACCENTS = [
    { from: '#8b5cf6', to: '#6366f1', glow: '139,92,246' },   // violet → indigo (you)
    { from: '#06b6d4', to: '#3b82f6', glow: '6,182,212' },    // cyan → blue
    { from: '#10b981', to: '#14b8a6', glow: '16,185,129' },   // emerald → teal
    { from: '#f59e0b', to: '#f97316', glow: '245,158,11' },   // amber → orange
    { from: '#ec4899', to: '#f43f5e', glow: '236,72,153' },   // pink → rose
    { from: '#0ea5e9', to: '#8b5cf6', glow: '14,165,233' },   // sky → violet
]

const pickAccent = (p) => {
    if (p.isLocal) return ACCENTS[0]
    let sum = 0
    const s = String(p.userName || '')
    for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i)
    return ACCENTS[1 + (sum % (ACCENTS.length - 1))]
}

/* ---------- filter tiles ---------- */
const FILTERS = [
    { id: 'all', label: 'All', Icon: UsersIcon, color: '#a78bfa', glow: '167,139,250' },
    { id: 'muted', label: 'Muted', Icon: MicOffIcon, color: '#fb7185', glow: '251,113,133' },
    { id: 'camoff', label: 'Cam off', Icon: VideoOffIcon, color: '#fbbf24', glow: '251,191,36' },
]

/* ---------- status chip styles (semantic colours kept: green on, red off) ---------- */
const chipBase = 'flex h-8 w-8 items-center justify-center rounded-xl border backdrop-blur'
const micOn = 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300 shadow-md shadow-emerald-500/20'
const camOn = 'border-sky-400/30 bg-sky-500/15 text-sky-300 shadow-md shadow-sky-500/20'
const offStyle = 'border-rose-400/40 bg-rose-500/20 text-rose-300 shadow-md shadow-rose-500/30'

/* =========================================================
   ONE PARTICIPANT CARD (spotlight follows the cursor,
   click to expand details)
========================================================= */
const ParticipantRow = ({ p, accent, isHost, displayName, expanded, onToggle, reduce }) => {

    const mx = useMotionValue(0)
    const my = useMotionValue(0)
    const spotlight = useMotionTemplate`radial-gradient(200px circle at ${mx}px ${my}px, rgba(${accent.glow},0.28), transparent 70%)`

    const onMove = (e) => {
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(e.clientX - r.left)
        my.set(e.clientY - r.top)
    }

    const onKey = (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            onToggle()
        }
    }

    return (
        <div
            role='button'
            tabIndex={0}
            aria-expanded={expanded}
            onClick={onToggle}
            onKeyDown={onKey}
            onMouseMove={onMove}
            className='group relative cursor-pointer overflow-hidden rounded-2xl border bg-white/[0.06] p-3 outline-none backdrop-blur transition-[border-color,box-shadow,background-color] duration-300 hover:bg-white/[0.09] focus-visible:ring-2 focus-visible:ring-white/60'
            style={{
                borderColor: expanded || p.isLocal ? `rgba(${accent.glow},0.55)` : 'rgba(255,255,255,0.1)',
                boxShadow: expanded ? `0 12px 30px -10px rgba(${accent.glow},0.55)` : undefined,
            }}
        >
            {/* accent edge – grows taller on hover/expand */}
            <span
                className='pointer-events-none absolute inset-y-3 left-0 w-1 origin-center rounded-r-full transition-transform duration-300 group-hover:scale-y-110 group-hover:scale-x-150'
                style={{ backgroundImage: `linear-gradient(to bottom, ${accent.from}, ${accent.to})` }}
            />

            {/* one-time shine when the card appears */}
            {!reduce && (
                <motion.span
                    aria-hidden
                    className='pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent'
                    initial={{ x: '-150%' }}
                    animate={{ x: '450%' }}
                    transition={{ duration: 0.9, delay: 0.35, ease: 'easeInOut' }}
                />
            )}

            {/* cursor spotlight */}
            {!reduce && (
                <motion.div
                    className='pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100'
                    style={{ backgroundImage: spotlight }}
                />
            )}

            <div className='relative flex items-center justify-between gap-3'>

                {/* avatar + name */}
                <div className='flex min-w-0 items-center gap-3'>
                    <motion.div
                        whileHover={reduce ? undefined : { scale: 1.12, rotate: -6 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                        className='relative shrink-0'
                    >
                        {/* slowly turning gradient ring around your own avatar */}
                        {p.isLocal && !reduce && (
                            <motion.span
                                aria-hidden
                                className='absolute -inset-[3px] rounded-full opacity-80'
                                style={{ backgroundImage: `conic-gradient(from 0deg, ${accent.from}, transparent 55%, ${accent.to})` }}
                                animate={{ rotate: 360 }}
                                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                            />
                        )}
                        <div
                            className='relative flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-sm font-bold text-white'
                            style={{
                                backgroundImage: `linear-gradient(135deg, ${accent.from}, ${accent.to})`,
                                boxShadow: `0 8px 20px -6px rgba(${accent.glow},0.7)`,
                            }}
                        >
                            {displayName.charAt(0).toUpperCase()}
                        </div>
                        {/* presence dot */}
                        <span className='absolute -bottom-0.5 -right-0.5 flex size-3 items-center justify-center rounded-full bg-[#0f0c29]'>
                            <span className='size-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]' />
                        </span>
                    </motion.div>

                    <div className='flex min-w-0 flex-col gap-1'>
                        <span className='truncate text-sm font-semibold text-white'>{displayName}</span>
                        <span className='flex items-center gap-1.5'>
                            {isHost && (
                                <span className='flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 shadow-sm shadow-amber-400/30'>
                                    <motion.span
                                        animate={reduce ? undefined : { rotate: [0, -14, 14, 0] }}
                                        transition={{ duration: 3, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
                                        className='flex'
                                    >
                                        <CrownIcon size={10} />
                                    </motion.span>
                                    Host
                                </span>
                            )}
                            {p.isLocal && (
                                <span className='flex items-center gap-1 rounded-full border border-violet-400/40 bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold text-violet-200'>
                                    <SparklesIcon size={10} />
                                    You
                                </span>
                            )}
                            {!isHost && !p.isLocal && (
                                <span className='text-[10px] font-medium text-white/40'>Participant</span>
                            )}
                        </span>
                    </div>
                </div>

                {/* status chips + chevron */}
                <div className='flex shrink-0 items-center gap-1.5'>
                    <motion.span
                        key={`mic-${p.audioEnabled}`}
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        whileHover={reduce ? undefined : { scale: 1.15, y: -2 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                        className={`${chipBase} ${p.audioEnabled ? micOn : offStyle}`}
                    >
                        {p.audioEnabled ? <MicIcon className='h-4 w-4' /> : <MicOffIcon className='h-4 w-4' />}
                    </motion.span>
                    <motion.span
                        key={`cam-${p.videoEnabled}`}
                        initial={{ scale: 0, rotate: 90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        whileHover={reduce ? undefined : { scale: 1.15, y: -2 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                        className={`${chipBase} ${p.videoEnabled ? camOn : offStyle}`}
                    >
                        {p.videoEnabled ? <VideoIcon className='h-4 w-4' /> : <VideoOffIcon className='h-4 w-4' />}
                    </motion.span>
                    <motion.span
                        animate={{ rotate: expanded ? 180 : 0 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        className='flex text-white/40 transition-colors group-hover:text-white/80'
                    >
                        <ChevronDownIcon size={16} />
                    </motion.span>
                </div>
            </div>

            {/* expandable details – tiles fade up one after the other */}
            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        key='details'
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease }}
                        className='relative overflow-hidden'
                    >
                        <motion.div
                            initial='hidden'
                            animate='show'
                            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
                            className='mt-3 grid grid-cols-2 gap-2 border-t border-white/10 pt-3'
                        >
                            <motion.div
                                variants={detailVariants}
                                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${p.audioEnabled ? micOn : offStyle}`}
                            >
                                {p.audioEnabled ? <MicIcon size={14} /> : <MicOffIcon size={14} />}
                                <span className='flex flex-col leading-tight'>
                                    <span className='text-[10px] font-medium opacity-70'>Microphone</span>
                                    {p.audioEnabled ? 'On' : 'Muted'}
                                </span>
                            </motion.div>
                            <motion.div
                                variants={detailVariants}
                                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${p.videoEnabled ? camOn : offStyle}`}
                            >
                                {p.videoEnabled ? <VideoIcon size={14} /> : <VideoOffIcon size={14} />}
                                <span className='flex flex-col leading-tight'>
                                    <span className='text-[10px] font-medium opacity-70'>Camera</span>
                                    {p.videoEnabled ? 'On' : 'Off'}
                                </span>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

/* =========================================================
   PARTICIPANTS PANEL
========================================================= */
const ParticipantsList = ({ isOpen, onClose, localUser, localAudio, localVideo, remoteUsers, meetingHostId }) => {

    const reduce = useReducedMotion()

    const [query, setQuery] = useState('')
    const [filter, setFilter] = useState('all')
    const [expandedId, setExpandedId] = useState(null)
    const [searchFocused, setSearchFocused] = useState(false)

    const allParticipants = [{
        socketId: 'local',
        userId: localUser?.id,
        userName: `${localUser?.name || 'You'}(You)`,
        audioEnabled: localAudio,
        videoEnabled: localVideo,
        isLocal: true,
    },
    ...remoteUsers
    ]

    const counts = {
        all: allParticipants.length,
        muted: allParticipants.filter((p) => !p.audioEnabled).length,
        camoff: allParticipants.filter((p) => !p.videoEnabled).length,
    }

    const visible = allParticipants.filter((p) => {
        if (!p.userName.toLowerCase().includes(query.trim().toLowerCase())) return false
        if (filter === 'muted') return !p.audioEnabled
        if (filter === 'camoff') return !p.videoEnabled
        return true
    })

    const isFiltering = query.trim() !== '' || filter !== 'all'

    const clearFilters = () => {
        setQuery('')
        setFilter('all')
    }

    /* header, search and filters drop in one after another */
    const topVariants = {
        hidden: { opacity: 0, y: reduce ? 0 : -12 },
        show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 240, damping: 22 } },
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.aside
                    key='participants-panel'
                    initial={{ opacity: 0, x: reduce ? 0 : 80, rotateY: reduce ? 0 : 14 }}
                    animate={{ opacity: 1, x: 0, rotateY: 0 }}
                    exit={{ opacity: 0, x: reduce ? 0 : 80, rotateY: reduce ? 0 : 14 }}
                    transition={{ type: 'spring', stiffness: 130, damping: 20 }}
                    style={{
                        transformPerspective: 1400,
                        backgroundImage: 'linear-gradient(135deg, rgba(15,12,41,0.94) 0%, rgba(48,43,99,0.8) 50%, rgba(36,36,62,0.94) 100%)',
                    }}
                    className='relative w-full sm:w-80 h-full overflow-hidden border-l border-white/15 backdrop-blur-xl flex flex-col z-30 shadow-2xl shadow-[#8b5cf6]/25'
                >

                    {/* top glow line (draws in) + multi-colour ambient glows (drift slowly) */}
                    <motion.div
                        initial={{ scaleX: reduce ? 1 : 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.9, delay: 0.25, ease: 'easeOut' }}
                        className='pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#a78bfa] to-transparent'
                    />
                    <motion.div
                        animate={reduce ? undefined : { x: [0, -16, 0], y: [0, 14, 0] }}
                        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
                        className='pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#8b5cf6]/25 blur-3xl'
                    />
                    <motion.div
                        animate={reduce ? undefined : { x: [0, 18, 0], y: [0, -12, 0] }}
                        transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }}
                        className='pointer-events-none absolute -left-12 top-1/3 h-40 w-40 rounded-full bg-[#06b6d4]/15 blur-3xl'
                    />
                    <motion.div
                        animate={reduce ? undefined : { x: [0, -14, 0], y: [0, -16, 0] }}
                        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
                        className='pointer-events-none absolute -right-10 bottom-10 h-44 w-44 rounded-full bg-[#ec4899]/15 blur-3xl'
                    />

                    <motion.div
                        initial='hidden'
                        animate='show'
                        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } } }}
                        className='relative'
                    >
                        {/* Header */}
                        <motion.div variants={topVariants} className='relative p-4 pb-3 flex items-center justify-between'>
                            <h3 className='font-semibold text-white tracking-tight flex items-center gap-3'>
                                <motion.span
                                    animate={reduce ? undefined : { y: [0, -3, 0] }}
                                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                    className='flex h-9 w-9 items-center justify-center rounded-2xl border border-white/20 bg-gradient-to-br from-[#8b5cf6] to-[#6366f1] text-white shadow-lg shadow-[#8b5cf6]/40'
                                >
                                    <UsersIcon size={17} />
                                </motion.span>
                                <span className='flex items-center gap-2'>
                                    Participants
                                    <span className='relative inline-flex overflow-hidden rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-[#a78bfa]'>
                                        <AnimatePresence mode='popLayout' initial={false}>
                                            <motion.span
                                                key={allParticipants.length}
                                                initial={{ y: reduce ? 0 : 12, opacity: 0 }}
                                                animate={{ y: 0, opacity: 1 }}
                                                exit={{ y: reduce ? 0 : -12, opacity: 0 }}
                                                transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                                                className='inline-block tabular-nums'
                                            >
                                                {allParticipants.length}
                                            </motion.span>
                                        </AnimatePresence>
                                    </span>
                                </span>
                            </h3>
                            <motion.button
                                onClick={onClose}
                                aria-label='Close participants'
                                whileHover={reduce ? undefined : { rotate: 90, scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                                className='p-1.5 rounded-full border border-white/15 bg-white/10 hover:bg-[#8b5cf6]/30 text-white/80 hover:text-white outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer'>
                                <XIcon className='w-5 h-5' />
                            </motion.button>
                        </motion.div>

                        {/* Search */}
                        <motion.div variants={topVariants} className='relative px-4'>
                            <div className='group relative'>
                                {/* glow that fades in while the field is focused */}
                                <motion.span
                                    aria-hidden
                                    animate={{ opacity: searchFocused ? 1 : 0, scale: searchFocused ? 1 : 0.97 }}
                                    transition={{ duration: 0.25 }}
                                    className='pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-[#8b5cf6]/40 to-[#6366f1]/40 blur-md'
                                />
                                <motion.span
                                    animate={reduce ? undefined : { scale: searchFocused ? 1.15 : 1, rotate: searchFocused ? -8 : 0 }}
                                    transition={{ type: 'spring', stiffness: 350, damping: 18 }}
                                    className='pointer-events-none absolute left-4 top-1/2 z-10 -mt-2 flex h-4 w-4 text-[#a78bfa] group-focus-within:text-white'
                                >
                                    <SearchIcon className='h-4 w-4' />
                                </motion.span>
                                <input
                                    type='text'
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onFocus={() => setSearchFocused(true)}
                                    onBlur={() => setSearchFocused(false)}
                                    placeholder='Search participants...'
                                    className='relative w-full rounded-full border border-white/15 bg-[#15122f]/80 py-2.5 pl-11 pr-10 text-sm text-white placeholder-white/40 outline-none transition-all hover:border-white/30 focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/40'
                                />
                                <AnimatePresence>
                                    {query && (
                                        <motion.button
                                            type='button'
                                            onClick={() => setQuery('')}
                                            aria-label='Clear search'
                                            initial={{ scale: 0, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={{ scale: 0, opacity: 0 }}
                                            whileHover={reduce ? undefined : { rotate: 90, scale: 1.15 }}
                                            className='absolute right-3 top-1/2 z-10 -translate-y-1/2 cursor-pointer rounded-full bg-white/10 p-1 text-white/70 hover:text-white'
                                        >
                                            <XIcon size={12} />
                                        </motion.button>
                                    )}
                                </AnimatePresence>
                            </div>
                        </motion.div>

                        {/* Filter tiles */}
                        <motion.div variants={topVariants} className='relative grid grid-cols-3 gap-2 px-4 pt-3 pb-1'>
                            {FILTERS.map(({ id, label, Icon, color, glow }) => {
                                const active = filter === id
                                return (
                                    <motion.button
                                        key={id}
                                        type='button'
                                        onClick={() => setFilter(id)}
                                        aria-pressed={active}
                                        initial='rest'
                                        whileHover='hover'
                                        whileTap={{ scale: 0.95 }}
                                        transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                                        className='group/tile relative flex cursor-pointer flex-col items-start gap-1.5 overflow-hidden rounded-2xl border px-3 py-2.5 text-left outline-none transition-[border-color,background-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white/60'
                                        style={{
                                            borderColor: active ? `rgba(${glow},0.65)` : 'rgba(255,255,255,0.1)',
                                            backgroundColor: active ? `rgba(${glow},0.16)` : 'rgba(255,255,255,0.05)',
                                            boxShadow: active ? `0 10px 24px -10px rgba(${glow},0.7)` : undefined,
                                        }}
                                    >
                                        <span className='flex items-center gap-1.5 text-[11px] font-semibold text-white/70'>
                                            <motion.span
                                                variants={{ rest: { rotate: 0, scale: 1 }, hover: reduce ? {} : { rotate: [0, -14, 14, 0], scale: 1.15, transition: { duration: 0.45 } } }}
                                                className='flex'
                                            >
                                                <Icon size={13} style={{ color }} />
                                            </motion.span>
                                            {label}
                                        </span>
                                        <span className='relative inline-flex h-6 overflow-hidden text-xl font-bold leading-none tabular-nums text-white'>
                                            <AnimatePresence mode='popLayout' initial={false}>
                                                <motion.span
                                                    key={counts[id]}
                                                    initial={{ y: reduce ? 0 : 16, opacity: 0 }}
                                                    animate={{ y: 0, opacity: 1 }}
                                                    exit={{ y: reduce ? 0 : -16, opacity: 0 }}
                                                    transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                                                    className='inline-block'
                                                >
                                                    {counts[id]}
                                                </motion.span>
                                            </AnimatePresence>
                                        </span>
                                        {active && (
                                            <motion.span
                                                layoutId='filter-underline'
                                                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                                                className='absolute inset-x-3 bottom-0 h-0.5 rounded-full'
                                                style={{ backgroundColor: color }}
                                            />
                                        )}
                                    </motion.button>
                                )
                            })}
                        </motion.div>
                    </motion.div>

                    {/* "x of y" result chip appears only while filtering */}
                    <AnimatePresence initial={false}>
                        {isFiltering && (
                            <motion.div
                                key='result-count'
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.25, ease }}
                                className='relative overflow-hidden px-4'
                            >
                                <div className='flex items-center justify-between pt-2 text-[11px] font-medium text-white/60'>
                                    <span>
                                        Showing <span className='font-bold tabular-nums text-[#a78bfa]'>{visible.length}</span> of {allParticipants.length}
                                    </span>
                                    <button
                                        type='button'
                                        onClick={clearFilters}
                                        className='cursor-pointer rounded-full px-2 py-0.5 font-semibold text-[#a78bfa] outline-none transition-colors hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60'
                                    >
                                        Reset
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* List */}
                    <motion.div
                        variants={listVariants}
                        initial='hidden'
                        animate='show'
                        className='relative flex-1 p-4 overflow-y-auto space-y-3 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.15)_transparent]'
                    >
                        <AnimatePresence initial={false} mode='popLayout'>
                            {visible.map((p) => {

                                const isHost = meetingHostId && p.userId === meetingHostId
                                const displayName = p.isLocal ? p.userName.replace(/\s*\(You\)$/, '') : p.userName
                                const accent = pickAccent(p)

                                return (
                                    <motion.div
                                        key={p.socketId}
                                        layout={!reduce}
                                        variants={rowVariants}
                                        exit={{ opacity: 0, scale: reduce ? 1 : 0.9, x: reduce ? 0 : 30 }}
                                        whileHover={reduce ? undefined : { y: -3, scale: 1.015 }}
                                        whileTap={reduce ? undefined : { scale: 0.99 }}
                                        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                                    >
                                        <ParticipantRow
                                            p={p}
                                            accent={accent}
                                            isHost={isHost}
                                            displayName={displayName}
                                            expanded={expandedId === p.socketId}
                                            onToggle={() => setExpandedId((cur) => (cur === p.socketId ? null : p.socketId))}
                                            reduce={reduce}
                                        />
                                    </motion.div>
                                )

                            })}
                        </AnimatePresence>

                        {/* nothing matches */}
                        {visible.length === 0 && (
                            <motion.div
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                className='flex flex-col items-center gap-3 py-10 text-center'
                            >
                                <motion.span
                                    animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, 6, 0] }}
                                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                    className='flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-[#302b63]/80 text-[#a78bfa] shadow-xl shadow-[#8b5cf6]/30'
                                >
                                    <SearchXIcon size={26} />
                                </motion.span>
                                <p className='text-sm font-medium text-white/80'>No participants found</p>
                                <motion.button
                                    type='button'
                                    onClick={clearFilters}
                                    whileHover={reduce ? undefined : { y: -2, scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                                    className='cursor-pointer rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white outline-none hover:bg-[#8b5cf6]/30 focus-visible:ring-2 focus-visible:ring-white/60'
                                >
                                    Clear filters
                                </motion.button>
                            </motion.div>
                        )}
                    </motion.div>

                </motion.aside>
            )}
        </AnimatePresence>
    )
}

export default ParticipantsList