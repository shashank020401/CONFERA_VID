import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useUser } from "@clerk/react-router";

const CookieConsent = () => {
    const [visible, setVisible] = useState(false);
    const reduce = useReducedMotion();
    const { isLoaded, isSignedIn } = useUser();

    // Show on every site open, and again whenever the user logs in or logs out
    // (isSignedIn flips between true and false).
    useEffect(() => {
        if (!isLoaded) return;
        const t = setTimeout(() => setVisible(true), 1200);
        return () => clearTimeout(t);
    }, [isLoaded, isSignedIn]);

    const answer = () => setVisible(false);

    return (
        <AnimatePresence>
            {visible && (
                <motion.div
                    role="dialog"
                    aria-live="polite"
                    aria-label="Cookie consent"
                    className="fixed bottom-4 left-4 right-4 z-[100] sm:left-6 sm:right-auto sm:bottom-6"
                    initial={{ opacity: 0, y: reduce ? 0 : 60, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduce ? 0 : 40, scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 140, damping: 18 }}
                >
                    <div className="relative w-full overflow-hidden rounded-3xl border border-white/10 p-6 text-center text-sm text-white/70 shadow-2xl shadow-[#8b5cf6]/20 backdrop-blur-xl sm:w-96"
                        style={{
                            backgroundImage:
                                "linear-gradient(135deg, rgba(15,12,41,0.95) 0%, rgba(48,43,99,0.90) 50%, rgba(36,36,62,0.95) 100%)",
                        }}
                    >
                        {/* top accent line, same as navbar/footer */}
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8b5cf6] to-transparent" />

                        <div className="flex flex-col items-center">
                            <motion.div
                                className="flex h-14 w-14 items-center justify-center rounded-full border border-white/10 bg-white/5"
                                animate={reduce ? undefined : { rotate: [0, -8, 8, 0] }}
                                transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 2.5, ease: "easeInOut" }}
                            >
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5" />
                                    <path d="M8.5 8.5v.01" />
                                    <path d="M16 15.5v.01" />
                                    <path d="M12 12v.01" />
                                    <path d="M11 17v.01" />
                                    <path d="M7 14v.01" />
                                </svg>
                            </motion.div>

                            <h2 className="mt-3 pb-3 text-xl font-medium text-white">We care about your privacy</h2>

                            <p className="w-11/12 leading-relaxed">
                                Confera uses cookies to keep you signed in, understand how meetings perform and improve
                                your experience. By accepting, you agree to our{" "}
                                <a
                                    href="#"
                                    className="font-medium text-white underline underline-offset-4 decoration-[#8b5cf6] outline-none transition hover:text-[#a78bfa] focus-visible:ring-2 focus-visible:ring-white/40 rounded"
                                >
                                    Cookie Policy
                                </a>
                                .
                            </p>

                            <div className="mt-6 flex w-full items-center justify-center gap-4">
                                <motion.button
                                    type="button"
                                    onClick={() => answer()}
                                    className="rounded-full border border-white/15 bg-white/5 px-8 py-2 font-medium text-white/80 outline-none focus-visible:ring-2 focus-visible:ring-white/40"
                                    whileHover={{ backgroundColor: "rgba(255,255,255,0.12)", color: "#ffffff", y: reduce ? 0 : -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                >
                                    Decline
                                </motion.button>

                                <motion.button
                                    type="button"
                                    onClick={() => answer()}
                                    className="rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#6366f1] px-8 py-2 font-medium text-white shadow-lg shadow-[#8b5cf6]/30 outline-none focus-visible:ring-2 focus-visible:ring-white/60"
                                    whileHover={{ y: reduce ? 0 : -2, filter: "brightness(1.15)", boxShadow: "0 10px 30px -8px rgba(139,92,246,0.7)" }}
                                    whileTap={{ scale: 0.95 }}
                                    transition={{ type: "spring", stiffness: 400, damping: 20 }}
                                >
                                    Accept
                                </motion.button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default CookieConsent;