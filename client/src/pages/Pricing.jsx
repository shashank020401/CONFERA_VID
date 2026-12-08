import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { PricingTable } from '@clerk/react-router'
import { SparklesIcon, MicIcon, VideoIcon, MonitorUpIcon, PhoneOffIcon } from 'lucide-react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshDistortMaterial } from '@react-three/drei'
import {
    motion,
    useReducedMotion,
    useMotionValue,
    useMotionTemplate,
} from 'framer-motion'

/* =========================================================
   Same dependencies as before: three, @react-three/fiber, @react-three/drei
   (React 19 -> fiber@9 + drei@10, React 18 -> fiber@8 + drei@9)

   Your Clerk plans (names, prices, features, subscribe buttons)
   are still drawn by <PricingTable />, so your real data is kept.

   What this version adds:
     - VENOM look: liquid black "symbiote" blobs (three.js) drift behind
       the page and a living, morphing blob sits on every card
     - cards arrive from the left / bottom / right, then keep breathing
     - new card layout: shape floats top-right, big price, features as
       glass pills, full-width gradient button, rotating light ring
     - clearer text: darker frosted glass + forced white text
   If an effect stops working after a Clerk update, inspect a card
   in DevTools and adjust CARD_SEL / CARD below.
========================================================= */
const CARD_SEL = '.cl-pricingTableCard, .confera-card'
const CARD = ':is(.cl-pricingTableCard, .confera-card)'
const HIGHLIGHT_PLAN = 'plus' // slug of the plan to badge "Popular" (change or remove)
const SHAPES = ['blob', 'torus', 'knot'] // used in plan order, repeats if you have more plans
const DIRS = [-1, 0, 1] // reveal direction per card: from left, from below, from right

const styles = `
@property --ang { syntax: '<angle>'; inherits: false; initial-value: 0deg; }

/* ---------- card: dark frosted glass ---------- */
.confera-pricing ${CARD} {
    --p: 1; --rx: 0deg; --ry: 0deg; --lift: 0px; --s: 1; --dim: 1; --dir: 0;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background:
        radial-gradient(120% 70% at 100% 0%, rgba(167,139,250,.28), transparent 60%),
        linear-gradient(165deg, rgba(48,43,99,.62), rgba(15,12,41,.78)) !important;
    border: 1px solid rgba(255,255,255,.22) !important;
    -webkit-backdrop-filter: blur(14px);
    backdrop-filter: blur(14px);
    box-shadow:
        inset 0 1px 0 rgba(255,255,255,.35),
        inset 0 -1px 0 rgba(255,255,255,.05),
        0 30px 60px -34px rgba(0,0,0,.8);
    color: #fff;
    /* all motion values are written by the script below, so no transform transition here */
    transform:
        perspective(1100px)
        translate3d(
            calc((1 - var(--p)) * var(--dir) * 150px),
            calc((1 - var(--p)) * 150px + var(--lift)),
            0
        )
        rotateX(calc((1 - var(--p)) * 28deg + var(--rx)))
        rotateY(calc((1 - var(--p)) * var(--dir) * -32deg + var(--ry)))
        rotateZ(calc((1 - var(--p)) * var(--dir) * 5deg))
        scale(calc((0.88 + 0.12 * var(--p)) * var(--s)));
    opacity: calc(clamp(0, calc(var(--p) * 1.4), 1) * var(--dim));
    transition: box-shadow .5s ease, border-color .4s ease;
    will-change: transform, opacity;
}
.confera-pricing ${CARD} :is(.cl-pricingTableCardHeader, .cl-pricingTableCardBody, .cl-pricingTableCardFooter) {
    position: relative;
    z-index: 1;
    background: transparent !important;
    border-color: rgba(255,255,255,.12) !important;
}

.confera-pricing ${CARD}:hover,
.confera-pricing ${CARD}:focus-within {
    z-index: 2;
    border-color: rgba(196,181,253,.7) !important;
    box-shadow:
        inset 0 1px 0 rgba(255,255,255,.45),
        0 0 0 1px rgba(167,139,250,.5),
        0 44px 80px -28px rgba(124,58,237,.75),
        0 20px 46px -20px rgba(34,211,238,.4);
}

/* ---------- READABLE TEXT: force white on the glass ---------- */
.confera-pricing ${CARD} :is(h1, h2, h3, h4, p, span, li, div, strong, b) {
    color: #fff !important;
    text-shadow: 0 1px 14px rgba(8,6,30,.6);
}
.confera-pricing ${CARD} svg { color: #67e8f9 !important; }
.confera-pricing ${CARD} .cl-pricingTableCardDescription,
.confera-pricing ${CARD} .cl-pricingTableCardFeePeriod {
    color: rgba(255,255,255,.88) !important;
}
.confera-pricing ${CARD} .cl-pricingTableCardTitle {
    font-family: var(--font-display, inherit);
    font-size: 1.35rem;
    font-weight: 700;
    letter-spacing: -.01em;
}

/* ---------- NEW LAYOUT: header sits under a floating shape ---------- */
.confera-pricing ${CARD} .cl-pricingTableCardHeader {
    min-height: 210px;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    gap: 6px;
}
.confera-pricing ${CARD} .cl-pricingTableCardFee {
    display: inline-block;
    font-family: var(--font-display, inherit);
    font-size: 3rem;
    font-weight: 800;
    line-height: 1;
    letter-spacing: -.03em;
    transform-origin: left center;
    transition: transform .45s cubic-bezier(.34,1.56,.64,1);
}
.confera-pricing ${CARD}:hover .cl-pricingTableCardFee { transform: scale(1.1); }

/* features as glass pills */
.confera-pricing ${CARD} .cl-pricingTableCardFeaturesList {
    display: grid;
    gap: 8px;
}
.confera-pricing ${CARD} .cl-pricingTableCardFeaturesListItem {
    padding: 10px 14px;
    border-radius: 14px;
    background: rgba(255,255,255,.08);
    border: 1px solid rgba(255,255,255,.16);
    font-weight: 500;
    transition: transform .4s cubic-bezier(.22,1,.36,1), background .3s ease, border-color .3s ease;
    opacity: clamp(0, calc((var(--p) - 0.55) * 3), 1);
}
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem {
    transform: translateX(6px);
    background: rgba(255,255,255,.13);
    border-color: rgba(196,181,253,.4);
}
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem:nth-child(2) { transition-delay: .03s; }
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem:nth-child(3) { transition-delay: .06s; }
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem:nth-child(4) { transition-delay: .09s; }
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem:nth-child(5) { transition-delay: .12s; }
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem:nth-child(6) { transition-delay: .15s; }
.confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem:nth-child(7) { transition-delay: .18s; }

/* ---------- 3D shape slot (filled by React portal), floats top-right ---------- */
.confera-pricing .confera-shape {
    position: absolute;
    top: -4px;
    right: -16px;
    width: 190px;
    height: 190px;
    z-index: 1;
    pointer-events: none;
}
.confera-pricing .confera-shape canvas { display: block; }

/* ---------- cursor-following glow (sits behind the text) ---------- */
.confera-pricing ${CARD}::before {
    content: '';
    position: absolute; inset: 0;
    border-radius: inherit;
    pointer-events: none;
    z-index: 0;
    opacity: 0;
    transition: opacity .35s ease;
    background: radial-gradient(340px circle at var(--mx, 50%) var(--my, 0%), rgba(139,92,246,.3), transparent 65%);
}
.confera-pricing ${CARD}:hover::before { opacity: 1; }

/* ---------- rotating light ring around the card edge ---------- */
.confera-pricing ${CARD}::after {
    content: '';
    position: absolute; inset: 0;
    border-radius: inherit;
    padding: 1.5px;
    z-index: 4;
    pointer-events: none;
    background: conic-gradient(from var(--ang), transparent 0 55%, #a855f7 72%, #22d3ee 86%, #ec4899 96%, transparent 100%);
    -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
    -webkit-mask-composite: xor;
    mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
    opacity: .4;
    transition: opacity .4s ease;
}
.confera-pricing ${CARD}:hover::after { opacity: 1; animation: confera-ring 3s linear infinite; }

/* ---------- button: full-width gradient pill, light sweeps across ---------- */
.confera-pricing ${CARD} button {
    position: relative;
    overflow: hidden;
    width: 100%;
    border: 0 !important;
    border-radius: 999px !important;
    padding: 13px 18px !important;
    font-weight: 700 !important;
    background: linear-gradient(110deg, #7c3aed, #4f46e5 55%, #0891b2) !important;
    transition: transform .3s cubic-bezier(.34,1.56,.64,1), box-shadow .3s ease, filter .3s ease;
}
.confera-pricing ${CARD} button,
.confera-pricing ${CARD} button * {
    color: #fff !important;
    text-shadow: 0 1px 2px rgba(0,0,0,.35);
}
.confera-pricing ${CARD} button::after {
    content: '';
    position: absolute; top: 0; bottom: 0; left: -60%;
    width: 40%;
    transform: skewX(-20deg);
    background: linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent);
    pointer-events: none;
}
.confera-pricing ${CARD} button:hover {
    transform: translateY(-2px) scale(1.03);
    box-shadow: 0 14px 30px -8px rgba(124,58,237,.9);
    filter: brightness(1.1);
}
.confera-pricing ${CARD} button:hover::after { animation: confera-sweep .8s ease-out; }
.confera-pricing ${CARD} button:active { transform: scale(.97); }

/* hero: audio bars + chip marquee */
.cf-bar { transform-origin: 50% 100%; animation: cf-bars 1s ease-in-out infinite; }
@keyframes cf-bars { 0%,100% { transform: scaleY(.25); } 50% { transform: scaleY(1); } }
.cf-marquee { display: flex; width: max-content; animation: cf-marquee 38s linear infinite; }
@keyframes cf-marquee { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .cf-bar, .cf-marquee { animation: none !important; } }

@keyframes confera-sweep { to { left: 130%; } }
@keyframes confera-ring { to { --ang: 360deg; } }

@media (max-width: 640px) {
    .confera-pricing .confera-shape { width: 150px; height: 150px; }
    .confera-pricing ${CARD} .cl-pricingTableCardHeader { min-height: 170px; }
}

@media (prefers-reduced-motion: reduce) {
    .confera-pricing ${CARD},
    .confera-pricing ${CARD} *,
    .confera-pricing ${CARD}::before,
    .confera-pricing ${CARD}::after { animation: none !important; transition: none !important; }
    .confera-pricing ${CARD}:hover .cl-pricingTableCardFeaturesListItem,
    .confera-pricing ${CARD}:hover .cl-pricingTableCardFee { transform: none; }
}
`

const ease = [0.22, 1, 0.36, 1]

const headerVariants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1, delayChildren: 0.05 } },
}

/* ---------------------------------------------------------
   VENOM background: big black liquid blobs that drift, morph
   and catch violet / cyan / pink light. Sits behind the page.
--------------------------------------------------------- */
const BG_BLOBS = [
    { x: -0.3, y: 0.28, s: 1.0, d: 0.55, sp: 1.3 },
    { x: 0.32, y: 0.0, s: 1.25, d: 0.5, sp: 1.0 },
    { x: -0.12, y: -0.32, s: 0.9, d: 0.6, sp: 1.6 },
]

function VenomBlobs({ animate }) {
    const { viewport } = useThree()
    const group = useRef([])

    useFrame(({ clock }) => {
        if (!animate) return
        const t = clock.elapsedTime
        group.current.forEach((m, i) => {
            if (!m) return
            const b = BG_BLOBS[i]
            m.position.x = b.x * viewport.width + Math.sin(t * 0.35 + i * 2) * viewport.width * 0.05
            m.position.y = b.y * viewport.height + Math.cos(t * 0.28 + i * 1.3) * viewport.height * 0.02
            m.rotation.y = t * 0.12 * (i % 2 ? -1 : 1)
            m.rotation.x = t * 0.08
        })
    })

    return (
        <>
            {BG_BLOBS.map((b, i) => (
                <mesh
                    key={i}
                    ref={(el) => (group.current[i] = el)}
                    position={[b.x * viewport.width, b.y * viewport.height, 0]}
                    scale={b.s * Math.min(viewport.width, viewport.height) * 0.3}
                >
                    <sphereGeometry args={[1, 40, 40]} />
                    <MeshDistortMaterial
                        color='#0d0a26'
                        emissive='#2a1a6e'
                        emissiveIntensity={0.35}
                        roughness={0.15}
                        metalness={0.9}
                        distort={b.d}
                        speed={animate ? b.sp : 0}
                        envMapIntensity={1.4}
                    />
                </mesh>
            ))}
        </>
    )
}

function VenomBackground({ animate }) {
    return (
        <Canvas
            dpr={1}
            frameloop={animate ? 'always' : 'demand'}
            camera={{ position: [0, 0, 12], fov: 40 }}
            gl={{ alpha: true, antialias: true }}
            style={{ background: 'transparent', pointerEvents: 'none' }}
        >
            <Environment resolution={64} frames={1}>
                <Lightformer form='rect' intensity={3.5} color='#a78bfa' position={[0, 6, -5]} scale={[12, 4, 1]} />
                <Lightformer form='rect' intensity={2.4} color='#22d3ee' position={[-6, 0, 2]} rotation-y={Math.PI / 2} scale={[8, 4, 1]} />
                <Lightformer form='rect' intensity={2.4} color='#ec4899' position={[6, -2, 2]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
            </Environment>
            <VenomBlobs animate={animate} />
        </Canvas>
    )
}

/* ---------------------------------------------------------
   Morphing liquid shape on every card. `c` is the per-card
   state object created by the engine below.
--------------------------------------------------------- */
function Shape({ kind, c }) {
    const ref = useRef()
    const mat = useRef()
    const spin = useRef(0.3)
    const invalidate = useThree((s) => s.invalidate)

    useEffect(() => {
        c.invalidate = invalidate
        invalidate()
    }, [c, invalidate])

    useFrame((_, dt) => {
        const m = ref.current
        if (!m || !c.active) return // stops rendering while the card is off screen
        const k = Math.min(1, dt * 5)

        spin.current += ((c.hovered.current ? 2.4 : 0.3) - spin.current) * Math.min(1, dt * 3)
        m.rotation.y += dt * spin.current
        m.rotation.x += dt * spin.current * 0.45

        const s = c.hovered.current ? 1.18 : 1
        m.scale.setScalar(m.scale.x + (s - m.scale.x) * k)
        m.position.x += (c.pointer.current.x * 0.35 - m.position.x) * k
        m.position.y += (-c.pointer.current.y * 0.35 - m.position.y) * k

        // the liquid surface gets wilder on hover
        if (mat.current) {
            const target = c.hovered.current ? 0.62 : 0.36
            mat.current.distort += (target - mat.current.distort) * k
        }

        invalidate()
    })

    return (
        <mesh ref={ref} rotation={[0.6, 0.4, 0]}>
            {kind === 'blob' && <icosahedronGeometry args={[1.15, 16]} />}
            {kind === 'torus' && <torusGeometry args={[1, 0.46, 40, 80]} />}
            {kind === 'knot' && <torusKnotGeometry args={[0.85, 0.3, 140, 24, 2, 3]} />}
            <MeshDistortMaterial
                ref={mat}
                color='#0b0820'
                emissive='#3b1fa8'
                emissiveIntensity={0.3}
                roughness={0.1}
                metalness={0.95}
                distort={0.36}
                speed={2}
                envMapIntensity={1.7}
            />
        </mesh>
    )
}

function ShapeCanvas({ kind, c }) {
    return (
        <Canvas
            dpr={[1, 1.5]}
            frameloop='demand'
            camera={{ position: [0, 0, 4.4], fov: 40 }}
            gl={{ alpha: true, antialias: true }}
            style={{ background: 'transparent' }}
        >
            <Environment resolution={64} frames={1}>
                <Lightformer form='rect' intensity={4} color='#c4b5fd' position={[0, 5, -5]} scale={[10, 4, 1]} />
                <Lightformer form='rect' intensity={2.6} color='#22d3ee' position={[-5, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
                <Lightformer form='rect' intensity={2.8} color='#ec4899' position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
                <Lightformer form='ring' intensity={2} position={[0, -4, 3]} scale={4} />
            </Environment>
            <directionalLight position={[3, 4, 5]} intensity={0.8} />
            <Shape kind={kind} c={c} />
        </Canvas>
    )
}

const clamp01 = (v) => Math.min(1, Math.max(0, v))

/* ---- editable hero content (placeholder names / chips: change freely) ---- */
const PARTICIPANTS = [
    { n: 'Aarav', g: 'from-violet-500 to-indigo-500' },
    { n: 'Mia', g: 'from-cyan-400 to-blue-500' },
    { n: 'Sofia', g: 'from-pink-500 to-fuchsia-500' },
    { n: 'Noah', g: 'from-amber-400 to-orange-500' },
]
const CHIPS = ['HD video calls', 'Screen sharing', 'Live chat', 'Meeting recordings', 'Breakout rooms', 'Instant invites', 'Works in your browser', 'Team calendar']

/* glass "live meeting" mock that sits next to the headline */
function LiveCallPreview({ reduce }) {
    const [sec, setSec] = useState(0)
    useEffect(() => {
        if (reduce) return
        const t = setInterval(() => setSec((v) => v + 1), 1000)
        return () => clearInterval(t)
    }, [reduce])
    const speaking = Math.floor(sec / 3) % PARTICIPANTS.length
    const mm = String(Math.floor(sec / 60)).padStart(2, '0')
    const ss = String(sec % 60).padStart(2, '0')

    return (
        <motion.div
            animate={reduce ? undefined : { y: [0, -12, 0], rotate: [0, 0.8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className='w-full max-w-md justify-self-center rounded-[1.75rem] border border-white/25 p-4 lg:justify-self-end'
            style={{
                background: 'linear-gradient(165deg, rgba(48,43,99,.62), rgba(15,12,41,.8))',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 40px 80px -30px rgba(124,58,237,.7)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
            }}
        >
            <div className='mb-3 flex items-center justify-between text-xs font-semibold text-white'>
                <span className='flex items-center gap-2'>
                    <span className='relative flex h-2.5 w-2.5'>
                        <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75' />
                        <span className='relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-500' />
                    </span>
                    Live meeting preview
                </span>
                <span className='rounded-full bg-white/10 px-2.5 py-1 tabular-nums'>{mm}:{ss}</span>
            </div>

            <div className='grid grid-cols-2 gap-3'>
                {PARTICIPANTS.map((p, i) => {
                    const on = i === speaking
                    return (
                        <div
                            key={p.n}
                            className='relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border bg-black/30 transition-all duration-500'
                            style={{
                                borderColor: on ? 'rgba(103,232,249,.9)' : 'rgba(255,255,255,.14)',
                                boxShadow: on ? '0 0 26px -4px rgba(34,211,238,.6)' : 'none',
                            }}
                        >
                            <span className={`flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br ${p.g} text-xl font-bold text-white shadow-lg`}>
                                {p.n[0]}
                            </span>
                            <span className='absolute bottom-2 left-2 rounded-full bg-black/50 px-2 py-0.5 text-[11px] font-medium text-white'>{p.n}</span>
                            <span className='absolute bottom-2 right-2 flex h-4 items-end gap-0.5'>
                                {[0, 1, 2, 3].map((b) => (
                                    <span
                                        key={b}
                                        className='cf-bar block h-4 w-1 rounded-full bg-cyan-300'
                                        style={{ animationDelay: `${b * 0.13}s`, opacity: on ? 1 : 0.25, animationPlayState: on ? 'running' : 'paused' }}
                                    />
                                ))}
                            </span>
                        </div>
                    )
                })}
            </div>

            <div className='mt-4 flex items-center justify-center gap-3'>
                {[MicIcon, VideoIcon, MonitorUpIcon].map((Icon, i) => (
                    <span key={i} className='flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white'>
                        <Icon size={16} />
                    </span>
                ))}
                <span className='flex h-10 w-14 items-center justify-center rounded-full bg-rose-500 text-white'>
                    <PhoneOffIcon size={16} />
                </span>
            </div>
        </motion.div>
    )
}

const TITLE = 'Upgrade Your Plan'

const Pricing = () => {

    const reduce = useReducedMotion()
    const tableRef = useRef(null)
    const [slots, setSlots] = useState([])

    /* soft spotlight that follows the cursor across the whole table */
    const mx = useMotionValue(-600)
    const my = useMotionValue(-600)
    const spotlight = useMotionTemplate`radial-gradient(460px circle at ${mx}px ${my}px, rgba(167,139,250,0.16), transparent 70%)`

    const onMove = (e) => {
        if (reduce) return
        const r = e.currentTarget.getBoundingClientRect()
        mx.set(e.clientX - r.left)
        my.set(e.clientY - r.top)
    }

    const onLeave = () => {
        mx.set(-600)
        my.set(-600)
    }

    /* ------------------------------------------------------
       Engine for the Clerk cards (found in the DOM):
       - drops a 3D shape slot into each card
       - scroll reveal: every card has its own scroll window and its
         own direction (left / below / right)
       - idle "breathing" float + hover tilt / lift / dim,
         smoothed in one rAF loop
       Works in the window scroll or inside a scrolling <main>,
       because it reads positions every frame.
    ------------------------------------------------------ */
    useEffect(() => {
        const root = tableRef.current
        if (!root) return

        let raf = 0
        let prevEls = []

        const attach = () => {
            const list = Array.from(root.querySelectorAll(CARD_SEL))

            list.forEach((card, idx) => {
                if (card._c) return
                const c = {
                    hovered: { current: false },
                    pointer: { current: { x: 0, y: 0 } },
                    invalidate: null,
                    active: false,
                    slot: null,
                    p: reduce ? 1 : 0,
                    rx: 0, ry: 0, lift: 0, s: 1, dim: 1,
                    trx: 0, try: 0,
                    last: {},
                }
                card._c = c
                card.style.setProperty('--dir', String(DIRS[idx % DIRS.length]))

                const move = (e) => {
                    if (reduce) return
                    const r = card.getBoundingClientRect()
                    const x = e.clientX - r.left
                    const y = e.clientY - r.top
                    card.style.setProperty('--mx', `${x}px`)
                    card.style.setProperty('--my', `${y}px`)
                    c.try = (x / r.width - 0.5) * 12
                    c.trx = (y / r.height - 0.5) * -10
                    c.pointer.current = { x: (x / r.width - 0.5) * 2, y: (y / r.height - 0.5) * 2 }
                }
                const enter = () => { c.hovered.current = true }
                const leave = () => {
                    c.hovered.current = false
                    c.trx = 0
                    c.try = 0
                    c.pointer.current = { x: 0, y: 0 }
                }
                card.addEventListener('pointermove', move)
                card.addEventListener('pointerenter', enter)
                card.addEventListener('pointerleave', leave)
                c.cleanup = () => {
                    card.removeEventListener('pointermove', move)
                    card.removeEventListener('pointerenter', enter)
                    card.removeEventListener('pointerleave', leave)
                    if (c.slot) c.slot.remove()
                    delete card._c
                }
            })

            // make sure every card holds its shape slot (Clerk may re-render a card)
            list.forEach((card) => {
                const c = card._c
                if (!c.slot || !card.contains(c.slot)) {
                    const slot = document.createElement('div')
                    slot.className = 'confera-shape'
                    card.prepend(slot)
                    c.slot = slot
                }
            })

            // only touch React state when the set of slots actually changed
            const els = list.map((card) => card._c.slot)
            const same = els.length === prevEls.length && els.every((el, i) => el === prevEls[i])
            if (!same) {
                prevEls = els
                setSlots(list.map((card, i) => ({ el: card._c.slot, c: card._c, kind: SHAPES[i % SHAPES.length] })))
            }
        }

        const write = (card, c, name, value) => {
            if (c.last[name] !== value) {
                c.last[name] = value
                card.style.setProperty(name, value)
            }
        }

        const tick = (now) => {
            const list = Array.from(root.querySelectorAll(CARD_SEL)).filter((el) => el._c)
            const vh = window.innerHeight
            const anyHover = list.some((card) => card._c.hovered.current)

            list.forEach((card, i) => {
                const c = card._c
                const ref = (card.parentElement || card).getBoundingClientRect() // parent: not affected by the card's own transform

                let floatY = 0
                let floatRy = 0

                if (reduce) {
                    c.p = 1
                } else {
                    const end = vh * (0.78 - Math.min(i, 4) * 0.14)
                    const target = clamp01((vh - ref.top) / (vh - end))
                    c.p += (target - c.p) * 0.12
                    if (Math.abs(target - c.p) < 0.0005) c.p = target

                    const h = c.hovered.current
                    c.lift += ((h ? -16 : 0) - c.lift) * 0.15
                    c.s += ((h ? 1.03 : anyHover ? 0.975 : 1) - c.s) * 0.15
                    c.dim += ((anyHover && !h ? 0.72 : 1) - c.dim) * 0.15
                    const k = h ? 0.22 : 0.08
                    c.rx += (c.trx - c.rx) * k
                    c.ry += (c.try - c.ry) * k

                }

                write(card, c, '--p', c.p.toFixed(4))
                write(card, c, '--lift', `${(c.lift + floatY).toFixed(2)}px`)
                write(card, c, '--s', c.s.toFixed(4))
                write(card, c, '--dim', c.dim.toFixed(3))
                write(card, c, '--rx', `${c.rx.toFixed(2)}deg`)
                write(card, c, '--ry', `${(c.ry + floatRy).toFixed(2)}deg`)

                // pause the 3D canvas while the card is off screen
                const active = c.p > 0.02 && ref.bottom > -200 && ref.top < vh + 200
                if (active !== c.active) {
                    c.active = active
                    if (active && c.invalidate) c.invalidate()
                }
            })

            raf = requestAnimationFrame(tick)
        }

        attach()
        const observer = new MutationObserver(attach)
        observer.observe(root, { childList: true, subtree: true })
        raf = requestAnimationFrame(tick)

        const check = setTimeout(() => {
            if (!root.querySelector(CARD_SEL)) {
                console.warn('Pricing: no Clerk plan cards matched. Update CARD / CARD_SEL in Pricing.jsx to the card class shown in DevTools.')
            }
        }, 5000)

        return () => {
            clearTimeout(check)
            cancelAnimationFrame(raf)
            observer.disconnect()
            root.querySelectorAll(CARD_SEL).forEach((card) => card._c && card._c.cleanup())
            setSlots([])
        }
    }, [reduce])

    const item = {
        hidden: { opacity: 0, y: reduce ? 0 : 16 },
        show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
    }

    /* headline letters: each one flips up out of the dark, one after another */
    const letter = {
        hidden: { opacity: 0, y: reduce ? 0 : 70, rotateX: reduce ? 0 : -90 },
        show: {
            opacity: 1,
            y: 0,
            rotateX: 0,
            transition: { type: 'spring', stiffness: 160, damping: 14 },
        },
    }

    return (
        <div className='relative isolate max-w-6xl mx-auto w-full flex flex-col p-8'>

            <style>{styles}</style>

            {/* venom background: liquid blobs drifting behind everything */}
            <div aria-hidden className='pointer-events-none fixed inset-0 -z-10 overflow-hidden'>
                <VenomBackground animate={!reduce} />
            </div>

            {/* ambient glows on top of the blobs (drift slowly) */}
            <div aria-hidden className='pointer-events-none absolute inset-0 -z-10 overflow-hidden'>
                <motion.div
                    className='absolute left-[8%] top-0 h-80 w-80 rounded-full bg-violet-500/25 blur-[120px]'
                />
                <motion.div
                    className='absolute bottom-0 right-[8%] h-80 w-80 rounded-full bg-indigo-500/25 blur-[130px]'
                />
                <motion.div
                    className='absolute left-1/2 top-1/3 h-64 w-64 -translate-x-1/2 rounded-full bg-cyan-400/10 blur-[120px]'
                />
            </div>

            {/* header. Tall on purpose, so the plans arrive as you scroll */}
            <motion.div
                variants={headerVariants}
                initial='hidden'
                animate='show'
                className='flex min-h-[calc(100vh-10rem)] flex-col justify-center'
            >
                <div className='grid items-center gap-12 lg:grid-cols-[1.15fr_.85fr]'>
                <div>
                    <motion.span
                        variants={item}
                        className='mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/30 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md'
                    >
                        <motion.span
                            animate={reduce ? undefined : { rotate: [0, 18, -12, 0], scale: [1, 1.15, 1] }}
                            transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
                            className='flex text-violet-200'
                        >
                            <SparklesIcon size={12} />
                        </motion.span>
                        Plans &amp; billing
                    </motion.span>

                    <motion.h1
                        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.045 } } }}
                        aria-label={TITLE}
                        className='font-display text-5xl font-bold tracking-tight text-white md:text-7xl'
                        style={{ perspective: 800, textShadow: '0 4px 40px rgba(124,58,237,.65)' }}
                    >
                        {TITLE.split('').map((ch, i) => (
                            <motion.span
                                key={i}
                                aria-hidden
                                variants={letter}
                                className='inline-block'
                                style={{ transformOrigin: '50% 100%' }}
                            >
                                {ch === ' ' ? '\u00A0' : ch}
                            </motion.span>
                        ))}
                    </motion.h1>

                    <motion.p
                        variants={item}
                        className='mt-4 max-w-xl text-base text-white/85'
                        style={{ textShadow: '0 1px 16px rgba(8,6,30,.7)' }}
                    >
                        Choose the plan that's right for you and unlock all the features of CONFERA
                    </motion.p>
                </div>

                <motion.div variants={item}>
                    <LiveCallPreview reduce={reduce} />
                </motion.div>
                </div>

                {/* scroll hint */}
                <motion.div
                    variants={item}
                    aria-hidden
                    className='mt-12'
                >
                    <motion.div
                        animate={reduce ? undefined : { y: [0, 10, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                        className='flex h-12 w-7 items-start justify-center rounded-full border border-white/40 pt-2'
                    >
                        <span className='h-2 w-1 rounded-full bg-white/80' />
                    </motion.div>
                </motion.div>

                {/* feature chips scrolling sideways */}
                <motion.div
                    variants={item}
                    aria-hidden
                    className='mt-14 overflow-hidden'
                    style={{ maskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent)' }}
                >
                    <div className='cf-marquee gap-3'>
                        {[...CHIPS, ...CHIPS].map((t, i) => (
                            <span key={i} className='mr-3 whitespace-nowrap rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white'>
                                {t}
                            </span>
                        ))}
                    </div>
                </motion.div>
            </motion.div>

            {/* pricing table with cursor spotlight behind the cards */}
            <motion.div
                ref={tableRef}
                onMouseMove={onMove}
                onMouseLeave={onLeave}
                className='confera-pricing relative pb-32'
            >
                {!reduce && (
                    <motion.div
                        aria-hidden
                        className='pointer-events-none absolute -inset-8 z-0 rounded-[2rem]'
                        style={{ backgroundImage: spotlight }}
                    />
                )}

                <div className='relative z-10'>
                    <PricingTable
                        highlightedPlan={HIGHLIGHT_PLAN}
                        appearance={{
                            variables: {
                                colorPrimary: '#7c3aed',
                                colorBackground: '#0f0c29',
                                colorText: '#ffffff',
                                colorTextSecondary: 'rgba(255,255,255,0.85)',
                                borderRadius: '1.75rem',
                            },
                            elements: {
                                pricingTableCard: 'confera-card',
                            },
                        }}
                    />
                </div>
            </motion.div>

            {/* 3D shapes are rendered into the slots placed inside each Clerk card */}
            {slots.map((s, i) => createPortal(<ShapeCanvas kind={s.kind} c={s.c} />, s.el, `shape-${i}`))}

        </div>
    )
}

export default Pricing