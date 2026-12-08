import React from 'react'
import { SparklesIcon } from 'lucide-react'
import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import {assets } from '../assets/assets'

/* Palette (same as Features): #8b5cf6 violet · #a78bfa light violet · #6366f1 indigo · #302b63 / #0f0c29 deep purple */

const EASE = [0.22, 1, 0.36, 1]

/* How strong the 3D feel is (kept subtle) */
const TILT = 6
const LIFT = -4
const DEPTH = 14

/* same stagger + reveal as the Features section */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
}

/* ---------- Single logo card ---------- */

const LogoCard = ({ company, reduce }) => {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const px = useMotionValue(-200)
  const py = useMotionValue(-200)

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [TILT, -TILT]), { stiffness: 160, damping: 18 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-TILT, TILT]), { stiffness: 160, damping: 18 })

  const spot = useMotionTemplate`radial-gradient(120px circle at ${px}px ${py}px, rgba(139,92,246,0.25), transparent 70%)`

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    px.set(e.clientX - r.left)
    py.set(e.clientY - r.top)
    if (!reduce) {
      x.set((e.clientX - r.left) / r.width - 0.5)
      y.set((e.clientY - r.top) / r.height - 0.5)
    }
  }

  const onLeave = () => {
    x.set(0)
    y.set(0)
    px.set(-200)
    py.set(-200)
  }

  return (
    <div className='mx-4 shrink-0 sm:mx-6' style={{ perspective: 900 }}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        whileHover={reduce ? undefined : { y: LIFT, scale: 1.03 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className='group relative flex h-20 w-32 cursor-pointer items-center justify-center rounded-2xl px-5 shadow-lg shadow-[#8b5cf6]/10 transition-shadow duration-300 hover:shadow-xl hover:shadow-[#8b5cf6]/30 sm:h-24 sm:w-40'
      >
        {/* glass surface (clipped + blurred on its own layer so the 3D depth is kept) */}
        <span
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-xl transition-colors duration-300 group-hover:border-[#8b5cf6]/60'
        >
          <span className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
          <motion.span
            style={{ background: spot }}
            className='absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100'
          />
        </span>

        <motion.img
          src={company.image}
          alt={company.name}
          loading='lazy'
          draggable={false}
          style={reduce ? undefined : { translateZ: DEPTH }}
          className='relative z-10 max-h-12 max-w-full object-contain opacity-60 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0 sm:max-h-14'
        />
      </motion.div>
    </div>
  )
}

/* ---------- Marquee row (defined outside so it doesn't remount on every render) ---------- */

const Row = ({ logos, dir, reduce }) => (
  <div className='marquee-row'>
    <div className={`marquee-track marquee-${dir}`}>
      {[...logos, ...logos].map((company, i) => (
        <LogoCard key={`${company.name}-${dir}-${i}`} company={company} reduce={reduce} />
      ))}
    </div>
  </div>
)

/* ---------- Logo Marquee ---------- */

const LogoMarquee = () => {
  const reduce = useReducedMotion()

  const companyLogos = [
    { name: 'Logo 1', image: assets.logo1 },
    { name: 'Logo 2', image: assets.logo2 },
    { name: 'Logo 3', image: assets.logo3 },
    { name: 'Logo 4', image: assets.logo4 },
    { name: 'Logo 5', image: assets.logo5 },
    { name: 'Logo 6', image: assets.logo6 },
  ]

  // second row runs the other way and starts from a different logo
  const reversed = [...companyLogos.slice(3), ...companyLogos.slice(0, 3)]

  return (
    <section className='relative -mt-12 w-full shrink-0 overflow-hidden bg-transparent pb-6 pt-4 md:-mt-24 md:pb-8 md:pt-8'>
      {/* ambient glows (same as Features) */}
      <div className='pointer-events-none absolute left-0 top-1/3 h-64 w-64 rounded-full bg-[#8b5cf6]/20 blur-[140px]' />
      <div className='pointer-events-none absolute bottom-0 right-0 h-64 w-64 rounded-full bg-[#6366f1]/15 blur-[150px]' />

      <motion.div
        className='relative z-10'
        variants={container}
        initial='hidden'
        animate='show'
      >
        {/* Heading */}
        <div className='mb-10 flex flex-col items-center px-6 text-center sm:mb-12'>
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
            Creative ecosystem
          </motion.div>

          <motion.h3
            variants={item}
            className='mt-6 bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-3xl font-semibold leading-[1.15] tracking-tight text-transparent sm:text-4xl lg:text-5xl'
          >
            Built for creators and ambitious brands
          </motion.h3>
        </div>

        {/* Dual marquee */}
        <motion.div
          variants={item}
          className='marquee-container relative mx-auto flex w-full max-w-6xl flex-col gap-4 overflow-hidden py-4'
        >
          <Row logos={companyLogos} dir='left' reduce={reduce} />
          <Row logos={reversed} dir='right' reduce={reduce} />
        </motion.div>
      </motion.div>

      <style>{`
        .marquee-track {
          display: flex;
          width: max-content;
          align-items: center;
          will-change: transform;
        }

        .marquee-left  { animation: marquee-left 30s linear infinite; }
        .marquee-right { animation: marquee-right 36s linear infinite; }

        /* hovering a row pauses it so the card under the cursor stays put */
        .marquee-row:hover .marquee-track { animation-play-state: paused; }

        @keyframes marquee-left  { from { transform: translateX(0); }    to { transform: translateX(-50%); } }
        @keyframes marquee-right { from { transform: translateX(-50%); } to { transform: translateX(0); } }

        @media (prefers-reduced-motion: reduce) {
          .marquee-container { overflow-x: auto; -webkit-mask-image: none; mask-image: none; }
          .marquee-left, .marquee-right { animation: none; }
        }
      `}</style>
    </section>
  )
}

export default LogoMarquee
