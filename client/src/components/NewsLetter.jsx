import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRightIcon,
  CheckIcon,
  MailIcon,
  PlusIcon,
  SparklesIcon,
  XIcon,
} from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from 'framer-motion'
import { assets } from '../assets/assets'

/* Palette:
   #8b5cf6 violet
   #a78bfa light violet
   #6366f1 indigo
   #302b63 / #0f0c29 deep purple
*/

const EASE = [0.22, 1, 0.36, 1]

/* Uses whichever of assets.pic1 to assets.pic4 exist */
const PICS = [
  assets.pic1,
  assets.pic2,
  assets.pic3,
  assets.pic4,
].filter(Boolean)

/* Safely get a profile image */
const pic = (n) => {
  if (PICS.length === 0) return ''
  return PICS[(n - 1) % PICS.length]
}

/* Envelope geometry */
const ENV_H = 270
const FLAP_H = Math.round(ENV_H * 0.58)
const CLOSED_H = 170
const BOTTOM = 18
const TUCK = 36

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.1,
    },
  },
}

const item = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: EASE,
    },
  },
}

const flapFace = {
  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
}

/* ---------- Newsletter envelope ---------- */

const NewsLetter = ({ autoOpen = false }) => {
  const reduce = useReducedMotion()
  const dur = reduce ? 0.2 : 0.7

  const [open, setOpen] = useState(false)
  const [hover, setHover] = useState(false)
  const [flapZ, setFlapZ] = useState(30)
  const [contentH, setContentH] = useState(430)

  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  // idle | error | done

  const stageRef = useRef(null)
  const innerRef = useRef(null)

  const inView = useInView(stageRef, {
    once: true,
    amount: 0.7,
  })

  /* Measure the letter so it opens to exactly the height of its content */
  useEffect(() => {
    const el = innerRef.current

    if (!el) return

    const update = () => {
      setContentH(el.offsetHeight)
    }

    update()

    const ro = new ResizeObserver(update)
    ro.observe(el)

    return () => ro.disconnect()
  }, [])

  /* Flap sits above the letter when closed and behind it when open */
  useEffect(() => {
    const t = setTimeout(
      () => setFlapZ(open ? 5 : 30),
      open ? 250 : 450
    )

    return () => clearTimeout(t)
  }, [open])

  /* Automatically open when scrolled into view */
  useEffect(() => {
    if (!autoOpen || !inView) return

    const t = setTimeout(() => {
      setOpen(true)
    }, 500)

    return () => clearTimeout(t)
  }, [autoOpen, inView])

  const openEnvelope = () => {
    if (!open) {
      setOpen(true)
    }
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openEnvelope()
    }
  }

  const onSubmit = (e) => {
    e.preventDefault()

    /* Correct email validation */
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setStatus('error')
      return
    }

    // TODO: send email to your backend / mailing list here
    setStatus('done')
  }

  /*
    Room above the envelope for the letter
    and the open flap.
  */
  const headroom = open
    ? Math.max(FLAP_H + 12, contentH - TUCK + 24)
    : 0

  return (
    <section className="relative mx-auto w-full max-w-6xl px-6 pt-8 pb-4 md:px-12 md:pt-8 md:pb-6">
      {/* Ambient glows */}
      <div className="pointer-events-none absolute left-0 top-1/3 h-72 w-72 rounded-full bg-[#8b5cf6]/20 blur-[140px]" />

      <div className="pointer-events-none absolute bottom-1/4 right-0 h-72 w-72 rounded-full bg-[#6366f1]/15 blur-[150px]" />

      <motion.div
        ref={stageRef}
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{
          once: true,
          amount: 0.2,
        }}
        className="relative flex flex-col items-center"
      >
        {/* Badge */}
        <motion.div
          variants={item}
          className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/90 backdrop-blur"
        >
          <motion.span
            animate={
              reduce
                ? undefined
                : {
                    rotate: [0, -10, 10, 0],
                  }
            }
            transition={{
              duration: 2.4,
              repeat: Infinity,
              repeatDelay: 2.5,
              ease: 'easeInOut',
            }}
            className="flex"
          >
            <SparklesIcon
              size={16}
              className="text-[#a78bfa]"
            />
          </motion.span>

          Stay Connected
        </motion.div>

        {/* Headroom grows when the letter rises out of the envelope */}
        <motion.div
          variants={item}
          animate={{
            paddingTop: headroom,
          }}
          transition={{
            duration: dur,
            delay: open ? 0.3 : 0.2,
            ease: EASE,
          }}
          className="w-full max-w-xl"
        >
          {/* Gentle float while closed */}
          <motion.div
            animate={
              reduce || open
                ? { y: 0 }
                : {
                    y: [0, -7, 0],
                  }
            }
            transition={
              open
                ? {
                    duration: 0.4,
                  }
                : {
                    duration: 5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <motion.div
              role="button"
              tabIndex={open ? -1 : 0}
              aria-label="Open the newsletter envelope"
              aria-expanded={open}
              onClick={openEnvelope}
              onKeyDown={onKeyDown}
              onHoverStart={() => setHover(true)}
              onHoverEnd={() => setHover(false)}
              whileHover={
                reduce || open
                  ? undefined
                  : {
                      scale: 1.02,
                    }
              }
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 18,
              }}
              style={{
                height: ENV_H,
                perspective: 1200,
              }}
              className={`relative w-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-[#a78bfa] ${
                open ? '' : 'cursor-pointer'
              }`}
            >
              {/* Soft ground shadow */}
              <div className="pointer-events-none absolute -bottom-5 left-1/2 h-6 w-3/4 -translate-x-1/2 rounded-full bg-black/40 blur-xl" />

              {/* Envelope back */}
              <div className="absolute inset-0 rounded-2xl border border-white/10 bg-gradient-to-b from-[#241f58] to-[#17133a] shadow-2xl shadow-[#8b5cf6]/30" />

              {/* Top flap */}
              <motion.div
                animate={{
                  rotateX: open
                    ? -180
                    : hover && !reduce
                      ? -16
                      : 0,
                }}
                transition={{
                  duration: open ? 0.6 : 0.5,
                  ease: EASE,
                }}
                style={{
                  height: FLAP_H,
                  zIndex: flapZ,
                  transformOrigin: 'top center',
                  transformStyle: 'preserve-3d',
                }}
                className="pointer-events-none absolute inset-x-0 top-0"
              >
                {/* Outside face */}
                <div
                  style={flapFace}
                  className="absolute inset-0 bg-gradient-to-b from-[#9b7bff] via-[#8b5cf6] to-[#6366f1]"
                >
                  <div className="absolute inset-x-0 top-0 h-px bg-white/50" />
                </div>

                {/* Inside face */}
                <div
                  style={{
                    ...flapFace,
                    transform: 'rotateX(180deg)',
                  }}
                  className="absolute inset-0 bg-gradient-to-b from-[#1d1948] to-[#2b2566]"
                />
              </motion.div>

              {/* Letter */}
              <motion.div
                initial={false}
                animate={{
                  height: open ? contentH : CLOSED_H,
                  bottom: open ? ENV_H - TUCK : BOTTOM,
                }}
                transition={{
                  duration: dur,
                  delay: open ? 0.35 : 0,
                  ease: EASE,
                }}
                aria-hidden={!open}
                inert={!open}
                className="absolute inset-x-[6%] z-10 overflow-hidden rounded-2xl bg-gradient-to-b from-[#faf8ff] to-[#ede9fe] shadow-xl shadow-black/30"
              >
                <div
                  ref={innerRef}
                  className="absolute inset-x-0 bottom-0 px-6 pb-12 pt-9 text-center sm:px-10"
                >
                  {/* Close button */}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close envelope"
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-[#4c4687] transition-colors hover:bg-[#8b5cf6]/15"
                  >
                    <XIcon size={16} />
                  </button>

                  {/* Newsletter badge */}
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#8b5cf6]/25 bg-[#8b5cf6]/10 px-3.5 py-1.5 text-xs font-semibold text-[#5b21b6]">
                    <MailIcon size={14} />
                    Weekly Newsletter
                  </div>

                  {/* Heading */}
                  <h2 className="mt-4 text-2xl font-semibold leading-[1.15] tracking-tight text-[#1e1b4b] sm:text-3xl">
                    Stay Inspired with our

                    <span className="block bg-gradient-to-r from-[#7c3aed] via-[#8b5cf6] to-[#6366f1] bg-clip-text text-transparent">
                      Weekly Meeting Tips!
                    </span>
                  </h2>

                  {/* Description */}
                  <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-[#4c4687]">
                    Welcome to our newsletter hub, where we bring you
                    the latest updates and behind-the-scenes insights.
                  </p>

                  {/* Form */}
                  <form
                    onSubmit={onSubmit}
                    noValidate
                    className="mt-5"
                  >
                    {status === 'done' ? (
                      <motion.div
                        initial={
                          reduce
                            ? false
                            : {
                                opacity: 0,
                                scale: 0.95,
                              }
                        }
                        animate={{
                          opacity: 1,
                          scale: 1,
                        }}
                        transition={{
                          duration: 0.4,
                          ease: EASE,
                        }}
                        className="mx-auto flex w-fit items-center gap-2.5 rounded-full border border-[#8b5cf6]/40 bg-[#8b5cf6]/15 px-5 py-3 text-sm font-medium text-[#2e1065]"
                      >
                        <CheckIcon
                          size={18}
                          className="text-[#7c3aed]"
                        />

                        You're in. Check your inbox to confirm.
                      </motion.div>
                    ) : (
                      <div className="flex flex-col gap-3 sm:flex-row">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value)

                            if (status === 'error') {
                              setStatus('idle')
                            }
                          }}
                          placeholder="name@email.com"
                          aria-label="Email address"
                          aria-invalid={status === 'error'}
                          className={`h-11 w-full rounded-full border bg-white px-5 text-sm text-[#1e1b4b] placeholder:text-[#6b6a9a] outline-none transition-colors focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/30 ${
                            status === 'error'
                              ? 'border-red-400'
                              : 'border-[#ddd6fe]'
                          }`}
                        />

                        <motion.button
                          type="submit"
                          whileHover={
                            reduce
                              ? undefined
                              : {
                                  scale: 1.04,
                                  y: -2,
                                }
                          }
                          whileTap={
                            reduce
                              ? undefined
                              : {
                                  scale: 0.97,
                                }
                          }
                          transition={{
                            type: 'spring',
                            stiffness: 300,
                            damping: 18,
                          }}
                          className="group inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-6 text-sm font-semibold text-white shadow-lg shadow-[#8b5cf6]/40 outline-none focus-visible:ring-2 focus-visible:ring-[#6366f1]"
                        >
                          Subscribe Now

                          <ArrowRightIcon
                            size={16}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                          />
                        </motion.button>
                      </div>
                    )}

                    {/* Validation error */}
                    {status === 'error' && (
                      <p
                        role="alert"
                        className="mt-2.5 text-sm text-red-600"
                      >
                        Enter a valid email address, like
                        name@email.com.
                      </p>
                    )}
                  </form>

                  {/* Social proof */}
                  <div className="mt-5 flex items-center justify-center gap-3">
                    <div className="flex items-center">
                      {[1, 2, 3, 4].map((n) => {
                        const image = pic(n)

                        if (!image) return null

                        return (
                          <img
                            key={n}
                            src={image}
                            alt=""
                            draggable={false}
                            className="-ml-2 h-8 w-8 rounded-full border-2 border-[#f3effe] object-cover first:ml-0"
                          />
                        )
                      })}

                      <span className="-ml-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#f3effe] bg-[#ddd6fe] text-[#4c1d95]">
                        <PlusIcon size={14} />
                      </span>
                    </div>

                    <p className="text-sm font-medium text-[#4c4687]">
                      1K+ people already joined
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Front pocket */}
              <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-2xl">
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  className="h-full w-full"
                >
                  <defs>
                    <linearGradient
                      id="pocketL"
                      x1="0"
                      y1="0"
                      x2="1"
                      y2="0"
                    >
                      <stop
                        offset="0"
                        stopColor="#4a43a8"
                      />
                      <stop
                        offset="1"
                        stopColor="#2f2a74"
                      />
                    </linearGradient>

                    <linearGradient
                      id="pocketR"
                      x1="1"
                      y1="0"
                      x2="0"
                      y2="0"
                    >
                      <stop
                        offset="0"
                        stopColor="#4a43a8"
                      />
                      <stop
                        offset="1"
                        stopColor="#2f2a74"
                      />
                    </linearGradient>

                    <linearGradient
                      id="pocketB"
                      x1="0"
                      y1="1"
                      x2="0"
                      y2="0"
                    >
                      <stop
                        offset="0"
                        stopColor="#2a2568"
                      />
                      <stop
                        offset="1"
                        stopColor="#3d379a"
                      />
                    </linearGradient>
                  </defs>

                  <polygon
                    points="0,0 50,57 0,100"
                    fill="url(#pocketL)"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />

                  <polygon
                    points="100,0 50,57 100,100"
                    fill="url(#pocketR)"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />

                  <polygon
                    points="0,100 50,50 100,100"
                    fill="url(#pocketB)"
                    stroke="rgba(255,255,255,0.18)"
                    strokeWidth="1"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              </div>

              {/* Wax-style seal */}
              <div
                className="pointer-events-none absolute left-1/2 z-40 -translate-x-1/2"
                style={{
                  top: FLAP_H - 24,
                }}
              >
                <AnimatePresence>
                  {!open && (
                    <motion.div
                      initial={{
                        scale: 0,
                        opacity: 0,
                      }}
                      animate={{
                        scale: 1,
                        opacity: 1,
                      }}
                      exit={{
                        scale: 0,
                        opacity: 0,
                      }}
                      transition={{
                        duration: 0.3,
                        ease: EASE,
                      }}
                      className="relative flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-gradient-to-br from-[#ddd6fe] via-[#a78bfa] to-[#6d28d9] text-white shadow-lg shadow-black/40"
                    >
                      {!reduce && (
                        <motion.span
                          aria-hidden="true"
                          className="absolute inset-0 rounded-full border border-[#a78bfa]"
                          animate={{
                            scale: [1, 1.7],
                            opacity: [0.7, 0],
                          }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeOut',
                          }}
                        />
                      )}

                      <MailIcon size={20} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

      </motion.div>
    </section>
  )
}

export default NewsLetter
