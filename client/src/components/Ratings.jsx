import React, { useEffect } from 'react'
import { StarIcon } from 'lucide-react'
import {
  motion,
  animate,
  useInView,
  useMotionValue,
  useTransform,
  useReducedMotion,
} from 'framer-motion'
// import { assets } from '../assets/assets'  // optional: use for platform logos

/* Palette (same as Features): #8b5cf6 violet · #a78bfa light violet · #6366f1 indigo */

const EASE = [0.22, 1, 0.36, 1]

/* ------------------------------------------------------------------
   PLACEHOLDER DATA: replace with your real scores, review counts and
   platform names/logos before launch. Only show ratings you actually have.
   Add `logo: assets.yourLogo` to show an image instead of the name.
------------------------------------------------------------------- */
const RATINGS = [
  { name: 'Crystal Clear Calls', score: 4.5, outOf: 5, reviews: '1.2k+' },
  { name: 'Seamless Connections', score: 4.6, outOf: 5, reviews: '3.4k+' },
  { name: 'Simply Connect', score: 8.8, outOf: 10, reviews: '800+' },
]

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.15, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
}

/* score that counts up when it scrolls into view */
const CountUp = ({ to, reduce }) => {
  const ref = React.useRef(null)
  const inView = useInView(ref, { once: true, amount: 0.6 })
  const value = useMotionValue(reduce ? to : 0)
  const text = useTransform(value, (v) => v.toFixed(1))

  useEffect(() => {
    if (!inView || reduce) return
    const controls = animate(value, to, { duration: 1.4, ease: EASE })
    return () => controls.stop()
  }, [inView, reduce, to, value])

  return <motion.span ref={ref}>{text}</motion.span>
}

/* five stars; each fills by its share of the score (4.5/5 gives a half star) */
const Stars = ({ score, outOf, reduce }) => {
  const rating = (score / outOf) * 5

  return (
    <div className='flex items-center gap-1.5' role='img' aria-label={`${score} out of ${outOf}`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const fill = Math.max(0, Math.min(1, rating - i))
        return (
          <span key={i} className='relative inline-flex'>
            <StarIcon size={24} className='fill-white/15 text-white/15' />
            <motion.span
              className='absolute inset-y-0 left-0 overflow-hidden'
              initial={reduce ? false : { width: 0 }}
              whileInView={{ width: `${fill * 100}%` }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 + i * 0.1, duration: 0.5, ease: EASE }}
            >
              <StarIcon size={24} className='fill-[#a78bfa] text-[#a78bfa]' />
            </motion.span>
          </span>
        )
      })}
    </div>
  )
}

const Ratings = () => {
  const reduce = useReducedMotion()

  return (
    <section className='relative mx-auto w-full max-w-6xl px-6 py-12 md:px-12 md:py-16'>
      {/* ambient glow */}
      <div className='pointer-events-none absolute left-1/2 top-1/2 h-56 w-3/4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8b5cf6]/15 blur-[130px]' />

      <motion.div
        className='relative grid grid-cols-1 md:grid-cols-3'
        variants={container}
        initial='hidden'
        whileInView='show'
        viewport={{ once: true, amount: 0.3 }}
      >
        {RATINGS.map((r, i) => (
          <motion.div
            key={r.name}
            variants={item}
            whileHover={reduce ? undefined : { y: -4 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className={`flex flex-col items-center px-6 py-8 text-center md:py-4 ${i > 0 ? 'border-t border-white/10 md:border-l md:border-t-0' : ''
              }`}
          >
            <p className='font-serif text-4xl font-medium tracking-tight text-white sm:text-5xl'>
              <CountUp to={r.score} reduce={reduce} />
              <span className='text-white/60'>/{r.outOf}</span>
            </p>

            <div className='mt-4'>
              <Stars score={r.score} outOf={r.outOf} reduce={reduce} />
            </div>

            <p className='mt-2 text-sm text-white/60'>out of {r.reviews} reviews</p>

            <div className='mt-5 flex h-9 items-center'>
              {r.logo ? (
                <img src={r.logo} alt={r.name} draggable={false} className='max-h-9 w-auto object-contain opacity-80' />
              ) : (
                <span className='bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-lg font-semibold text-transparent'>
                  {r.name}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  )
}

export default Ratings