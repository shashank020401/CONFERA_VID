import React, { useState, useEffect, useRef } from 'react'
import {
  ShieldCheckIcon,
  PlusIcon,
  KeyboardIcon,
  ArrowRightIcon,
  VideoIcon,
  CalendarDaysIcon,
  MailIcon,
  SparklesIcon,
} from 'lucide-react'
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from 'framer-motion'
import { dummyStats, dummyUser } from '../assets/assets'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import Features from '../components/Features.jsx'
import LogoMarquee from '../components/LogoMarquee.jsx'
import Ratings from '../components/Ratings.jsx'
import NewsLetter from '../components/NewsLetter.jsx'
import Testinomials from '../components/Testinomials.jsx'

/* ---------- motion variants ---------- */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

/* =========================================================
   3D TILT CARD (right column)
   - follows the mouse in 3D (rotateX / rotateY)
   - glare highlight follows the cursor
   - inner layers sit at different translateZ depths
========================================================= */

const z = (px) => ({ transform: `translateZ(${px}px)` })

const TiltCard = ({ reduce, userName, userEmail, stats, currentTime }) => {
  const ref = useRef(null)

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 160, damping: 18 })
  const sy = useSpring(py, { stiffness: 160, damping: 18 })

  const rotateY = useTransform(sx, [0, 1], [-14, 14])
  const rotateX = useTransform(sy, [0, 1], [14, -14])

  const gx = useTransform(sx, (v) => `${v * 100}%`)
  const gy = useTransform(sy, (v) => `${v * 100}%`)
  const glare = useMotionTemplate`radial-gradient(420px circle at ${gx} ${gy}, rgba(255,255,255,0.16), transparent 45%)`

  const onMove = (e) => {
    if (reduce || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }

  const onLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  /* ---------- clock ---------- */
  const timeParts = new Intl.DateTimeFormat([], {
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(currentTime)

  const seconds = currentTime.getSeconds()

  /* ---------- usage ---------- */
  const unlimited = stats && !stats.monthlyLimit
  const pct = stats?.monthlyLimit
    ? Math.min(100, (stats.monthlyCount / stats.monthlyLimit) * 100)
    : 100

  const isPremium = stats?.plan === 'premium'

  return (
    <motion.div
      className='w-full max-w-md'
      style={{ perspective: 1400 }}
      initial={{ opacity: 0, x: reduce ? 0 : 80, scale: 0.92 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      transition={{ delay: 0.4, type: 'spring', stiffness: 90, damping: 16 }}
    >
      {/* gentle floating */}
      <motion.div
        animate={reduce ? undefined : { y: [0, -12, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className='relative'
      >
        {/* tilting 3D stage */}
        <motion.div
          ref={ref}
          onMouseMove={onMove}
          onMouseLeave={onLeave}
          style={
            reduce
              ? undefined
              : { rotateX, rotateY, transformStyle: 'preserve-3d' }
          }
          className='relative'
        >
          {/* back plates for depth */}
          <div
            className='absolute inset-0 translate-x-4 translate-y-4 rounded-[2rem] border border-white/10 bg-white/[0.03]'
            style={z(-40)}
          />
          <div
            className='absolute inset-0 translate-x-8 translate-y-8 rounded-[2rem] border border-white/5 bg-white/[0.02]'
            style={z(-80)}
          />

          {/* card face */}
          <div
            className='absolute inset-0 overflow-hidden rounded-[2rem] border border-white/15 shadow-2xl shadow-[#8b5cf6]/25 backdrop-blur-xl'
            style={{
              backgroundImage:
                'linear-gradient(135deg, rgba(15,12,41,0.85) 0%, rgba(48,43,99,0.70) 50%, rgba(36,36,62,0.85) 100%)',
            }}
          >
            <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
            <motion.div className='absolute inset-0' style={{ backgroundImage: glare }} />
          </div>

          {/* floating glass chips */}
          <motion.div
            className='absolute -right-4 -top-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#302b63]/80 text-[#a78bfa] shadow-xl shadow-[#8b5cf6]/30 backdrop-blur'
            style={z(100)}
            animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, 6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <VideoIcon size={22} />
          </motion.div>

          <motion.div
            className='absolute -bottom-5 -left-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#302b63]/80 text-[#a78bfa] shadow-xl shadow-[#6366f1]/30 backdrop-blur'
            style={z(90)}
            animate={reduce ? undefined : { y: [0, 8, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <CalendarDaysIcon size={22} />
          </motion.div>

          {/* content layers */}
          <div className='relative space-y-6 p-8 text-center' style={{ transformStyle: 'preserve-3d' }}>

            {/* Greeting + clock */}
            <div className='space-y-1' style={z(60)}>
              <div className='mb-5 flex items-center justify-between'>
                <p className='text-left text-xl text-white/80'>
                  Hi, <span className='font-semibold text-white'>{userName}</span>
                </p>
                <motion.span
                  animate={reduce ? undefined : { rotate: [0, 15, -15, 0], scale: [1, 1.15, 1] }}
                  transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                  className='text-[#a78bfa]'
                >
                  <SparklesIcon size={20} />
                </motion.span>
              </div>

              <h2
                className='my-4 flex items-end justify-center gap-1 text-5xl font-semibold tracking-wide text-white tabular-nums xl:text-7xl'
                style={{ textShadow: '0 6px 30px rgba(139,92,246,0.55)' }}
              >
                {timeParts.map((part, i) => {
                  if (part.type === 'literal') {
                    return part.value.trim() === ':' ? (
                      <motion.span
                        key={i}
                        animate={reduce ? undefined : { opacity: [1, 0.2, 1] }}
                        transition={{ duration: 1, repeat: Infinity }}
                      >
                        :
                      </motion.span>
                    ) : null
                  }
                  if (part.type === 'dayPeriod') {
                    return (
                      <span key={i} className='mb-1 ml-2 text-lg font-medium text-[#a78bfa] xl:text-2xl'>
                        {part.value}
                      </span>
                    )
                  }
                  return <span key={i}>{part.value}</span>
                })}
              </h2>

              <p className='font-medium tracking-wider text-[#a78bfa]'>
                {currentTime.toLocaleDateString(undefined, {
                  weekday: 'long',
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </p>

              {/* seconds track */}
              <div className='mx-auto mt-4 h-1 w-3/4 overflow-hidden rounded-full bg-white/10'>
                <motion.div
                  className='h-full rounded-full bg-gradient-to-r from-[#a78bfa] to-[#6366f1]'
                  animate={{ width: `${((seconds + 1) / 60) * 100}%` }}
                  transition={{ duration: 1, ease: 'linear' }}
                />
              </div>
            </div>

            {/* Account */}
            <div className='border-t border-white/10 pt-4 text-sm text-white/70' style={z(35)}>
              <div className='flex items-center justify-between gap-3 py-5'>
                <p className='flex min-w-0 items-center gap-2 text-left'>
                  <MailIcon size={16} className='shrink-0 text-[#a78bfa]' />
                  <span className='truncate text-white'>{userEmail}</span>
                </p>

                <motion.span
                  whileHover={reduce ? undefined : { scale: 1.1, y: -2 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 16 }}
                  className={`shrink-0 cursor-default rounded-full px-4 py-1 text-xs font-semibold uppercase ${isPremium
                    ? 'bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white shadow-md shadow-[#8b5cf6]/40'
                    : 'border border-white/15 bg-white/10 text-white'
                    }`}
                >
                  {stats?.plan || 'Free'}
                </motion.span>
              </div>

              {stats && (
                <motion.div
                  whileHover={reduce ? undefined : { y: -3, borderColor: 'rgba(139,92,246,0.6)' }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className='w-full rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4'
                >
                  <div className='flex items-center justify-between text-sm'>
                    <span className='flex items-center gap-2 text-white/80'>
                      <VideoIcon size={15} className='text-[#a78bfa]' />
                      Monthly Meetings
                    </span>
                    <span className='font-mono text-xs text-white/70'>
                      {stats.monthlyLimit
                        ? `${stats.monthlyCount}/${stats.monthlyLimit} Used`
                        : `${stats.monthlyCount} Created (Unlimited)`}
                    </span>
                  </div>

                  <div className='relative mt-3 h-2 overflow-hidden rounded-full bg-white/10'>
                    <motion.div
                      className='h-full rounded-full bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1]'
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ delay: 0.9, duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                    />
                    {unlimited && !reduce && (
                      <motion.div
                        className='absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent'
                        animate={{ x: ['-100%', '300%'] }}
                        transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
                      />
                    )}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>

        {/* soft ground shadow that breathes with the float */}
        <motion.div
          className='pointer-events-none mx-auto mt-10 h-6 w-3/4 rounded-full bg-[#8b5cf6]/30 blur-2xl'
          animate={reduce ? undefined : { scaleX: [1, 0.85, 1], opacity: [0.6, 0.35, 0.6] }}
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>
    </motion.div>
  )
}

/* =========================================================
   DASHBOARD
========================================================= */

const Dashboard = () => {

  const user = dummyUser;
  const userName = user.fullName
  const userEmail = user.primaryEmailAddress.emailAddress
  const navigate = useNavigate()
  const location = useLocation()
  const reduce = useReducedMotion()

  const [isCreating, setIsCreating] = useState(false)
  const [currentTime, setCurrentTime] = useState(() => new Date())
  const stats = dummyStats

  const [joinId, setJoinId] = useState('')

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleCreateMeeting = () => {
    setIsCreating(true)
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    const seg = () => Array.from({ length: 3 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
    const newMeetingId = `${seg()}-${seg()}-${seg()}`

    setTimeout(() => {
      setIsCreating(false)
      toast.success('Meeting Created!')
      navigate(`/meeting/${newMeetingId}`)
    }, 400)
  }

  const handleJoinMeeting = (e) => {
    e.preventDefault()

    const cleanId = joinId.trim().toUpperCase()

    if (!/^[A-Z]{3}(?:-[A-Z]{3}){2}$/.test(cleanId)) {
      toast.error('Please enter a valid Meeting ID')
      return
    }

    navigate(`/meeting/${encodeURIComponent(cleanId)}`)
  }

  useEffect(() => {
    if (location.hash !== '#testimonials') return

    const testimonials = document.getElementById('testimonials')
    if (!testimonials) return

    testimonials.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'start',
    })
  }, [location.hash, location.key])

  return (
    <>
      {/* Hero */}
      <div className='relative flex-1 max-w-7xl w-full mx-auto px-6 md:px-12 pt-20 md:pt-24 pb-12 md:pb-16 flex flex-col justify-start'>

        {/* Ambient glows */}
        <div className='pointer-events-none absolute left-0 top-1/4 h-72 w-72 rounded-full bg-[#8b5cf6]/20 blur-[140px]' />
        <div className='pointer-events-none absolute right-0 bottom-1/4 h-72 w-72 rounded-full bg-[#6366f1]/15 blur-[150px]' />

        <div className='relative grid grid-cols-1 lg:grid-cols-12 gap-12 items-center'>

          {/* Left Col - Actions */}
          <motion.div
            className='lg:col-span-7 flex flex-col items-start text-left'
            variants={container}
            initial='hidden'
            animate='show'
          >

            {/* Badge */}
            <motion.div
              variants={item}
              whileHover={reduce ? undefined : { scale: 1.05, y: -2 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className='inline-flex cursor-default items-center gap-2.5 px-4 py-2 rounded-full border border-white/10 bg-white/5 backdrop-blur text-xs font-semibold text-white/90'
            >
              <motion.span
                animate={reduce ? undefined : { rotate: [0, -10, 10, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
                className='flex'
              >
                <ShieldCheckIcon size={16} className='text-[#a78bfa]' />
              </motion.span>
              Built for Private Conversations
            </motion.div>

            {/* Heading */}
            <motion.h1
              variants={item}
              className='mt-6 text-4xl sm:text-5xl lg:text-6xl text-white leading-[1.15] tracking-tight font-semibold'
            >
              Crystal Clear Video
              <span className='block mt-1 bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-transparent'>
                Built for Better Conversations.
              </span>
            </motion.h1>

            {/* Description */}
            <motion.p
              variants={item}
              className='mt-6 text-white/70 text-base sm:text-lg max-w-xl leading-relaxed'
            >
              Everything you need to stay connected, all in one place. Join a room, start a meeting, or schedule your next call and keep every conversation moving smoothly.
            </motion.p>

            {/* Actions */}
            <motion.div
              variants={item}
              className='mt-10 w-full flex flex-col sm:flex-row items-stretch gap-4'
            >

              {/* New meeting */}
              <motion.button
                onClick={handleCreateMeeting}
                disabled={isCreating}
                whileHover={reduce || isCreating ? undefined : { y: -3, scale: 1.03, boxShadow: '0 14px 34px -8px rgba(139,92,246,0.7)' }}
                whileTap={isCreating ? undefined : { scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                className='shrink-0 whitespace-nowrap bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] text-white font-medium px-6 py-3.5 rounded-full shadow-lg shadow-[#8b5cf6]/30 flex items-center justify-center gap-2.5 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:opacity-50 disabled:cursor-not-allowed'
              >
                <motion.span
                  className='flex'
                  whileHover={reduce ? undefined : { rotate: 90 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 14 }}
                >
                  <PlusIcon className='w-5 h-5' />
                </motion.span>
                <span>{isCreating ? 'Creating...' : 'New Meeting'}</span>
              </motion.button>

              {/* Join form */}
              <form onSubmit={handleJoinMeeting} className='flex-1 flex items-stretch gap-2'>
                <div className='group relative flex-1'>
                  <KeyboardIcon className='w-5 h-5 text-[#a78bfa] absolute z-10 pointer-events-none left-4 top-1/2 -translate-y-1/2 transition-transform duration-300 group-focus-within:scale-110 group-focus-within:text-white' />
                  <input
                    type='text'
                    placeholder='Enter Meeting Code (e.g. ABC-DEF-GHI)'
                    value={joinId}
                    onChange={(e) => setJoinId(e.target.value)}
                    className='w-full h-full bg-white/[0.06] border border-white/15 hover:border-white/30 focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/40 rounded-full pl-12 pr-4 py-3.5 text-sm text-white placeholder-white/40 outline-none transition-all'
                  />
                </div>

                <motion.button
                  type='submit'
                  disabled={!joinId.trim()}
                  whileHover={reduce || !joinId.trim() ? undefined : { y: -3, backgroundColor: 'rgba(139,92,246,0.35)' }}
                  whileTap={!joinId.trim() ? undefined : { scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 350, damping: 20 }}
                  className='group/join shrink-0 whitespace-nowrap border border-white/15 bg-white/10 backdrop-blur disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold px-6 py-3.5 rounded-full flex items-center justify-center cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white/60'
                >
                  <span>Join</span>
                  <ArrowRightIcon className='w-4 h-4 ml-1.5 transition-transform duration-300 group-hover/join:translate-x-1' />
                </motion.button>
              </form>

            </motion.div>

          </motion.div>

          {/* Right Col - 3D Clock & Account Card */}
          <div className='lg:col-span-5 flex items-center justify-center py-6'>
            <TiltCard
              reduce={reduce}
              userName={userName}
              userEmail={userEmail}
              stats={stats}
              currentTime={currentTime}
            />
          </div>

        </div>
      </div>

      {/* Features section */}
      <Features />

      {/* Logo Branding */}
      <LogoMarquee />

      {/* Ratings */}
      <Ratings />

      {/* Testimonials */}
      <Testinomials id='testimonials' />

      {/* News Letter */}
      <NewsLetter />

    </>
  )
}

export default Dashboard
