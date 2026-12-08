import React from 'react'
import {
  VideoIcon,
  ShieldCheckIcon,
  CalendarDaysIcon,
  GaugeIcon,
  SparklesIcon,
  KeyboardIcon,
} from 'lucide-react'
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
} from 'framer-motion'

/* ---------- motion variants ---------- */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

/* push a layer toward the viewer (only visible inside a preserve-3d parent) */
const depth = (z) => ({ transform: `translateZ(${z}px)` })

/* =========================================================
   FEATURE CARD (3D)
   - perspective tilt follows the cursor (springy)
   - violet spotlight + glare follow the cursor
   - icon, text and visual sit on different depth layers (parallax)

   NOTE: overflow-hidden and backdrop-blur flatten 3D children,
   so they live on a separate background layer, not on the tilting
   element itself.
========================================================= */

const MAX_TILT = 12 // degrees

const FeatureCard = ({ reduce, className = '', wide = false, icon: Icon, title, text, children }) => {
  const mx = useMotionValue(50)
  const my = useMotionValue(50)
  const spotlight = useMotionTemplate`radial-gradient(340px circle at ${mx}% ${my}%, rgba(139,92,246,0.22), transparent 60%)`
  const glare = useMotionTemplate`radial-gradient(220px circle at ${mx}% ${my}%, rgba(255,255,255,0.10), transparent 70%)`

  const rx = useSpring(0, { stiffness: 220, damping: 18, mass: 0.6 })
  const ry = useSpring(0, { stiffness: 220, damping: 18, mass: 0.6 })

  const onMove = (e) => {
    if (reduce) return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    mx.set(px * 100)
    my.set(py * 100)
    ry.set((px - 0.5) * 2 * MAX_TILT)
    rx.set(-(py - 0.5) * 2 * MAX_TILT)
  }

  const onLeave = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.div variants={item} className={`[perspective:1100px] ${className}`}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        whileHover={reduce ? undefined : { scale: 1.03 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
        className='group relative h-full rounded-[2rem] shadow-xl shadow-[#8b5cf6]/10 transition-shadow duration-300 hover:shadow-2xl hover:shadow-[#8b5cf6]/30'
      >
        {/* glass surface (clipped + blurred, kept off the 3D element) */}
        <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-xl transition-colors duration-300 group-hover:border-[#8b5cf6]/60'>
          <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
          <motion.div
            className='absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100'
            style={{ backgroundImage: spotlight }}
          />
          <motion.div
            className='absolute inset-0 opacity-0 mix-blend-overlay transition-opacity duration-300 group-hover:opacity-100'
            style={{ backgroundImage: glare }}
          />
        </div>

        {/* content, floating above the surface */}
        <div
          className={`relative flex h-full gap-6 p-6 ${wide ? 'flex-col md:flex-row' : 'flex-col'}`}
          style={reduce ? undefined : { transformStyle: 'preserve-3d' }}
        >
          {children && (
            <div className={wide ? 'md:w-[45%]' : ''} style={reduce ? undefined : depth(45)}>
              {children}
            </div>
          )}

          <div className='flex flex-col justify-center' style={reduce ? undefined : { transformStyle: 'preserve-3d' }}>
            <motion.div
              whileHover={reduce ? undefined : { rotate: 12, scale: 1.1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 14 }}
              style={reduce ? undefined : depth(65)}
              className='mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#302b63]/80 text-[#a78bfa] shadow-lg shadow-[#8b5cf6]/30'
            >
              <Icon size={22} />
            </motion.div>
            <h3 className='text-lg font-semibold text-white' style={reduce ? undefined : depth(40)}>
              {title}
            </h3>
            <p className='mt-2.5 text-sm leading-relaxed text-white/70' style={reduce ? undefined : depth(22)}>
              {text}
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

/* =========================================================
   MINI VISUALS
========================================================= */

/* participants grid with one active speaker + meeting code */
const MeetingVisual = ({ reduce }) => {
  const people = ['A', 'J', 'M', 'S']
  return (
    <div className='rounded-2xl border border-white/10 bg-[#0f0c29]/60 p-3'>
      <div className='grid grid-cols-2 gap-2'>
        {people.map((p, i) => (
          <motion.div
            key={p}
            animate={
              !reduce && i === 1
                ? { boxShadow: ['0 0 0 0 rgba(139,92,246,0)', '0 0 0 4px rgba(139,92,246,0.55)', '0 0 0 0 rgba(139,92,246,0)'] }
                : undefined
            }
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className='flex aspect-video items-center justify-center rounded-xl border border-white/10 bg-gradient-to-br from-[#302b63] to-[#24243e] text-lg font-semibold text-[#a78bfa]'
          >
            {p}
          </motion.div>
        ))}
      </div>
      <div className='mt-3 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-white/70'>
        <KeyboardIcon size={14} className='text-[#a78bfa]' />
        <span className='font-mono tracking-wider text-white'>ABC-DEF-GHI</span>
      </div>
    </div>
  )
}

/* usage bar that fills when it scrolls into view */
const UsageVisual = () => (
  <div className='mt-1 rounded-2xl border border-white/10 bg-white/[0.06] px-4 py-3'>
    <div className='flex items-center justify-between text-xs'>
      <span className='text-white/80'>Monthly Meetings</span>
      <span className='font-mono text-white/70'>6/10 Used</span>
    </div>
    <div className='mt-3 h-2 overflow-hidden rounded-full bg-white/10'>
      <motion.div
        className='h-full rounded-full bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1]'
        initial={{ width: 0 }}
        whileInView={{ width: '60%' }}
        viewport={{ once: true }}
        transition={{ delay: 0.4, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  </div>
)

/* week strip with a highlighted day and an upcoming call */
const ScheduleVisual = ({ reduce }) => {
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
  return (
    <div className='rounded-2xl border border-white/10 bg-[#0f0c29]/60 p-3'>
      <div className='grid grid-cols-7 gap-1.5'>
        {days.map((d, i) => (
          <motion.div
            key={i}
            whileHover={reduce ? undefined : { y: -3 }}
            animate={i === 3 && !reduce ? { scale: [1, 1.08, 1] } : undefined}
            transition={{ duration: 2.4, repeat: i === 3 ? Infinity : 0, ease: 'easeInOut' }}
            className={`flex aspect-square items-center justify-center rounded-xl text-xs font-semibold ${
              i === 3
                ? 'bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white shadow-md shadow-[#8b5cf6]/40'
                : 'border border-white/10 bg-white/[0.06] text-white/70'
            }`}
          >
            {d}
          </motion.div>
        ))}
      </div>
      <div className='mt-3 flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs text-white/70'>
        <VideoIcon size={14} className='text-[#a78bfa]' />
        <span className='text-white'>Team sync</span>
        <span className='ml-auto font-mono'>10:30 AM</span>
      </div>
    </div>
  )
}

/* =========================================================
   FEATURES
========================================================= */

const Features = () => {
  const reduce = useReducedMotion()

  return (
    /* GAP FIX: top padding cut from py-16/md:py-24 to pt-4/md:pt-6.
       The negative top margin pulls the section up into the hero's bottom
       spacing; tweak -mt-* if you want it tighter or looser. */
    <section className='relative mx-auto -mt-8 w-full max-w-7xl px-6 pb-16 pt-4 md:-mt-14 md:px-12 md:pb-24 md:pt-6'>
      {/* Ambient glows */}
      <div className='pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-[#8b5cf6]/20 blur-[140px]' />
      <div className='pointer-events-none absolute bottom-1/4 right-0 h-72 w-72 rounded-full bg-[#6366f1]/15 blur-[150px]' />

      <motion.div
        className='relative'
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.15 }}
      >
        {/* Header */}
        <div className='mb-10 flex flex-col items-center text-center'>
          <motion.div
            variants={item}
            whileHover={reduce ? undefined : { scale: 1.05, y: -2 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className='inline-flex cursor-default items-center gap-3 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-base font-semibold text-white/90 backdrop-blur'
          >
            <motion.span
              animate={reduce ? undefined : { rotate: [0, -10, 10, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
              className='flex'
            >
              <SparklesIcon size={20} className='text-[#a78bfa]' />
            </motion.span>
            Features
          </motion.div>

          <motion.h2
            variants={item}
            className='mt-6 text-3xl font-semibold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl'
          >
            Everything You Need
            <span className='mt-1 block bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-transparent'>
              To Meet With Confidence.
            </span>
          </motion.h2>

          <motion.p variants={item} className='mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg'>
            Start a call in one click, share a code, and keep every conversation private and organised.
          </motion.p>
        </div>

        {/* Bento grid (each card brings its own perspective) */}
        <div className='flex flex-col gap-5'>
          <div className='flex flex-col gap-5 md:flex-row'>
            <FeatureCard
              reduce={reduce}
              wide
              className='md:w-[60%]'
              icon={VideoIcon}
              title='Instant Meetings'
              text='Start a meeting with one click and get a unique code to share. Anyone with the code can join in seconds, with no setup in between.'
            >
              <MeetingVisual reduce={reduce} />
            </FeatureCard>

            <FeatureCard
              reduce={reduce}
              className='md:w-[40%]'
              icon={ShieldCheckIcon}
              title='Private by Design'
              text='Every room gets its own meeting code, so only the people you share it with can join your conversation.'
            />
          </div>

          <div className='flex flex-col gap-5 md:flex-row'>
            <FeatureCard
              reduce={reduce}
              className='md:w-[40%]'
              icon={GaugeIcon}
              title='Know Your Usage'
              text='See your plan and monthly meeting count right on your dashboard, so there are no surprises.'
            >
              <UsageVisual />
            </FeatureCard>

            <FeatureCard
              reduce={reduce}
              wide
              className='md:w-[60%]'
              icon={CalendarDaysIcon}
              title='Schedule Your Next Call'
              text='Plan upcoming meetings ahead of time and keep your whole week in one place, so every call starts on time.'
            >
              <ScheduleVisual reduce={reduce} />
            </FeatureCard>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default Features
