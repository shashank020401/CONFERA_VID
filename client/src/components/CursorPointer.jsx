import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * VelocitySquishCursor
 *
 * A single additive overlay element that follows the pointer and deforms along
 * its own direction of travel: atan2 of the delta gives the angle, speed drives
 * scaleX up and scaleY down. The native cursor is never hidden.
 *
 * Props
 *  size    – diameter in CSS px (default 34)
 *  follow  – 0..1 easing per frame toward the pointer (default 0.16)
 *  deform  – 0..1+ strength of the squish (default 0.72)
 *  blend   – use mix-blend-mode: difference (default true)
 *  color   – fill colour (default #FFFFFF)
 */

const MQ_POINTER = "(hover: hover) and (pointer: fine)";
const MQ_REDUCED = "(prefers-reduced-motion: reduce)";
const INTERACTIVE = "a, button, input";

export default function CursorPointer({
  size = 34,
  follow = 0.16,
  deform = 0.72,
  blend = true,
  color = "#FFFFFF",
}) {
  const [enabled, setEnabled] = useState(false);
  const elRef = useRef(null);

  // Mount only for fine, hover-capable pointers and when motion is allowed.
  // Re-checked whenever either media query changes.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;

    const pointerMq = window.matchMedia(MQ_POINTER);
    const reducedMq = window.matchMedia(MQ_REDUCED);
    const update = () => setEnabled(pointerMq.matches && !reducedMq.matches);

    update();
    pointerMq.addEventListener("change", update);
    reducedMq.addEventListener("change", update);
    return () => {
      pointerMq.removeEventListener("change", update);
      reducedMq.removeEventListener("change", update);
    };
  }, []);

  // Animation: one rAF loop, pointer listeners, full cleanup.
  useEffect(() => {
    if (!enabled) return undefined;
    const el = elRef.current;
    if (!el) return undefined;

    const state = {
      tx: 0, // target (pointer) position
      ty: 0,
      x: 0, // eased position
      y: 0,
      angle: 0,
      stretch: 0, // smoothed deformation amount
      hover: 0, // 0..1 interactive-hover reaction
      hoverTarget: 0,
      seen: false,
      raf: 0,
    };

    const render = () => {
      el.style.transform =
        `translate3d(${state.x}px, ${state.y}px, 0) ` +
        `translate(-50%, -50%) rotate(${state.angle}rad) ` +
        `scale(${(1 + state.stretch) * (1 + state.hover * 0.3)}, ` +
        `${(1 / (1 + state.stretch * 0.9)) * (1 + state.hover * 0.3)})`;
    };

    const tick = () => {
      state.raf = 0;

      const dx = state.tx - state.x;
      const dy = state.ty - state.y;
      state.x += dx * follow;
      state.y += dy * follow;

      // Speed in px/frame, normalised by cursor size so the look scales.
      const speed = Math.hypot(dx, dy) * follow;
      const norm = speed / size;

      // Rotate toward the travel direction (shortest arc) only while moving,
      // so the shape doesn't flicker to an arbitrary angle when it settles.
      if (speed > 0.15) {
        const target = Math.atan2(dy, dx);
        let diff = target - state.angle;
        diff = Math.atan2(Math.sin(diff), Math.cos(diff));
        state.angle += diff * 0.35;
      }

      const wanted = Math.min(norm * deform * 3.2, deform * 1.6);
      state.stretch += (wanted - state.stretch) * 0.3;
      state.hover += (state.hoverTarget - state.hover) * 0.2;

      render();

      const settled =
        Math.abs(dx) < 0.05 &&
        Math.abs(dy) < 0.05 &&
        Math.abs(state.stretch) < 0.002 &&
        Math.abs(state.hoverTarget - state.hover) < 0.002;

      if (!settled) state.raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!state.raf) state.raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      state.tx = e.clientX;
      state.ty = e.clientY;
      if (!state.seen) {
        state.seen = true;
        state.x = state.tx;
        state.y = state.ty;
        el.style.opacity = "1";
      }
      const target = e.target;
      state.hoverTarget =
        target && target.closest && target.closest(INTERACTIVE) ? 1 : 0;
      start();
    };

    const onLeave = () => {
      el.style.opacity = "0";
      state.seen = false;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      if (state.raf) cancelAnimationFrame(state.raf);
    };
  }, [enabled, size, follow, deform]);

  if (!enabled || typeof document === "undefined") return null;

  // Additive overlay: fixed, non-interactive, hidden from assistive tech.
  // The native cursor is left untouched everywhere.
  return createPortal(
    <div
      ref={elRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: size,
        height: size,
        borderRadius: "50%",
        background: color,
        mixBlendMode: blend ? "difference" : "normal",
        pointerEvents: "none",
        zIndex: 2147483647,
        opacity: 0,
        transition: "opacity 160ms ease",
        willChange: "transform",
        transformOrigin: "center center",
      }}
    />,
    document.body
  );
}