import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';

// ─── Animation variants ────────────────────────────────────────────────────────

const container: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.12, delayChildren: 0.15 },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

const navFade: Variants = {
  hidden: { opacity: 0, y: -16 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

// Secondary CTA — drives a "hover" label so the arrow child animates in sync.
const secondaryBtn: Variants = {
  rest: { scale: 1, backgroundColor: 'rgba(255,255,255,0.06)' },
  hover: {
    scale: 1.05,
    backgroundColor: 'rgba(255,255,255,0.12)',
    transition: { type: 'spring', stiffness: 400, damping: 17 },
  },
};

// ─── Component ─────────────────────────────────────────────────────────────────

export default function HeroSection() {
  return (
    <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0a0f1e] px-6 text-center">
      {/* Ambient animated glow blobs */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#1A56DB] opacity-20 blur-[120px]"
        animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.28, 0.18] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-1/4 h-80 w-80 rounded-full bg-[#F59E0B] opacity-10 blur-[120px]"
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.1, 0.18, 0.1] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Nav */}
      <motion.nav
        variants={navFade}
        initial="hidden"
        animate="show"
        className="absolute left-0 right-0 top-0 z-20 flex items-center justify-between px-10 py-6"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B] text-sm font-black text-[#0a0f1e]">
            B
          </div>
          <span className="text-lg font-bold text-[#f1f5f9]">Bobba Express</span>
        </div>
        <div className="hidden items-center gap-8 text-sm font-medium text-[#64748b] md:flex">
          <a href="#" className="transition-colors hover:text-white">Platform</a>
          <a href="#" className="transition-colors hover:text-white">Pricing</a>
          <a href="#" className="transition-colors hover:text-white">Docs</a>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.96 }}
          className="rounded-lg bg-[#1A56DB] px-4 py-2 text-sm font-semibold text-white"
        >
          Get Started
        </motion.button>
      </motion.nav>

      {/* Hero content */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-[680px]"
      >
        <motion.div
          variants={fadeUp}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#F59E0B]"
        >
          First-mile logistics, reimagined
        </motion.div>

        <motion.h1
          variants={fadeUp}
          className="mb-6 font-black leading-tight tracking-[-0.03em] text-[#f1f5f9]"
          style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)' }}
        >
          Ship smarter.{' '}
          <span className="text-[#1A56DB]">Track every step.</span>
        </motion.h1>

        <motion.p
          variants={fadeUp}
          className="mx-auto mb-8 max-w-[520px] text-[1.1rem] leading-relaxed text-[#64748b]"
        >
          Bobba Express connects merchants with verified pickup partners and gives
          them real-time visibility from booking to line-haul handover.
        </motion.p>

        <motion.div
          variants={fadeUp}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <motion.button
            whileHover={{
              scale: 1.05,
              boxShadow: '0 12px 32px -8px rgba(245,158,11,0.55)',
            }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
            className="rounded-xl bg-[#F59E0B] px-6 py-3 text-sm font-semibold text-[#0a0f1e]"
          >
            Start shipping free
          </motion.button>

          <motion.button
            variants={secondaryBtn}
            initial="rest"
            whileHover="hover"
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 rounded-xl border border-white/10 px-6 py-3 text-sm font-semibold text-[#94a3b8]"
          >
            Watch demo
            <motion.span
              aria-hidden
              className="inline-block"
              variants={{ rest: { x: 0 }, hover: { x: 4 } }}
            >
              →
            </motion.span>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2 text-[#2a3a5a]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
      >
        <motion.div
          className="h-10 w-px"
          style={{ background: 'linear-gradient(to bottom, transparent, #1A56DB)' }}
          animate={{ scaleY: [0.4, 1, 0.4], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          // scale from the top so it reads as a downward pulse
          initial={{ scaleY: 0.4 }}
        />
        <span className="text-xs">Scroll</span>
      </motion.div>
    </section>
  );
}
