import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

/* ---------- data ---------- */
const columns = [
  {
    title: "Product",
    links: [
      { label: "Dashboard", to: "/dashboard" },
      { label: "Sessions", to: "/sessions" },
      { label: "Contacts", to: "/contacts" },
      { label: "Pricing", to: "/pricing" },
      { label: "Testimonials", to: "#testimonials" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Help center", to: "#" },
      { label: "Guides", to: "#" },
      { label: "Blog", to: "#" },
      { label: "System status", to: "#" },
    ],
  },
  {
    title: "Features",
    links: [
      { label: "Video meetings", to: "#" },
      { label: "AI assistant", to: "#" },
      { label: "Session history", to: "/sessions" },
      { label: "Email invites", to: "#" },
    ],
  },
];

const socials = [
  {
    name: "X",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
        <path d="M9 18c-4.51 2-5-2-7-2" />
      </svg>
    ),
  },
  {
    name: "LinkedIn",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect width="4" height="12" x="2" y="9" />
        <circle cx="4" cy="4" r="2" />
      </svg>
    ),
  },
  {
    name: "YouTube",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    href: "#",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
      </svg>
    ),
  },
];

/* ---------- motion variants ---------- */
const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const wordmark = "CONFERA".split("");

/* ---------- small pieces ---------- */
const FooterLink = ({ to, label }) => {
  const isInternal = to.startsWith("/");
  const content = (
    <motion.span
      className="group relative inline-flex items-center gap-2 text-sm text-white/60"
      initial="rest"
      whileHover="hover"
      whileFocus="hover"
      animate="rest"
    >
      <motion.span
        variants={{ rest: { x: 0, color: "rgba(255,255,255,0.6)" }, hover: { x: 6, color: "#ffffff" } }}
        transition={{ type: "spring", stiffness: 400, damping: 26 }}
        className="relative"
      >
        {label}
        <motion.span
          variants={{ rest: { scaleX: 0 }, hover: { scaleX: 1 } }}
          transition={{ duration: 0.25 }}
          className="absolute -bottom-0.5 left-0 h-px w-full origin-left bg-gradient-to-r from-[#a78bfa] via-[#8b5cf6] to-[#6366f1]"
        />
      </motion.span>
    </motion.span>
  );

  return isInternal ? (
    <Link to={to} className="outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded">
      {content}
    </Link>
  ) : (
    <a href={to} className="outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded">
      {content}
    </a>
  );
};

const Wordmark = ({ reduce }) => (
  <motion.div
    aria-hidden="true"
    className="relative mt-4 flex select-none justify-center overflow-hidden pb-2"
    variants={container}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.4 }}
  >
    {/* soft glow behind the wordmark */}
    <div className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto h-full max-h-56 w-full max-w-3xl rounded-full bg-[#8b5cf6]/30 blur-[150px]" />
    <div className="pointer-events-none absolute bottom-0 left-1/4 h-40 w-72 rounded-full bg-[#6366f1]/20 blur-[140px]" />

    {wordmark.map((letter, i) => (
      <motion.span
        key={i}
        variants={{
          hidden: { y: reduce ? 0 : "60%", opacity: 0 },
          show: { y: 0, opacity: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
        }}
        whileHover={
          reduce
            ? undefined
            : { y: -14, color: "rgba(255,255,255,0.95)", transition: { type: "spring", stiffness: 300, damping: 14 } }
        }
        className="relative inline-block cursor-default font-extrabold leading-[0.8] text-transparent text-[clamp(3rem,15vw,15rem)] [-webkit-text-stroke:1.5px_rgba(255,255,255,0.22)]"
      >
        {letter}
      </motion.span>
    ))}
  </motion.div>
);

/* ---------- main ---------- */
const Footer = () => {
  const reduce = useReducedMotion();

  return (
    <div className="px-4 pt-10">
      <motion.footer
        className="relative mx-auto w-full max-w-[1350px] overflow-hidden rounded-t-[2.5rem] border border-b-0 border-white/10 bg-white/[0.04] px-4 pt-10 text-white shadow-[0_-20px_60px_-20px_rgba(48,43,99,0.8)] backdrop-blur-xl sm:px-8 md:px-16 lg:px-24 lg:pt-14"
        style={{
          backgroundImage:
            "linear-gradient(135deg, rgba(15,12,41,0.85) 0%, rgba(48,43,99,0.65) 50%, rgba(36,36,62,0.85) 100%)",
        }}
        initial={{ opacity: 0, y: reduce ? 0 : 60 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* top gradient line, same accent as the navbar */}
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent" />

        <motion.div
          className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:gap-12 lg:grid-cols-6"
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
        >
          {/* Brand */}
          <div className="space-y-6 lg:col-span-3">
            <motion.div variants={item}>
              <Link to="/dashboard" className="inline-flex items-center gap-2 outline-none focus-visible:ring-2 focus-visible:ring-white/40 rounded-full">
                <motion.span
                  whileHover={{ rotate: -12, scale: 1.1 }}
                  transition={{ type: "spring", stiffness: 300, damping: 12 }}
                  className="inline-flex"
                >
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ff5a1f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 14v-2a9 9 0 0 1 18 0v2" />
                    <path d="M21 16a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2z" />
                    <path d="M3 16a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2z" />
                    <path d="M18 18v1a3 3 0 0 1-3 3h-2" />
                  </svg>
                </motion.span>
                <span className="text-2xl font-extrabold tracking-tight text-[#0a84ff]">CONFERA</span>
              </Link>
            </motion.div>

            <motion.p variants={item} className="max-w-96 text-sm/6 text-white/60">
              Video meetings, shared sessions and an AI assistant in one place, so your team spends less time
              setting up calls and more time talking.
            </motion.p>

            <motion.div variants={item} className="flex items-center gap-3">
              {socials.map((s) => (
                <motion.a
                  key={s.name}
                  href={s.href}
                  aria-label={s.name}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/70 outline-none backdrop-blur focus-visible:ring-2 focus-visible:ring-white/50"
                  whileHover={{
                    y: reduce ? 0 : -4,
                    scale: 1.1,
                    color: "#ffffff",
                    backgroundColor: "rgba(139,92,246,0.35)",
                    borderColor: "rgba(255,255,255,0.35)",
                  }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 400, damping: 18 }}
                >
                  {s.icon}
                </motion.a>
              ))}
            </motion.div>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 items-start gap-8 md:grid-cols-3 md:gap-12 lg:col-span-3 lg:gap-16">
            {columns.map((col, idx) => (
              <motion.div
                key={col.title}
                variants={item}
                className={idx === 2 ? "col-span-2 md:col-span-1" : ""}
              >
                <h3 className="mb-4 text-sm font-medium text-white">{col.title}</h3>
                <ul className="space-y-3">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <FooterLink {...l} />
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Bottom bar */}
        <motion.div
          className="mx-auto mt-12 flex max-w-7xl flex-col items-start justify-between gap-2 border-t border-white/10 pt-4 sm:flex-row sm:items-center"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
        >
          <p className="text-sm text-white/50">© 2026 Confera. All rights reserved.</p>
        </motion.div>

        <Wordmark reduce={reduce} />
      </motion.footer>
    </div>
  );
};

export default Footer;
