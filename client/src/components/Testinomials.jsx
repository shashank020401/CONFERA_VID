import React from 'react'
import { BadgeCheckIcon, QuoteIcon, StarIcon } from 'lucide-react'
import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
import { assets } from '../assets/assets'

/* Palette (same as Features): #8b5cf6 violet · #a78bfa light violet · #6366f1 indigo · #302b63 / #0f0c29 deep purple */

const EASE = [0.22, 1, 0.36, 1]

/* subtle 3D, same strength as the logo cards */
const TILT = 5
const LIFT = -4

/* ------------------------------------------------------------------
   PLACEHOLDER TESTIMONIALS: replace names, handles and quotes with
   real feedback from real users (with their permission) before launch.
------------------------------------------------------------------- */
const TESTIMONIALS = [
{
  image: assets.pic1,
  name: 'Joseph Vijay',
  handle: '@vijayj',
  text: 'CONFERA makes joining meetings feel effortless. Everything is simple, quick, and right where I need it.',
},
{
  image: assets.pic2,
  name: 'Rahul',
  handle: '@klr01',
  text: 'Starting a meeting is incredibly simple. A few clicks and I’m connected without any unnecessary steps.',
},
{
  image: assets.pic4,
  name: 'Madison June',
  handle: '@maddy',
  text: 'Scheduling calls with CONFERA keeps my week organised and makes it easy to stay on top of every meeting.',
},
{
  image: assets.pic3,
  name: 'Tara Ivy',
  handle: '@ivyt',
  text: 'I love how straightforward and secure CONFERA feels. Meeting codes make it easy to keep every call private.',
},
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
}

/* ---------- Single testimonial card ---------- */

const TestimonialCard = ({ card, reduce }) => {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const px = useMotionValue(-200)
  const py = useMotionValue(-200)

  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [TILT, -TILT]), { stiffness: 160, damping: 18 })
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-TILT, TILT]), { stiffness: 160, damping: 18 })

  const spot = useMotionTemplate`radial-gradient(160px circle at ${px}px ${py}px, rgba(139,92,246,0.22), transparent 70%)`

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
    <div className='w-72 shrink-0 sm:w-80' style={{ perspective: 900 }}>
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        whileHover={reduce ? undefined : { y: LIFT, scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className='group relative h-full rounded-3xl shadow-lg shadow-[#8b5cf6]/10 transition-shadow duration-300 hover:shadow-xl hover:shadow-[#8b5cf6]/30'
      >
        {/* glass surface (own layer so the 3D depth is kept) */}
        <div className='pointer-events-none absolute inset-0 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] backdrop-blur-xl transition-colors duration-300 group-hover:border-[#8b5cf6]/60'>
          <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
          <motion.div
            style={{ background: spot }}
            className='absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100'
          />
        </div>

        <div className='relative p-5'>
          <div className='flex items-center gap-3' style={reduce ? undefined : { transform: 'translateZ(24px)' }}>
            <img
              src={card.image}
              alt=''
              draggable={false}
              className='size-11 rounded-full border border-white/15 object-cover ring-2 ring-[#8b5cf6]/30'
            />
            <div className='min-w-0'>
              <div className='flex items-center gap-1.5'>
                <p className='truncate text-sm font-semibold text-white'>{card.name}</p>
                <BadgeCheckIcon size={15} className='shrink-0 text-white' />
              </div>
              <span className='text-xs text-white/50'>{card.handle}</span>
            </div>
            <QuoteIcon size={22} className='ml-auto shrink-0 text-white' />
          </div>

          <div className='mt-4 flex gap-0.5' style={reduce ? undefined : { transform: 'translateZ(14px)' }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <StarIcon key={i} size={14} className='fill-[#a78bfa] text-[#a78bfa]' />
            ))}
          </div>

          <p
            className='mt-3 text-sm leading-relaxed text-white/75'
            style={reduce ? undefined : { transform: 'translateZ(10px)' }}
          >
            {card.text}
          </p>
        </div>
      </motion.div>
    </div>
  )
}

/* ---------- Marquee row (outside the component so it doesn't remount on re-render) ---------- */

const Row = ({ cards, dir, reduce }) => (
  <div className='marquee-row'>
    <div className={`marquee-track marquee-${dir}`}>
      {/* two identical groups, so -50% is exactly one group and the loop is seamless */}
      {[0, 1].map((g) => (
        <div key={g} className='flex shrink-0 items-stretch gap-3 py-3 sm:gap-4' aria-hidden={g === 1 || undefined}>
          {cards.map((card, i) => (
            <TestimonialCard key={`${g}-${i}`} card={card} reduce={reduce} />
          ))}
        </div>
      ))}
    </div>
  </div>
)

/* ---------- Testimonials ---------- */

const Testimonials = ({ id }) => {
  const reduce = useReducedMotion()

  // second row starts from a different card so the rows don't mirror each other
  const reversed = [...TESTIMONIALS.slice(2), ...TESTIMONIALS.slice(0, 2)]

  return (
    <section id={id} className='relative w-full scroll-mt-24 overflow-hidden pt-12 pb-6 md:pt-20 md:pb-6'>
      {/* ambient glows */}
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
        <div className='mb-12 flex flex-col items-center px-6 text-center'>
          <motion.div
            variants={item}
            whileHover={reduce ? undefined : { scale: 1.05, y: -2 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className='inline-flex cursor-default items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur'
          >
            <motion.span
              animate={reduce ? undefined : { rotate: [0, -10, 10, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: 'easeInOut' }}
              className='flex'
            >
              <QuoteIcon size={16} className='text-[#a78bfa]' />
            </motion.span>
            Testimonials
          </motion.div>

          <motion.h2
            variants={item}
            className='mt-6 text-3xl font-semibold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl'
          >
            Loved by Teams
            <span className='mt-1 block bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-transparent'>
              Who Meet Every Day.
            </span>
          </motion.h2>

          <motion.p variants={item} className='mt-5 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg'>
            Hear from the people who use it to connect, plan and keep their conversations private.
          </motion.p>
        </div>

        {/* Dual marquee */}
        <motion.div variants={item} className='marquee-container mx-auto flex w-full max-w-6xl flex-col gap-2 overflow-hidden'>
          <Row cards={TESTIMONIALS} dir='left' reduce={reduce} />
          <Row cards={reversed} dir='right' reduce={reduce} />
        </motion.div>
      </motion.div>

      <style>{`
        /* fade edges with a mask so it works on any background */
        .marquee-container {
          -webkit-mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
                  mask-image: linear-gradient(90deg, transparent, #000 10%, #000 90%, transparent);
        }

        .marquee-track {
          display: flex;
          width: max-content;
          will-change: transform;
        }

        .marquee-left  { animation: marquee-left 40s linear infinite; }
        .marquee-right { animation: marquee-right 46s linear infinite; }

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

export default Testimonials
