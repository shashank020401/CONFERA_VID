import React, { useRef, useEffect, useState } from 'react'
import {
    UserIcon,
    VideoIcon,
    VideoOffIcon,
    MicIcon,
    MicOffIcon,
    SparklesIcon,
} from 'lucide-react'
import {
    motion,
    AnimatePresence,
    useReducedMotion,
    useMotionValue,
    useSpring,
    useTransform,
    useMotionTemplate,
} from 'framer-motion'

// translateZ helper for plain divs (motion elements use style={{ z }})
const z = (px) => ({ transform: `translateZ(${px}px)` })

/* ---------- avatar colours (camera-off): local = violet, others by name ---------- */
const AVATARS = [
    { from: '#8b5cf6', to: '#6366f1', glow: '139,92,246' },
    { from: '#06b6d4', to: '#3b82f6', glow: '6,182,212' },
    { from: '#10b981', to: '#14b8a6', glow: '16,185,129' },
    { from: '#f59e0b', to: '#f97316', glow: '245,158,11' },
    { from: '#ec4899', to: '#f43f5e', glow: '236,72,153' },
    { from: '#0ea5e9', to: '#8b5cf6', glow: '14,165,233' },
]

const pickAvatar = (name, isLocal) => {
    if (isLocal) return AVATARS[0]
    let sum = 0
    const s = String(name || '')
    for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i)
    return AVATARS[1 + (sum % (AVATARS.length - 1))]
}

/* =========================================================
   SPEAKING DETECTION
   One shared AudioContext (browsers cap how many you can open),
   an analyser per tile. Updates a motion value every frame
   without re-rendering, and flips `speaking` only on change.
========================================================= */
let sharedCtx = null
const getCtx = () => {
    const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
    if (!AC) return null
    if (!sharedCtx || sharedCtx.state === 'closed') sharedCtx = new AC()
    return sharedCtx
}

const useAudioLevel = (stream, enabled, level) => {
    const [speaking, setSpeaking] = useState(false)

    useEffect(() => {
        if (!stream || !enabled || stream.getAudioTracks().length === 0) {
            level.set(0)
            setSpeaking(false)
            return
        }

        let raf
        let active = true
        let isSpeaking = false
        let source
        let analyser

        try {
            const ctx = getCtx()
            if (!ctx) return
            ctx.resume?.().catch(() => { })

            analyser = ctx.createAnalyser()
            analyser.fftSize = 256
            analyser.smoothingTimeConstant = 0.8
            source = ctx.createMediaStreamSource(stream)
            source.connect(analyser) // not connected to destination, so nothing is played twice

            const data = new Uint8Array(analyser.frequencyBinCount)

            const tick = () => {
                if (!active) return
                analyser.getByteFrequencyData(data)
                let sum = 0
                for (let i = 0; i < data.length; i++) sum += data[i]
                const v = Math.min(1, (sum / data.length / 255) * 3.2)
                level.set(v)

                // hysteresis so the indicator doesn't flicker
                const next = isSpeaking ? v > 0.08 : v > 0.14
                if (next !== isSpeaking) {
                    isSpeaking = next
                    setSpeaking(next)
                }
                raf = requestAnimationFrame(tick)
            }
            tick()
        } catch (err) {
            // audio analysis is a nice-to-have; the tile still works without it
        }

        return () => {
            active = false
            cancelAnimationFrame(raf)
            try { source?.disconnect() } catch (err) { /* noop */ }
            level.set(0)
            setSpeaking(false)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [stream, enabled])

    return speaking
}

/* one bar of the little equalizer, height driven by the live audio level */
const EqBar = ({ level, boost, reduce }) => {
    const scaleY = useTransform(level, (v) => 0.25 + Math.min(1, v * boost) * 0.75)
    return (
        <motion.span
            style={reduce ? { scaleY: 0.6 } : { scaleY }}
            className='block h-3 w-[3px] origin-bottom rounded-full bg-emerald-400'
        />
    )
}

const VideoTitle = ({ stream, name, isLocal = false, audioEnabled = true, videoEnabled = true, index = 0, animateEntrance = true }) => {

    const videoRef = useRef(null)
    const wrapRef = useRef(null)
    const reduce = useReducedMotion()
    const avatar = pickAvatar(name, isLocal)

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream
        }
    }, [stream])

    /* ---------- live audio level + speaking state ---------- */
    const level = useMotionValue(0)
    const speaking = useAudioLevel(stream, audioEnabled, level)
    const speakGlow = useTransform(level, (v) => `0 0 ${12 + v * 34}px rgba(52,211,153,${0.25 + v * 0.5})`)

    /* ---------- 3D tilt (follows the cursor) ---------- */
    const px = useMotionValue(0.5)
    const py = useMotionValue(0.5)
    const sx = useSpring(px, { stiffness: 160, damping: 18 })
    const sy = useSpring(py, { stiffness: 160, damping: 18 })

    const rotateY = useTransform(sx, [0, 1], [-9, 9])
    const rotateX = useTransform(sy, [0, 1], [9, -9])

    const gx = useTransform(sx, (v) => `${v * 100}%`)
    const gy = useTransform(sy, (v) => `${v * 100}%`)
    const glare = useMotionTemplate`radial-gradient(360px circle at ${gx} ${gy}, rgba(255,255,255,0.14), transparent 45%)`

    const onMove = (e) => {
        if (reduce || !wrapRef.current) return
        const r = wrapRef.current.getBoundingClientRect()
        px.set((e.clientX - r.left) / r.width)
        py.set((e.clientY - r.top) / r.height)
    }

    const onLeave = () => {
        px.set(0.5)
        py.set(0.5)
    }

    /* status chip look */
    const chipOn = 'border-white/15 bg-[#302b63]/80 text-[#a78bfa] shadow-[#8b5cf6]/30'
    const chipOff = 'border-rose-400/40 bg-rose-500/20 text-rose-300 shadow-rose-500/30'
    const chipSpeaking = 'border-emerald-400/50 bg-emerald-500/20 text-emerald-300 shadow-emerald-500/40'
    const chipBase = 'flex h-9 w-9 items-center justify-center rounded-xl border shadow-lg backdrop-blur transition-colors duration-300'

    const micClass = !audioEnabled ? chipOff : speaking ? chipSpeaking : chipOn

    return (
        <motion.div
            ref={wrapRef}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
            // set animateEntrance={false} if the parent (VideoGrid) already animates tiles in
            initial={animateEntrance ? { opacity: 0, y: reduce ? 0 : 40, scale: reduce ? 1 : 0.9, rotateX: reduce ? 0 : -18 } : false}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            transition={{ type: 'spring', stiffness: 120, damping: 18, delay: animateEntrance ? index * 0.08 : 0 }}
            style={{ perspective: 1200, transformPerspective: 1200 }}
            className='group relative w-full h-full min-h-50'
        >
            {/* tilting 3D stage */}
            <motion.div
                whileHover={reduce ? undefined : { scale: 1.025 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className='relative h-full w-full'
            >

                {/* Card face */}
                <div
                    className={`absolute inset-0 overflow-hidden rounded-2xl border bg-[#0f0c29] shadow-lg transition-[border-color,box-shadow] duration-300 group-hover:border-[#8b5cf6]/60 group-hover:shadow-xl group-hover:shadow-[#8b5cf6]/30 ${isLocal ? 'border-[#8b5cf6]/50 shadow-[#8b5cf6]/25' : 'border-white/10 shadow-[#8b5cf6]/10'}`}
                >
                    {/* top glow line */}
                    <div className='pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100' />

                    {/* Video Element (fades in once frames arrive) */}
                    <video ref={videoRef} autoPlay playsInline muted={isLocal}
                        className={`h-full w-full object-cover transition-opacity duration-500 ${videoEnabled ? 'opacity-100' : 'opacity-0 pointer-events-none absolute'} ${isLocal ? '-scale-x-100' : ''}`} />

                    {/* connecting shimmer while there is no stream yet */}
                    <AnimatePresence>
                        {!stream && (
                            <motion.div
                                key='connecting'
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.4 }}
                                className='pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden bg-[#0f0c29]/60'
                            >
                                {!reduce && (
                                    <motion.span
                                        className='absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent'
                                        animate={{ x: ['-150%', '450%'] }}
                                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                                    />
                                )}
                                <span className='relative flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-white/70 backdrop-blur'>
                                    <motion.span
                                        animate={reduce ? undefined : { rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        className='block size-3 rounded-full border-2 border-white/20 border-t-[#a78bfa]'
                                    />
                                    Connecting…
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Camera off backdrop */}
                    <AnimatePresence>
                        {!videoEnabled && (
                            <motion.div
                                key='cam-off-bg'
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.4 }}
                                className='pointer-events-none absolute inset-0'
                            >
                                <div className='absolute inset-0 bg-gradient-to-br from-[#0f0c29] via-[#302b63]/40 to-[#24243e]' />
                                <div
                                    className='absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl'
                                    style={{ backgroundColor: `rgba(${avatar.glow},0.25)` }}
                                />
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* readability vignette behind the name */}
                    <div className='pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/40 to-transparent' />

                    {/* cursor glare */}
                    <motion.div
                        className='pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100'
                        style={{ backgroundImage: glare }}
                    />
                </div>

                {/* speaking ring: lights up and breathes with the voice level */}
                <motion.span
                    aria-hidden
                    initial={false}
                    animate={{ opacity: speaking ? 1 : 0 }}
                    transition={{ duration: 0.25 }}
                    style={reduce ? { boxShadow: '0 0 20px rgba(52,211,153,0.4)' } : { boxShadow: speakGlow }}
                    className='pointer-events-none absolute inset-0 rounded-2xl border-2 border-emerald-400/70'
                />

                {/* Camera off avatar (floats in front of the card) */}
                <AnimatePresence>
                    {!videoEnabled && (
                        <motion.div
                            key='cam-off-avatar'
                            initial={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: reduce ? 1 : 0.8 }}
                            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                            style={{ z: 60 }}
                            className='pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3'
                        >
                            <motion.div
                                animate={reduce ? undefined : { y: [0, -8, 0] }}
                                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                                className='relative'
                            >
                                {/* idle ping, replaced by green voice rings while talking */}
                                {!reduce && !speaking && (
                                    <span className='absolute inset-0 animate-ping rounded-full' style={{ backgroundColor: `rgba(${avatar.glow},0.3)` }} />
                                )}
                                {!reduce && speaking && [0, 1].map((i) => (
                                    <motion.span
                                        key={i}
                                        className='absolute inset-0 rounded-full border-2 border-emerald-400/70'
                                        animate={{ scale: [1, 1.7], opacity: [0.7, 0] }}
                                        transition={{ duration: 1.3, repeat: Infinity, delay: i * 0.55, ease: 'easeOut' }}
                                    />
                                ))}
                                {!reduce && <span className='absolute -inset-2 animate-[spin_12s_linear_infinite] rounded-full border border-dashed border-white/40' />}
                                <div
                                    className='relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-white/20 text-2xl font-bold uppercase text-white'
                                    style={{
                                        backgroundImage: `linear-gradient(135deg, ${avatar.from}, ${avatar.to})`,
                                        boxShadow: `0 10px 28px -6px rgba(${avatar.glow},0.6)`,
                                    }}
                                >
                                    {name ? name.charAt(0) : <UserIcon className='h-8 w-8' />}
                                </div>
                            </motion.div>

                            <span className='flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur'>
                                <VideoOffIcon className='h-3.5 w-3.5 text-rose-400' />
                                Camera Off
                            </span>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Status chips: camera + mic, floating above the card */}
                <motion.div
                    style={{ z: 90 }}
                    animate={reduce ? undefined : { y: [0, -5, 0] }}
                    transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
                    className='absolute right-3 top-3 flex gap-2'
                >
                    <motion.span
                        key={`cam-${videoEnabled}`}
                        initial={{ scale: 0, rotate: -90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        whileHover={reduce ? undefined : { scale: 1.15, y: -2 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                        className={`${chipBase} ${videoEnabled ? chipOn : chipOff}`}
                    >
                        {videoEnabled ? <VideoIcon size={16} /> : <VideoOffIcon size={16} />}
                    </motion.span>

                    <motion.span
                        key={`mic-${audioEnabled}`}
                        initial={{ scale: 0, rotate: 90 }}
                        animate={{ scale: 1, rotate: 0 }}
                        whileHover={reduce ? undefined : { scale: 1.15, y: -2 }}
                        transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                        className={`${chipBase} ${micClass}`}
                    >
                        {audioEnabled ? <MicIcon size={16} /> : <MicOffIcon size={16} />}
                    </motion.span>
                </motion.div>

                {/* Name bar */}
                <motion.div
                    initial={animateEntrance ? { opacity: 0, y: reduce ? 0 : 12 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 22, delay: animateEntrance ? 0.3 + index * 0.08 : 0 }}
                    className='pointer-events-none absolute bottom-3 left-3 right-3 flex items-center'
                    style={z(50)}
                >
                    <div className='flex max-w-full items-center gap-2 rounded-xl border border-white/15 bg-[#0f0c29]/70 px-3 py-1.5 text-xs font-medium text-white shadow-lg shadow-[#8b5cf6]/20 backdrop-blur-xl transition-colors duration-300 group-hover:border-[#8b5cf6]/50'>
                        <UserIcon size={13} className='shrink-0 text-[#a78bfa]' />
                        <span className='truncate'>{name}</span>

                        {/* live equalizer, only while this person is talking */}
                        <AnimatePresence initial={false}>
                            {speaking && (
                                <motion.span
                                    key='eq'
                                    initial={{ opacity: 0, width: 0 }}
                                    animate={{ opacity: 1, width: 'auto' }}
                                    exit={{ opacity: 0, width: 0 }}
                                    transition={{ duration: 0.2 }}
                                    className='flex shrink-0 items-end gap-[3px] overflow-hidden'
                                    aria-label='Speaking'
                                >
                                    <EqBar level={level} boost={1.1} reduce={reduce} />
                                    <EqBar level={level} boost={1.8} reduce={reduce} />
                                    <EqBar level={level} boost={1.4} reduce={reduce} />
                                    <EqBar level={level} boost={2.2} reduce={reduce} />
                                </motion.span>
                            )}
                        </AnimatePresence>

                        {isLocal && (
                            <span className='flex shrink-0 items-center gap-1 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-2 py-0.5 text-[10px] font-semibold shadow-md shadow-[#8b5cf6]/40'>
                                <SparklesIcon size={10} />
                                You
                            </span>
                        )}
                    </div>
                </motion.div>

            </motion.div>
        </motion.div>
    )
}

export default VideoTitle