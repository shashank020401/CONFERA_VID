import React from 'react'
import { useUser, SignIn, SignUp } from '@clerk/react-router'
import { Navigate } from 'react-router-dom'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'framer-motion'

// 👇 Adjust this path to wherever your assets file lives
import { assets } from '../assets/assets'

/* =========================================================
   PALETTE (shared with Footer / Navbar)
   bg gradient : #0f0c29 → #302b63 → #24243e
   accent      : #8b5cf6 (purple), #0a84ff (blue), #ff5a1f (orange)
========================================================= */

/* =========================================================
   CLERK APPEARANCE
========================================================= */

const clerkAppearance = {
  variables: {
    colorPrimary: '#8b5cf6',
    colorBackground: '#0f0c29',
    colorText: '#ffffff',
    colorTextSecondary: '#cbd5e1',
    colorTextOnPrimaryBackground: '#ffffff',
    colorInputBackground: 'rgba(255,255,255,0.06)',
    colorInputText: '#ffffff',
    colorNeutral: '#ffffff',
    colorDanger: '#fb7185',
    borderRadius: '0.75rem',
  },

  elements: {
    rootBox: 'w-full',
    cardBox: '!w-full !shadow-none !bg-transparent !border-0',
    card: '!bg-transparent !shadow-none !border-0',
    headerTitle: '!text-white !font-semibold',
    headerSubtitle: '!text-slate-300',
    formFieldLabel: '!text-slate-100',
    dividerText: '!text-slate-300',
    identityPreviewText: '!text-white',
    identityPreviewEditButton: '!text-white',
    formFieldInfoText: '!text-slate-300',
    formFieldHintText: '!text-slate-300',

    alternativeMethodsBlockButton:
      '!text-white !border-white/15 hover:!bg-white/10',

    formFieldInput:
      '!bg-white/[0.06] !border-white/15 !text-white placeholder:!text-slate-400 focus:!border-[#8b5cf6] focus:!ring-2 focus:!ring-[#8b5cf6]/40',

    socialButtonsBlockButton:
      '!bg-white/[0.06] !border-white/15 hover:!bg-[#8b5cf6]/25 hover:!border-[#8b5cf6]/60 transition-colors',

    socialButtonsBlockButtonText: '!text-white',
    socialButtonsProviderIcon__github: 'invert',
    dividerLine: '!bg-white/15',

    formButtonPrimary:
      '!bg-gradient-to-r !from-[#8b5cf6] !to-[#0a84ff] !text-white !font-semibold hover:!brightness-110 shadow-lg shadow-[#8b5cf6]/30 transition',

    footer: '!bg-transparent !bg-none',
    footerAction: '!bg-transparent !bg-none',
    footerActionText: '!text-slate-300',

    footerActionLink:
      '!text-white !font-semibold underline underline-offset-4 hover:!text-[#a78bfa]',
  },
}

/* =========================================================
   CLERK FOOTER CSS
========================================================= */

const clerkFooterCss = `
  .cl-footer *:not(.cl-footerAction):not(.cl-footerAction *) {
    color: #e2e8f0 !important;
    opacity: 1 !important;
  }

  .cl-footer svg:not(.cl-footerAction svg) {
    filter: invert(1) brightness(2);
  }

  .cl-footer .cl-internal-1dauvpw,
  .cl-footer [class*="development"] {
    color: #fcd34d !important;
  }
`

/* =========================================================
   PROFILE DATA
========================================================= */

const profiles = [
  { name: 'Oggy', img: assets.prof1, speaking: false, float: 7, tilt: -2 },
  { name: 'Jack', img: assets.prof2, speaking: true, float: 9, tilt: 2 },
  { name: 'Luffy', img: assets.prof3, speaking: false, float: 8, tilt: 2 },
  { name: 'Zoro', img: assets.prof4, speaking: false, float: 10, tilt: -2 },
].filter((p) => p.img)

/* =========================================================
   EQUALIZER
========================================================= */

const Equalizer = () => (
  <span className="flex h-3 items-end gap-[2px]">
    {[0, 1, 2, 3].map((i) => (
      <motion.span
        key={i}
        className="w-[3px] origin-bottom rounded-full bg-[#a78bfa] transition-colors duration-300 group-hover:bg-white"
        style={{ height: '100%' }}
        animate={{ scaleY: [0.25, 1, 0.45, 0.9, 0.25] }}
        transition={{
          duration: 1.1,
          repeat: Infinity,
          delay: i * 0.12,
          ease: 'easeInOut',
        }}
      />
    ))}
  </span>
)

/* =========================================================
   PROFILE TILE
========================================================= */

const ProfileTile = ({ p, index, reduce, single }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.85, y: 30 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    whileHover={reduce ? undefined : { scale: 1.07, rotate: p.tilt, y: -6 }}
    whileTap={{ scale: 0.97 }}
    transition={{
      opacity: { delay: 0.8 + index * 0.12 },
      default: { type: 'spring', stiffness: 220, damping: 16 },
    }}
    className="group relative cursor-pointer hover:z-20"
  >
    <motion.div
      animate={reduce ? undefined : { y: [0, index % 2 ? 8 : -8, 0] }}
      transition={{ duration: p.float, repeat: Infinity, ease: 'easeInOut' }}
      className={`relative overflow-hidden rounded-2xl shadow-2xl shadow-[#0f0c29]/60 ring-1 ring-white/20 transition-all duration-300 group-hover:shadow-[#8b5cf6]/40 group-hover:ring-2 group-hover:ring-[#8b5cf6] ${
        single ? 'aspect-[4/3]' : 'aspect-[5/4]'
      }`}
    >
      {/* Photo */}
      <img
        src={p.img}
        alt={p.name}
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-110"
      />

      {/* Shade */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0f0c29]/80 via-transparent to-transparent transition-opacity duration-300 group-hover:from-[#0f0c29]/90" />

      {/* Shine */}
      <div className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/25 opacity-0 blur-md transition-all duration-700 group-hover:left-[130%] group-hover:opacity-100" />

      {/* Speaking indicator */}
      {p.speaking && (
        <motion.span
          className="absolute inset-0 rounded-2xl ring-2 ring-[#8b5cf6]"
          animate={{ opacity: [0.2, 1, 0.2] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      )}

      {/* Name */}
      <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full border border-white/10 bg-[#0f0c29]/70 px-2.5 py-0.5 text-xs text-white backdrop-blur transition-all duration-300 group-hover:bg-[#8b5cf6] group-hover:pr-3">
        {p.speaking && <Equalizer />}

        {p.name}

        <span className="max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-300 group-hover:max-w-[4rem] group-hover:opacity-100">
          · Online
        </span>
      </span>
    </motion.div>
  </motion.div>
)

/* =========================================================
   LOGO
========================================================= */

const Wordmark = ({ reduce }) => (
  <motion.div
    initial={{ opacity: 0, y: 40, scale: 0.9, filter: 'blur(12px)' }}
    animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
    whileHover={reduce ? undefined : { scale: 1.05, y: -4 }}
    transition={{
      opacity: { duration: 0.7, delay: 0.15 },
      filter: { duration: 0.7, delay: 0.15 },
      default: { type: 'spring', stiffness: 180, damping: 14 },
    }}
    className="inline-flex cursor-default items-center drop-shadow-[0_8px_25px_rgba(139,92,246,0.35)]"
  >
    <img
      src={assets.logo}
      alt="CONFERA"
      draggable={false}
      className="h-auto w-52 object-contain transition-all duration-500 md:w-64"
    />
  </motion.div>
)

/* =========================================================
   TAGLINE
========================================================= */

const taglineLines = [
  'Your next conversation starts here.',
  'Sign in to join your rooms, schedule a call, and stay connected — wherever the conversation takes you.',
]

const Tagline = ({ reduce }) => (
  <motion.p
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay: 0.75, duration: 0.6 }}
    className="mt-5 max-w-md cursor-default text-lg leading-relaxed drop-shadow"
  >
    {taglineLines.map((line, lineIndex) => (
      <React.Fragment key={lineIndex}>
        {line.split(' ').map((word, wordIndex) => (
          <motion.span
            key={`${lineIndex}-${wordIndex}`}
            whileHover={
              reduce
                ? undefined
                : {
                    y: -3,
                    scale: 1.08,
                    color: '#ffffff',
                    textShadow: '0 0 10px #8b5cf6, 0 0 22px #0a84ff',
                  }
            }
            style={{
              color: 'rgba(255,255,255,0.85)',
              textShadow: '0 0 0px rgba(139,92,246,0)',
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 14 }}
            className="mr-[0.28em] inline-block"
          >
            {word}
          </motion.span>
        ))}

        {lineIndex < taglineLines.length - 1 && <br />}
      </React.Fragment>
    ))}
  </motion.p>
)

/* =========================================================
   LOGIN
========================================================= */

const Login = ({ mode = 'login' }) => {
  const isRegister = mode === 'register'

  const { isLoaded, isSignedIn } = useUser()

  const reduce = useReducedMotion()

  /* ---------- Mouse movement ---------- */

  const mx = useMotionValue(0)
  const my = useMotionValue(0)

  const sx = useSpring(mx, { stiffness: 90, damping: 16 })
  const sy = useSpring(my, { stiffness: 90, damping: 16 })

  const rotateY = useTransform(sx, [-0.5, 0.5], [-4, 4])
  const rotateX = useTransform(sy, [-0.5, 0.5], [4, -4])

  /* ---------- Redirect ---------- */

  if (isLoaded && isSignedIn) {
    return <Navigate to="/dashboard" replace />
  }

  /* ---------- Mouse handler ---------- */

  const onMove = (e) => {
    if (reduce) return

    mx.set(e.clientX / window.innerWidth - 0.5)
    my.set(e.clientY / window.innerHeight - 0.5)
  }

  /* =======================================================
     PAGE
  ======================================================== */

  return (
    <div
      onMouseMove={onMove}
      className="relative min-h-screen w-full overflow-hidden bg-[#0f0c29] font-sans text-white"
    >
      {/* Clerk footer styling */}
      <style>{clerkFooterCss}</style>

      {/* ===================================================
          BACKGROUND VIDEO
      ==================================================== */}

      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/login_video.mp4" type="video/mp4" />
      </video>

      {/* Neutral video overlay (no color tint) */}
      <div className="absolute inset-0 bg-black/30" />

      {/* Top accent line (same as navbar) */}
      <div className="absolute inset-x-0 top-0 z-20 h-[3px] bg-gradient-to-r from-[#8b5cf6] via-[#8b5cf6] to-[#0a84ff]" />

      {/* ===================================================
          MAIN CONTENT
      ==================================================== */}

      <main className="relative z-10 mx-auto grid min-h-screen max-w-6xl items-center gap-12 px-6 py-10 lg:grid-cols-2">
        {/* =================================================
            BRAND PANEL
        ================================================= */}

        <section className="flex flex-col items-center text-center lg:items-start lg:text-left">
          {/* Status badge */}

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={reduce ? undefined : { scale: 1.06 }}
            transition={{ delay: 0.05 }}
            className="mb-5 inline-flex cursor-default items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs backdrop-blur"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>

            Your rooms are ready.
          </motion.div>

          {/* Logo */}
          <Wordmark reduce={reduce} />

          {/* Tagline */}
          <Tagline reduce={reduce} />

          {/* Profile grid */}

          {profiles.length > 0 && (
            <div
              className={`mt-8 hidden w-full gap-4 lg:grid ${
                profiles.length === 1
                  ? 'max-w-sm grid-cols-1'
                  : 'max-w-sm grid-cols-2'
              }`}
            >
              {profiles.map((profile, index) => (
                <ProfileTile
                  key={profile.name}
                  p={profile}
                  index={index}
                  reduce={reduce}
                  single={profiles.length === 1}
                />
              ))}
            </div>
          )}
        </section>

        {/* =================================================
            AUTH CARD
        ================================================= */}

        <section className="flex justify-center" style={{ perspective: 1200 }}>
          <motion.div
            initial={{ opacity: 0, y: 60, scale: 0.94, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{
              delay: 0.35,
              type: 'spring',
              stiffness: 90,
              damping: 16,
            }}
            style={
              reduce
                ? undefined
                : { rotateX, rotateY, transformStyle: 'preserve-3d' }
            }
            className="relative w-full max-w-md"
          >
            {/* Animated border */}

            <div className="relative overflow-hidden rounded-3xl p-[1.5px] shadow-2xl shadow-[#8b5cf6]/25">
              <motion.div
                className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0 55%, #8b5cf6 72%, #0a84ff 86%, #ff5a1f 95%, transparent 100%)',
                }}
                animate={reduce ? undefined : { rotate: 360 }}
                transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
              />

              {/* Card */}

              <div
                className="relative flex justify-center rounded-[calc(1.5rem-1.5px)] py-2 backdrop-blur-2xl"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, rgba(15,12,41,0.92) 0%, rgba(48,43,99,0.80) 50%, rgba(36,36,62,0.92) 100%)',
                }}
              >
                {isRegister ? (
                  <SignUp
                    routing="path"
                    path="/register"
                    signInUrl="/login"
                    fallbackRedirectUrl="/dashboard"
                    appearance={clerkAppearance}
                  />
                ) : (
                  <SignIn
                    routing="path"
                    path="/login"
                    signUpUrl="/register"
                    fallbackRedirectUrl="/dashboard"
                    appearance={clerkAppearance}
                  />
                )}
              </div>
            </div>
          </motion.div>
        </section>
      </main>
    </div>
  )
}

export default Login