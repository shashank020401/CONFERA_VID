import React, { useRef, useState } from 'react'
import {
  motion,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
} from 'framer-motion'
import {
  MailIcon,
  PhoneIcon,
  HeadphonesIcon,
  BriefcaseIcon,
  UsersIcon,
  SendIcon,
  ClockIcon,
  MapPinIcon,
  ArrowUpRightIcon,
  CheckIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'

/* =========================================================
   SAMPLE DATA (replace with your real details)
========================================================= */

const stats = [
  { value: '< 2 hrs', label: 'Avg. response time' },
  { value: '24/7', label: 'Live support' },
  { value: '99.9%', label: 'Platform uptime' },
]

const channels = [
  {
    icon: HeadphonesIcon,
    title: 'Customer Support',
    desc: 'Trouble with a meeting, audio or your account? We are here around the clock.',
    email: 'support@confera.com',
  },
  {
    icon: BriefcaseIcon,
    title: 'Sales & Pricing',
    desc: 'Questions about plans, team licences or a custom setup for your company.',
    email: 'sales@confera.com',
  },
  {
    icon: UsersIcon,
    title: 'Partnerships',
    desc: 'Integrations, collaborations and press enquiries are always welcome.',
    email: 'partners@confera.com',
  },
]

const topics = ['Support', 'Sales', 'Partnership', 'Other']

/* ---------- motion variants ---------- */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
}

const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
}

const z = (px) => ({ transform: `translateZ(${px}px)` })

/* =========================================================
   REUSABLE 3D TILT WRAPPER
   - mouse-follow rotateX / rotateY (spring)
   - glare that follows the cursor
   - children can use z(px) to sit at different depths
========================================================= */

const Tilt = ({ children, className = '', radius = 'rounded-3xl', max = 10 }) => {
  const reduce = useReducedMotion()
  const ref = useRef(null)

  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const sx = useSpring(px, { stiffness: 170, damping: 18 })
  const sy = useSpring(py, { stiffness: 170, damping: 18 })

  const rotateY = useTransform(sx, [0, 1], [-max, max])
  const rotateX = useTransform(sy, [0, 1], [max, -max])

  const gx = useTransform(sx, (v) => `${v * 100}%`)
  const gy = useTransform(sy, (v) => `${v * 100}%`)
  const glare = useMotionTemplate`radial-gradient(360px circle at ${gx} ${gy}, rgba(255,255,255,0.15), transparent 45%)`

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

  return (
    <div className={className} style={{ perspective: 1200 }}>
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        whileHover={reduce ? undefined : { scale: 1.02 }}
        transition={{ type: 'spring', stiffness: 250, damping: 20 }}
        style={reduce ? undefined : { rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className='relative h-full'
      >
        {/* glass face */}
        <div
          className={`absolute inset-0 overflow-hidden border border-white/10 shadow-2xl shadow-[#8b5cf6]/15 backdrop-blur-xl ${radius}`}
          style={{
            backgroundImage:
              'linear-gradient(135deg, rgba(15,12,41,0.85) 0%, rgba(48,43,99,0.65) 50%, rgba(36,36,62,0.85) 100%)',
          }}
        >
          <div className='absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent' />
          <motion.div className='absolute inset-0' style={{ backgroundImage: glare }} />
        </div>

        <div className='relative h-full' style={{ transformStyle: 'preserve-3d' }}>
          {children}
        </div>
      </motion.div>
    </div>
  )
}

/* =========================================================
   CHANNEL CARD
========================================================= */

const ChannelCard = ({ icon: Icon, title, desc, email }) => (
  <motion.div variants={item}>
    <a href={`mailto:${email}`} className='group block outline-none'>
      <Tilt radius='rounded-3xl' max={8}>
        <div className='flex items-start gap-5 p-6'>
          <div
            style={z(55)}
            className='flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-[#8b5cf6]/40 to-[#6366f1]/30 text-[#c4b5fd] shadow-lg shadow-[#8b5cf6]/30 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110'
          >
            <Icon size={24} />
          </div>

          <div className='min-w-0 flex-1' style={z(30)}>
            <div className='flex items-center justify-between gap-3'>
              <h3 className='text-lg font-semibold text-white'>{title}</h3>
              <ArrowUpRightIcon
                size={18}
                className='text-white/40 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#a78bfa]'
              />
            </div>
            <p className='mt-1 text-sm leading-relaxed text-white/60'>{desc}</p>
            <p className='mt-3 inline-block text-sm font-medium text-[#a78bfa] transition-colors group-hover:text-white'>
              {email}
            </p>
          </div>
        </div>
      </Tilt>
    </a>
  </motion.div>
)

/* =========================================================
   CONTACT FORM
========================================================= */

const inputClass =
  'w-full rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white placeholder-white/40 outline-none transition-all hover:border-white/30 focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/40'

const ContactForm = () => {
  const reduce = useReducedMotion()
  const [topic, setTopic] = useState('Support')
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | sent

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error('Please fill in all the fields')
      return
    }
    setStatus('sending')
    // TODO: replace with your real API call
    setTimeout(() => {
      setStatus('sent')
      toast.success('Message sent! We will reply soon.')
      setForm({ name: '', email: '', message: '' })
      setTimeout(() => setStatus('idle'), 2200)
    }, 1000)
  }

  return (
    <Tilt radius='rounded-[2rem]' max={7}>
      <form onSubmit={onSubmit} className='space-y-5 p-7 sm:p-8' style={{ transformStyle: 'preserve-3d' }}>
        <div style={z(45)}>
          <h3 className='text-2xl font-semibold text-white'>Send us a message</h3>
          <p className='mt-1 text-sm text-white/60'>We usually reply within a couple of hours.</p>
        </div>

        {/* topic chips */}
        <div className='flex flex-wrap gap-2' style={z(35)}>
          {topics.map((t) => (
            <button
              key={t}
              type='button'
              onClick={() => setTopic(t)}
              className='relative rounded-full px-4 py-1.5 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-white/50'
            >
              {topic === t && (
                <motion.span
                  layoutId='topic-pill'
                  className='absolute inset-0 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] shadow-md shadow-[#8b5cf6]/40'
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <span
                className={`relative ${
                  topic === t ? 'text-white' : 'text-white/60 hover:text-white'
                }`}
              >
                {t}
              </span>
            </button>
          ))}
        </div>

        <div className='space-y-4' style={z(25)}>
          <input
            className={inputClass}
            placeholder='Your name'
            value={form.name}
            onChange={set('name')}
          />
          <input
            type='email'
            className={inputClass}
            placeholder='Email address'
            value={form.email}
            onChange={set('email')}
          />
          <textarea
            rows={4}
            className={`${inputClass} resize-none`}
            placeholder='How can we help?'
            value={form.message}
            onChange={set('message')}
          />
        </div>

        <motion.button
          type='submit'
          disabled={status !== 'idle'}
          style={z(60)}
          whileHover={reduce || status !== 'idle' ? undefined : { y: -3, boxShadow: '0 14px 34px -8px rgba(139,92,246,0.7)' }}
          whileTap={status !== 'idle' ? undefined : { scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 350, damping: 20 }}
          className='flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] py-3.5 font-medium text-white shadow-lg shadow-[#8b5cf6]/30 outline-none focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-not-allowed'
        >
          {status === 'sent' ? (
            <>
              <CheckIcon size={18} /> Sent!
            </>
          ) : status === 'sending' ? (
            <>
              <motion.span
                className='h-4 w-4 rounded-full border-2 border-white/40 border-t-white'
                animate={{ rotate: 360 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
              />
              Sending...
            </>
          ) : (
            <>
              <SendIcon size={18} /> Send message
            </>
          )}
        </motion.button>
      </form>
    </Tilt>
  )
}

/* =========================================================
   CONTACTS PAGE
========================================================= */

const Contacts = () => {
  const reduce = useReducedMotion()

  return (
    <div className='relative mx-auto w-full max-w-7xl flex-1 px-6 pb-16 pt-32 md:px-12 md:pb-20 md:pt-40'>

      {/* Ambient glows */}
      <div className='pointer-events-none absolute left-0 top-1/4 h-72 w-72 rounded-full bg-[#8b5cf6]/20 blur-[140px]' />
      <div className='pointer-events-none absolute bottom-1/4 right-0 h-80 w-80 rounded-full bg-[#6366f1]/15 blur-[150px]' />

      <div className='relative grid grid-cols-1 items-start gap-12 lg:grid-cols-12'>

        {/* ================= LEFT ================= */}
        <motion.div
          className='space-y-10 lg:col-span-7'
          variants={container}
          initial='hidden'
          animate='show'
        >
          <div className='space-y-4'>
            <motion.div
              variants={item}
              whileHover={reduce ? undefined : { scale: 1.05, y: -2 }}
              transition={{ type: 'spring', stiffness: 300, damping: 18 }}
              className='inline-flex cursor-default items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur'
            >
              <MailIcon size={15} className='text-[#a78bfa]' />
              Let’s work together!
            </motion.div>

            <motion.h1
              variants={item}
              className='text-4xl font-semibold leading-tight text-white sm:text-5xl'
            >
              Questions, ideas or feedback? <br />
              <span className='bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-transparent'>
                Get in touch with us.
              </span>
            </motion.h1>

            <motion.p variants={item} className='max-w-xl text-base leading-relaxed text-white/70 sm:text-lg'>
              Whether you need help with a meeting, want to talk pricing, or have an idea to make Confera better,
              pick a channel below or send us a message.
            </motion.p>
          </div>

          {/* stats */}
          <motion.div variants={item} className='grid grid-cols-3 gap-3 sm:gap-4'>
            {stats.map((s) => (
              <motion.div
                key={s.label}
                whileHover={reduce ? undefined : { y: -6, scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 300, damping: 16 }}
                className='rounded-2xl border border-white/10 bg-white/[0.05] p-4 text-center backdrop-blur'
              >
                <p className='bg-gradient-to-r from-[#c4b5fd] to-[#8b5cf6] bg-clip-text text-xl font-semibold text-transparent sm:text-2xl'>
                  {s.value}
                </p>
                <p className='mt-1 text-[11px] text-white/60 sm:text-xs'>{s.label}</p>
              </motion.div>
            ))}
          </motion.div>

          {/* channels */}
          <div className='space-y-5'>
            {channels.map((c) => (
              <ChannelCard key={c.title} {...c} />
            ))}
          </div>
        </motion.div>

        {/* ================= RIGHT ================= */}
        <motion.div
          className='space-y-6 lg:col-span-5 lg:sticky lg:top-32'
          initial={{ opacity: 0, x: reduce ? 0 : 70, scale: 0.94 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          transition={{ delay: 0.35, type: 'spring', stiffness: 90, damping: 16 }}
        >
          <motion.div
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ContactForm />
          </motion.div>

          {/* quick info */}
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3'>
            {[
              { icon: PhoneIcon, text: '+1 (555) 010-2030' },
              { icon: ClockIcon, text: 'Mon – Fri, 9am – 6pm' },
              { icon: MapPinIcon, text: 'Remote-first team' },
            ].map(({ icon: Icon, text }) => (
              <motion.div
                key={text}
                whileHover={reduce ? undefined : { y: -4, borderColor: 'rgba(139,92,246,0.6)' }}
                transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                className='flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-xs text-white/70 backdrop-blur'
              >
                <Icon size={16} className='shrink-0 text-[#a78bfa]' />
                <span className='truncate'>{text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </div>
  )
}

export default Contacts