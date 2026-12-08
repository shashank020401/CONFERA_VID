import React from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { UsersIcon } from 'lucide-react'
import VideoTitle from './VideoTitle'

const SPRING = { type: 'spring', stiffness: 220, damping: 24 }

/* each tile gets its own accent colour for the hover ring (cycles by position) */
const TILE_ACCENTS = [
    { color: '#8b5cf6', glow: '139,92,246' },   // violet
    { color: '#22d3ee', glow: '34,211,238' },   // cyan
    { color: '#34d399', glow: '52,211,153' },   // emerald
    { color: '#fbbf24', glow: '251,191,36' },   // amber
    { color: '#f472b6', glow: '244,114,182' },  // pink
    { color: '#60a5fa', glow: '96,165,250' },   // sky
]

/* =========================================================
   TILE FRAME
   - springs in (scale + fade + lift) with a small stagger
   - lifts on hover, with a coloured ring + glow around the tile
   - springs out when the person leaves
========================================================= */
const TileFrame = ({ index, reduce, children }) => {
    const a = TILE_ACCENTS[index % TILE_ACCENTS.length]

    return (
        <motion.div
            layout={!reduce}
            initial={{ opacity: 0, scale: reduce ? 1 : 0.85, y: reduce ? 0 : 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: reduce ? 1 : 0.85 }}
            whileHover={reduce ? undefined : { y: -4, scale: 1.012 }}
            transition={{
                layout: SPRING,
                default: { ...SPRING, delay: reduce ? 0 : Math.min(index, 8) * 0.07 },
            }}
            className='group/tile relative h-full w-full min-h-0'
        >
            {/* soft coloured glow behind the tile */}
            <span
                aria-hidden
                className='pointer-events-none absolute -inset-1 rounded-[1.75rem] opacity-0 blur-xl transition-opacity duration-500 group-hover/tile:opacity-60'
                style={{ backgroundColor: `rgba(${a.glow},0.55)` }}
            />

            {children}

            {/* ring + corner sheen on top of the video (never blocks clicks) */}
            <span
                aria-hidden
                className='pointer-events-none absolute inset-0 rounded-2xl opacity-0 ring-2 transition-opacity duration-300 group-hover/tile:opacity-100'
                style={{ '--tw-ring-color': `rgba(${a.glow},0.7)`, boxShadow: `0 18px 40px -16px rgba(${a.glow},0.7)` }}
            />
            <span
                aria-hidden
                className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl'
            >
                <span className='absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent opacity-0 transition-all duration-700 group-hover/tile:left-[110%] group-hover/tile:opacity-100' />
            </span>
        </motion.div>
    )
}

/* three bouncing dots */
const Dots = ({ reduce }) => (
    <span className='flex items-center gap-1'>
        {[0, 1, 2].map((i) => (
            <motion.span
                key={i}
                animate={reduce ? { opacity: 0.7 } : { y: [0, -3, 0], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
                className='block size-1 rounded-full bg-[#c4b5fd]'
            />
        ))}
    </span>
)

const VideoGrid = ({ localStream, localUser, remoteUsers, audioEnabled, videoEnabled }) => {

    const reduce = useReducedMotion()
    const totalParticipants = 1 + remoteUsers.length

    // Determine Grid Columns Dynamically
    const getGridClass = () => {
        if (totalParticipants === 1) return 'grid-cols-1 max-w-4xl'
        if (totalParticipants === 2) return 'grid-cols-1 md:grid-cols-2 max-w-5xl'
        if (totalParticipants <= 4) return 'grid-cols-1 md:grid-cols-2 max-w-5xl'
        if (totalParticipants <= 6) return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl'
        return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 max-w-7xl'
    }

    return (
        <div className='relative flex-1 min-h-0 min-w-0 w-full flex items-center justify-center p-4 overflow-hidden'>

            {/* Ambient glows (drift slowly) */}
            <motion.div
                animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 24, 0], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
                className='pointer-events-none absolute left-1/4 top-1/4 h-72 w-72 rounded-full bg-[#8b5cf6]/15 blur-[140px]'
            />
            <motion.div
                animate={reduce ? undefined : { x: [0, -36, 0], y: [0, -28, 0], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
                className='pointer-events-none absolute right-1/4 bottom-1/4 h-72 w-72 rounded-full bg-[#6366f1]/15 blur-[150px]'
            />
            <motion.div
                animate={reduce ? undefined : { x: [0, 30, 0], y: [0, -20, 0] }}
                transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
                className='pointer-events-none absolute right-1/3 top-10 h-56 w-56 rounded-full bg-[#06b6d4]/10 blur-[130px]'
            />

            {/* participant count pill */}
            <motion.div
                initial={{ opacity: 0, y: reduce ? 0 : -14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 240, damping: 22, delay: 0.3 }}
                className='pointer-events-none absolute left-1/2 top-3 z-10 -translate-x-1/2'
            >
                <span className='flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0f0c29]/70 px-3 py-1 text-[11px] font-semibold text-white/80 shadow-lg shadow-[#8b5cf6]/20 backdrop-blur-xl'>
                    <UsersIcon size={12} className='text-[#a78bfa]' />
                    <span className='relative inline-flex h-4 overflow-hidden tabular-nums'>
                        <AnimatePresence mode='popLayout' initial={false}>
                            <motion.span
                                key={totalParticipants}
                                initial={{ y: reduce ? 0 : 12, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: reduce ? 0 : -12, opacity: 0 }}
                                transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                                className='inline-block leading-4'
                            >
                                {totalParticipants}
                            </motion.span>
                        </AnimatePresence>
                    </span>
                    in this meeting
                </span>
            </motion.div>

            <motion.div
                layout={!reduce}
                transition={SPRING}
                className={`relative w-full h-full min-h-0 grid gap-6 auto-rows-[minmax(0,1fr)] content-center ${getGridClass()}`}
            >

                {/* Local User Title */}
                <TileFrame key='local' index={0} reduce={reduce}>
                    <VideoTitle stream={localStream}
                        name={localUser?.name || 'You'}
                        isLocal={true}
                        index={0}
                        audioEnabled={audioEnabled}
                        videoEnabled={videoEnabled} />
                </TileFrame>

                {/* Remote Users Titles */}
                <AnimatePresence mode='popLayout'>
                    {remoteUsers.map((remote, i) => (
                        <TileFrame key={remote.socketId} index={i + 1} reduce={reduce}>
                            <VideoTitle
                                stream={remote.stream}
                                name={remote.userName}
                                isLocal={false}
                                index={i + 1}
                                audioEnabled={remote.audioEnabled}
                                videoEnabled={remote.videoEnabled} />
                        </TileFrame>
                    ))}
                </AnimatePresence>

            </motion.div>

            {/* friendly hint while you're alone in the room */}
            <AnimatePresence>
                {remoteUsers.length === 0 && (
                    <motion.div
                        key='waiting'
                        initial={{ opacity: 0, y: reduce ? 0 : 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reduce ? 0 : 16 }}
                        transition={{ type: 'spring', stiffness: 240, damping: 22, delay: 0.6 }}
                        className='pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2'
                    >
                        <span className='flex items-center gap-2 rounded-full border border-white/15 bg-[#0f0c29]/70 px-3.5 py-1.5 text-xs font-medium text-white/80 shadow-lg shadow-[#8b5cf6]/20 backdrop-blur-xl'>
                            Waiting for others to join
                            <Dots reduce={reduce} />
                        </span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

export default VideoGrid