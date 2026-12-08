// src/components/Navbar.jsx
// npm i framer-motion lucide-react

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  LayoutDashboardIcon,
  HistoryIcon,
  Sparkles,
  Mail,
  Quote,
  Video,
  LogIn,
  Presentation,
  CalendarPlus,
  Download,
  ChevronDown,
  ChevronLeft,
  ArrowRight,
  Sun,
  Moon,
} from "lucide-react";
import { UserButton, useUser } from "@clerk/react-router";

import { assets } from "../assets/assets";
import useTheme from "../hooks/useTheme";
import useCompact from "../hooks/useCompact";

// ============================================================
// NAV ITEMS
// `hover` = keyframes the icon plays on hover (each ends where it started)
// ============================================================

// Where "Download app" points. Set VITE_APP_DOWNLOAD_URL in .env
const DOWNLOAD_URL = import.meta.env.VITE_APP_DOWNLOAD_URL || "#";

// Instant meeting id like "abc-defg-hij" (matches the /meeting/:meetingId route)
// TODO: if your backend creates meetings, replace this with your API call
const makeMeetingId = () => {
  const L = "abcdefghijklmnopqrstuvwxyz";
  const part = (n) =>
    Array.from(crypto.getRandomValues(new Uint8Array(n)), (v) => L[v % 26]).join("");
  return `${part(3)}-${part(4)}-${part(3)}`;
};

// Each row is a route (`to`), an external link (`href`) or an in-menu action
const MEET_MENU = [
  { id: "join", label: "Join a meeting", icon: LogIn, action: "join" },
  { id: "host", label: "Host a meeting", icon: Presentation, action: "host" },
  {
    id: "schedule",
    label: "Schedule a meeting",
    icon: CalendarPlus,
    to: "/dashboard?action=schedule",
  },
  { id: "download", label: "Download app", icon: Download, href: DOWNLOAD_URL },
];

const ITEMS = [
  {
    id: "dashboard",
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboardIcon,
    hover: { scale: [1, 1.25, 1], rotate: [0, -8, 8, 0] },
  },
  {
    id: "sessions",
    to: "/sessions",
    label: "Sessions",
    icon: HistoryIcon,
    hover: { scale: [1, 1.15, 1], rotate: [0, -45, 0] },
  },
  {
    id: "pricing",
    to: "/pricing",
    label: "Pricing",
    icon: Sparkles,
    hover: { scale: [1, 1.35, 1], rotate: [0, 25, 0] },
  },
  {
    id: "testimonials",
    to: "/dashboard#testimonials",
    label: "Testimonials",
    icon: Quote,
    hover: { scale: [1, 1.2, 1], rotate: [0, -12, 12, 0] },
  },
  {
    id: "meet",
    label: "Meet",
    icon: Video,
    menu: MEET_MENU,
    hover: { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] },
  },
  {
    id: "contacts",
    to: "/contacts",
    label: "Contacts",
    icon: Mail,
    hover: { scale: [1, 1.2, 1], y: [0, -4, 0], rotate: [0, -6, 0] },
  },
];

// ============================================================
// CONSTANTS
// ============================================================

const FAR = 99999;
const SPRING = { stiffness: 320, damping: 24, mass: 0.6 };
const SIZE = { desktop: 44, compact: 36 };
const PEAK_WIDTH = 132;
const PILL_H = { desktop: 60, compact: 52 };

const GLASS_FRAME =
  "border border-black/10 text-neutral-900 backdrop-blur-xl " +
  "shadow-[0_8px_32px_rgba(20,30,60,0.18),inset_0_1px_0_rgba(255,255,255,0.9)] " +
  "transition-colors duration-300 " +
  "dark:border-violet-200/20 dark:text-white " +
  "dark:shadow-[0_8px_32px_rgba(10,6,40,0.55),inset_0_1px_0_rgba(196,181,253,0.28)]";

const BG_REST = "bg-white/70 dark:bg-violet-300/10";
const BG_SCROLLED = "bg-white/90 dark:bg-violet-300/15";
const BG_HOVER = "hover:bg-white/90 dark:hover:bg-violet-300/15";

const FOCUS_RING =
  "outline-none focus-visible:ring-2 " +
  "focus-visible:ring-neutral-900/60 dark:focus-visible:ring-white/80";

// ============================================================
// THEME ICON
// ============================================================

function ThemeIcon({ theme, size = 19 }) {
  return (
    <span className="relative flex h-full w-full items-center justify-center">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          className="flex"
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          {theme === "dark" ? (
            <Moon size={size} strokeWidth={2} />
          ) : (
            <Sun size={size} strokeWidth={2} />
          )}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

// ============================================================
// DOCK ITEM
// ============================================================

function DockItem({ item, index, mouseX, active, compact, reduce, onOverlay }) {
  const ref = useRef(null);
  const wrapRef = useRef(null);
  const Icon = item.icon;
  const isMenu = Boolean(item.menu);

  const [hovered, setHovered] = useState(false);
  const [ripples, setRipples] = useState([]);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("menu"); // "menu" | "join"
  const [joinId, setJoinId] = useState("");
  const [menuLeft, setMenuLeft] = useState(0);
  const navigate = useNavigate();

  const base = compact ? SIZE.compact : SIZE.desktop;
  const peak = compact || reduce ? base : PEAK_WIDTH;
  const lift = compact || reduce ? 0 : -4;

  const distance = useTransform(mouseX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    return box ? x - (box.left + box.width / 2) : FAR;
  });

  const width = useSpring(
    useTransform(distance, [-150, 0, 150], [base, peak, base]),
    SPRING
  );
  const y = useSpring(
    useTransform(distance, [-150, 0, 150], [0, lift, 0]),
    SPRING
  );

  const labelOpacity = useTransform(width, [84, 120], [0, 1]);
  const labelX = useTransform(width, [84, 120], [-8, 0]);

  const playHover = hovered && !reduce;

  // Dropdown: close on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        ref.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // Click ripple, starts where the pointer landed
  const addRipple = (e) => {
    if (reduce) return;
    const box = e.currentTarget.getBoundingClientRect();
    setRipples((r) => [
      ...r,
      { id: performance.now(), x: e.clientX - box.left, y: e.clientY - box.top },
    ]);
  };

  const closeMenu = () => setOpen(false);

  // Open/close; on open, nudge the panel so it never leaves the screen
  const toggleMenu = () => {
    if (!open) {
      const box = ref.current.getBoundingClientRect();
      const panelW = Math.min(240, window.innerWidth - 24);
      const left = Math.min(
        Math.max(box.left, 12),
        window.innerWidth - 12 - panelW
      );
      setMenuLeft(left - box.left);
      setView("menu");
      setJoinId("");
    }
    setOpen((o) => !o);
  };

  const handleHost = () => {
    closeMenu();
    navigate(`/meeting/${makeMeetingId()}`);
  };

  const handleJoin = (e) => {
    e.preventDefault();
    // accepts a bare id or a pasted meeting link
    const id = joinId.trim().split("/").filter(Boolean).pop();
    if (!id) return;
    closeMenu();
    navigate(`/meeting/${encodeURIComponent(id)}`);
  };

  const rowClass = `flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold transition-colors hover:bg-indigo-50 dark:hover:bg-violet-300/15 ${FOCUS_RING}`;

  // Menu item is a button; everything else is a router Link
  const Tag = isMenu ? "button" : Link;
  const tagProps = isMenu
    ? {
        type: "button",
        onClick: toggleMenu,
        "aria-haspopup": "menu",
        "aria-expanded": open,
      }
    : { to: item.to, "aria-current": active ? "page" : undefined };

  return (
    <motion.div
      ref={wrapRef}
      initial={{ scale: 0.4, opacity: 0, y: 16 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{
        type: "spring",
        stiffness: 300,
        damping: 18,
        delay: reduce ? 0 : 0.35 + index * 0.08,
      }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{ width, y, height: base }}
      className="relative shrink-0"
    >
      <motion.div whileTap={{ scale: 0.9 }} className="h-full w-full">
        <Tag
          ref={ref}
          {...tagProps}
          aria-label={item.label}
          onPointerDown={addRipple}
          className={`
            group relative flex h-full w-full items-center justify-start
            overflow-hidden rounded-full text-left text-neutral-800 dark:text-white
            transition-colors duration-300
            ${FOCUS_RING}
            ${
              active
                ? ""
                : open
                ? "bg-black/5 dark:bg-violet-300/10"
                : "hover:bg-black/5 dark:hover:bg-violet-300/10"
            }
          `}
        >
          {/* Active pill: slides between routes */}
          {active && (
            <motion.span
              layoutId="active-pill"
              className="
                absolute inset-0 bg-black/10
                shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]
                dark:bg-violet-300/20
                dark:shadow-[inset_0_1px_0_rgba(221,214,254,0.35)]
              "
              style={{ borderRadius: 9999 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
            />
          )}

          {/* Active dot: glows and follows the pill */}
          {active && (
            <motion.span
              layoutId="active-dot"
              aria-hidden
              className="absolute bottom-[3px] z-10 h-1 w-1 rounded-full bg-indigo-500 shadow-[0_0_8px_2px_rgba(99,102,241,0.7)] dark:bg-violet-300 dark:shadow-[0_0_10px_2px_rgba(167,139,250,0.85)]"
              style={{ left: base / 2 - 2 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
            />
          )}

          {/* Fixed icon area */}
          <span
            className="relative z-10 flex shrink-0 items-center justify-center"
            style={{ width: base, height: base }}
          >
            <motion.span
              className="flex"
              animate={
                playHover
                  ? item.hover
                  : { scale: active ? 1.1 : 1, rotate: 0, y: 0 }
              }
              transition={
                playHover
                  ? { duration: 0.55, ease: "easeInOut" }
                  : { type: "spring", stiffness: 400, damping: 15 }
              }
            >
              <Icon size={compact ? 17 : 18} strokeWidth={2} />
            </motion.span>

            {/* Phones have no label, so a tiny chevron marks the dropdown */}
            {compact && isMenu && (
              <motion.span
                aria-hidden
                className="absolute bottom-[5px] right-[5px] flex opacity-70"
                animate={{ rotate: open ? 180 : 0 }}
              >
                <ChevronDown size={9} strokeWidth={3} />
              </motion.span>
            )}
          </span>

          {/* Label (+ chevron for the dropdown) */}
          <motion.span
            style={{ opacity: labelOpacity, x: labelX }}
            className="relative z-10 hidden whitespace-nowrap pr-4 text-sm font-medium sm:inline-flex sm:items-center sm:gap-1"
          >
            {item.label}
            {isMenu && (
              <motion.span
                aria-hidden
                className="flex"
                animate={{ rotate: open ? 180 : 0 }}
                transition={{ type: "spring", stiffness: 400, damping: 22 }}
              >
                <ChevronDown size={15} strokeWidth={2.5} />
              </motion.span>
            )}
          </motion.span>

          {/* Click ripples */}
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              aria-hidden
              className="pointer-events-none absolute z-0 rounded-full bg-indigo-400/40 dark:bg-violet-300/35"
              style={{ left: r.x - 20, top: r.y - 20, width: 40, height: 40 }}
              initial={{ scale: 0, opacity: 0.7 }}
              animate={{ scale: 5, opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              onAnimationComplete={() =>
                setRipples((rs) => rs.filter((x) => x.id !== r.id))
              }
            />
          ))}
        </Tag>
      </motion.div>

      {/* ================= DROPDOWN MENU ================= */}
      <AnimatePresence>
        {isMenu && open && (
          <motion.div
            role="menu"
            aria-label={item.label}
            initial={{ opacity: 0, y: -10, scale: 0.94, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -8, scale: 0.96, filter: "blur(4px)" }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            onPointerEnter={onOverlay}
            onPointerMove={(e) => e.stopPropagation()}
            style={{
              left: menuLeft,
              width: "min(15rem, calc(100vw - 1.5rem))",
              transformOrigin: `${base / 2 - menuLeft}px top`,
            }}
            className="
              absolute top-[calc(100%+14px)] z-50
              rounded-2xl border border-black/10 bg-white/95 p-2
              text-slate-900 backdrop-blur-xl
              shadow-[0_16px_40px_rgba(20,30,60,0.22)]
              dark:border-violet-200/20 dark:bg-[#231f4d]/95 dark:text-white
              dark:shadow-[0_16px_40px_rgba(10,6,40,0.6),inset_0_1px_0_rgba(196,181,253,0.2)]
            "
          >
            <AnimatePresence mode="wait" initial={false}>
              {view === "menu" ? (
                <motion.div
                  key="menu"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.16 }}
                >
                  {item.menu.map((m, i) => {
                    const MIcon = m.icon;
                    const inner = (
                      <>
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-violet-300/15 dark:text-violet-200">
                          <MIcon size={16} strokeWidth={2.2} />
                        </span>
                        {m.label}
                      </>
                    );

                    let row;
                    if (m.to) {
                      row = (
                        <Link
                          role="menuitem"
                          to={m.to}
                          onClick={closeMenu}
                          className={rowClass}
                        >
                          {inner}
                        </Link>
                      );
                    } else if (m.href) {
                      row = (
                        <a
                          role="menuitem"
                          href={m.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={closeMenu}
                          className={rowClass}
                        >
                          {inner}
                        </a>
                      );
                    } else {
                      row = (
                        <button
                          type="button"
                          role="menuitem"
                          onClick={
                            m.action === "join" ? () => setView("join") : handleHost
                          }
                          className={rowClass}
                        >
                          {inner}
                        </button>
                      );
                    }

                    return (
                      <motion.div
                        key={m.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{
                          delay: reduce ? 0 : 0.05 + i * 0.05,
                          duration: 0.25,
                        }}
                        whileHover={reduce ? undefined : { x: 4 }}
                      >
                        {row}
                      </motion.div>
                    );
                  })}
                </motion.div>
              ) : (
                <motion.form
                  key="join"
                  onSubmit={handleJoin}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 16 }}
                  transition={{ duration: 0.16 }}
                  className="p-1"
                >
                  <button
                    type="button"
                    onClick={() => setView("menu")}
                    className={`mb-2 flex items-center gap-1 rounded-lg px-1.5 py-1 text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-violet-200/80 dark:hover:text-white ${FOCUS_RING}`}
                  >
                    <ChevronLeft size={14} strokeWidth={2.5} />
                    Back
                  </button>

                  <label htmlFor="meet-join-id" className="sr-only">
                    Meeting ID or link
                  </label>
                  <input
                    id="meet-join-id"
                    autoFocus
                    value={joinId}
                    onChange={(e) => setJoinId(e.target.value)}
                    placeholder="Meeting ID or link"
                    autoComplete="off"
                    className="w-full rounded-xl border border-black/10 bg-white px-3 py-2.5 text-sm font-medium outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-indigo-400/60 dark:border-violet-200/20 dark:bg-white/5 dark:placeholder:text-violet-200/40 dark:focus:ring-violet-300/60"
                  />

                  <button
                    type="submit"
                    disabled={!joinId.trim()}
                    className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition-opacity hover:bg-indigo-500 disabled:opacity-40 dark:bg-violet-500 dark:hover:bg-violet-400 ${FOCUS_RING}`}
                  >
                    Join meeting
                    <ArrowRight size={15} strokeWidth={2.5} />
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================================
// THEME TOGGLE
// ============================================================

function ThemeToggle({ theme, onToggle, reduce, variant, compactSize }) {
  const label =
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  // Inside the dock (phones)
  if (variant === "dock") {
    return (
      <motion.button
        type="button"
        onClick={onToggle}
        aria-label={label}
        initial={{ scale: 0.4, opacity: 0, y: 16 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 18,
          delay: reduce ? 0 : 0.35 + ITEMS.length * 0.08,
        }}
        whileTap={{ scale: 0.82, rotate: 30 }}
        style={{ width: compactSize, height: compactSize }}
        className={`
          flex shrink-0 items-center justify-center rounded-full
          text-neutral-800 transition-colors duration-300
          hover:bg-black/5 dark:text-white dark:hover:bg-white/10
          sm:hidden ${FOCUS_RING}
        `}
      >
        <ThemeIcon theme={theme} size={17} />
      </motion.button>
    );
  }

  // Separate pill (tablet / desktop)
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      aria-label={label}
      initial={{ x: 40, opacity: 0, scale: 0.9 }}
      animate={{ x: 0, opacity: 1, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        mass: 0.7,
        delay: 0.25,
      }}
      whileHover={reduce ? undefined : { scale: 1.08, y: -2, rotate: 12 }}
      whileTap={{ scale: 0.88, rotate: -20 }}
      className={`
        pointer-events-auto relative hidden h-[60px] w-[60px] shrink-0
        items-center justify-center rounded-full sm:flex
        ${GLASS_FRAME} ${BG_REST} ${BG_HOVER} ${FOCUS_RING}
      `}
    >
      {/* Slow breathing halo */}
      {!reduce && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-full border border-indigo-400/40 dark:border-violet-300/50"
          animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
          transition={{
            duration: 2.4,
            repeat: Infinity,
            repeatDelay: 3,
            ease: "easeOut",
          }}
        />
      )}
      <ThemeIcon theme={theme} />
    </motion.button>
  );
}

// ============================================================
// NAVBAR
// ============================================================

const Navbar = () => {
  const { isLoaded, isSignedIn, user } = useUser();

  const location = useLocation();
  const compact = useCompact();
  const reduce = useReducedMotion();
  const { theme, toggle } = useTheme();

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Dock magnification + cursor spotlight
  const mouseX = useMotionValue(FAR);
  const spotX = useMotionValue(0);
  const spotOpacity = useSpring(0, { stiffness: 200, damping: 26 });
  const spotlight = useMotionTemplate`radial-gradient(120px circle at ${spotX}px 50%, var(--spot), transparent 70%)`;

  // Scroll: progress bar + hide on scroll down, show on scroll up
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.3,
  });

  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(latest > 24);
    if (latest > prev && latest > 120) setHidden(true);
    else if (latest < prev) setHidden(false);
  });

  const userName =
    user?.fullName ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "User";

  const pillH = compact ? PILL_H.compact : PILL_H.desktop;

  return (
    <>
      {/* Page scroll progress: thin gradient line at the very top */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-violet-500 via-indigo-400 to-sky-400"
      />

      {/* sticky (not fixed) so page content is never hidden underneath */}
      <motion.header
        animate={{ y: hidden ? -130 : 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
        onFocusCapture={() => setHidden(false)}
        className="pointer-events-none sticky top-0 z-40 mx-auto w-full max-w-305 px-3 pt-3"
      >
        {/* Ambient colour spots that sit behind the pills and drift slowly */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 overflow-visible">
          <motion.span
            className="absolute left-[8%] top-3 h-20 w-56 rounded-full bg-indigo-400/25 blur-3xl dark:bg-indigo-500/30"
            animate={reduce ? undefined : { x: [0, 30, 0], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            className="absolute left-1/2 top-2 h-24 w-72 -translate-x-1/2 rounded-full bg-violet-400/30 blur-3xl dark:bg-violet-500/35"
            animate={reduce ? undefined : { scale: [1, 1.15, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.span
            className="absolute right-[8%] top-3 h-20 w-56 rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-fuchsia-500/25"
            animate={reduce ? undefined : { x: [0, -30, 0], opacity: [0.7, 1, 0.7] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        <div className="flex items-center justify-between gap-2">
          {/* ================= LOGO ================= */}
          <motion.div
            initial={{ x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.25 }}
            whileHover={reduce ? undefined : { scale: 1.04, rotate: -1.5 }}
            whileTap={{ scale: 0.96 }}
            className="pointer-events-auto hidden sm:block"
          >
            <Link
              to="/dashboard"
              aria-label="Go to dashboard"
              style={{ height: PILL_H.desktop }}
              className={`flex items-center rounded-full px-5 ${GLASS_FRAME} ${scrolled ? BG_SCROLLED : BG_REST} ${FOCUS_RING}`}
            >
              <img src={assets.logo} alt="Logo" className="h-auto w-32" />
            </Link>
          </motion.div>

          {/* ================= DOCK + THEME ================= */}
          {isSignedIn ? (
            <div className="flex items-center gap-1.5">
              <motion.nav
                aria-label="Primary"
                initial={{ y: -90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  y: { type: "spring", stiffness: 140, damping: 18, delay: 0.2 },
                  opacity: { delay: 0.2 },
                }}
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse" || reduce) return;
                  mouseX.set(e.clientX);
                  spotX.set(e.clientX - e.currentTarget.getBoundingClientRect().left);
                  spotOpacity.set(1);
                }}
                onPointerLeave={() => {
                  mouseX.set(FAR);
                  spotOpacity.set(0);
                }}
                style={{ height: pillH }}
                className={`pointer-events-auto relative flex items-center gap-0.5 rounded-full px-2 sm:gap-1 ${GLASS_FRAME} ${scrolled ? BG_SCROLLED : BG_REST}`}
              >
                {/* Effects layer: cursor spotlight + periodic light sweep */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-full"
                >
                  <motion.span
                    className="absolute inset-0 [--spot:rgba(99,102,241,0.30)] dark:[--spot:rgba(167,139,250,0.42)]"
                    style={{ background: spotlight, opacity: spotOpacity }}
                  />
                  {!reduce && (
                    <motion.span
                      className="absolute inset-y-0 left-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/60 to-transparent dark:via-violet-200/30"
                      initial={{ x: "-200%" }}
                      animate={{ x: "1400%" }}
                      transition={{
                        duration: 1.4,
                        delay: 1.6,
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 7,
                      }}
                    />
                  )}
                </span>

                {ITEMS.map((item, i) => (
                  <DockItem
                    key={item.id}
                    item={item}
                    index={i}
                    mouseX={mouseX}
                    active={
                      !item.menu &&
                      (item.id === "testimonials"
                        ? location.pathname === "/dashboard" && location.hash === "#testimonials"
                        : location.pathname === item.to && location.hash !== "#testimonials")
                    }
                    onOverlay={() => {
                      mouseX.set(FAR);
                      spotOpacity.set(0);
                    }}
                    compact={compact}
                    reduce={reduce}
                  />
                ))}

                <ThemeToggle
                  variant="dock"
                  theme={theme}
                  onToggle={toggle}
                  reduce={reduce}
                  compactSize={SIZE.compact}
                />
              </motion.nav>

              <ThemeToggle
                variant="pill"
                theme={theme}
                onToggle={toggle}
                reduce={reduce}
              />
            </div>
          ) : (
            <div className="pointer-events-auto ml-auto">
              <ThemeToggle
                variant="pill"
                theme={theme}
                onToggle={toggle}
                reduce={reduce}
              />
            </div>
          )}

          {/* ================= PROFILE ================= */}
          {isLoaded && (isSignedIn ? (
            <motion.div
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.25 }}
              whileHover={reduce ? undefined : { y: -2 }}
              style={{ height: pillH }}
              className={`pointer-events-auto flex items-center gap-3 rounded-full px-2.5 sm:px-4 ${GLASS_FRAME} ${scrolled ? BG_SCROLLED : BG_REST}`}
            >
              {/* Words blur in one after the other */}
              <span className="hidden gap-1 text-sm font-medium tracking-wide lg:flex">
                {["Welcome,", userName].map((word, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ delay: 0.6 + i * 0.14, duration: 0.5, ease: "easeOut" }}
                  >
                    {word}
                  </motion.span>
                ))}
              </span>

              {/* Avatar with a live status ping */}
              <motion.span
                className="relative flex"
                whileHover={reduce ? undefined : { scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
              >
                <UserButton afterSignOutUrl="/login" />
                <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                  {!reduce && (
                    <motion.span
                      className="absolute inline-flex h-full w-full rounded-full bg-emerald-400"
                      animate={{ scale: [1, 2.4], opacity: [0.6, 0] }}
                      transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
                    />
                  )}
                  <span className="relative h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-neutral-900" />
                </span>
              </motion.span>
            </motion.div>
          ) : (
            <motion.div
              initial={{ x: 40, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.25 }}
              style={{ height: pillH }}
              className={`pointer-events-auto flex items-center rounded-full px-4 ${GLASS_FRAME} ${scrolled ? BG_SCROLLED : BG_REST}`}
            >
              <Link
                to="/login"
                className="flex items-center gap-2 text-sm font-medium"
                aria-label="Log in"
              >
                <LogIn size={16} />
                <span>Log in</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.header>
    </>
  );
};

export default Navbar;
