import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Orbit } from 'lucide-react';

interface IntroCurtainProps {
  visible: boolean;
  ownerName: string;
  subtitle: string;
  onFinish: () => void;
}

export function IntroCurtain({
  visible,
  ownerName,
  subtitle,
  onFinish,
}: IntroCurtainProps) {
  const [countdown, setCountdown] = useState<number>(3);
  const [phase, setPhase] = useState<'countdown' | 'liftoff'>('countdown');

  const stars = useMemo(
    () =>
      Array.from({ length: 34 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 29 + 11) % 96}%`,
        top: `${(idx * 43 + 7) % 92}%`,
        size: idx % 5 === 0 ? 3 : idx % 2 === 0 ? 2 : 1.5,
        delay: (idx % 7) * 0.25,
      })),
    []
  );

  const speedStreaks = useMemo(
    () =>
      Array.from({ length: 14 }, (_, idx) => ({
        id: idx,
        left: `${8 + ((idx * 19) % 84)}%`,
        height: 45 + (idx % 4) * 32,
        delay: (idx % 5) * 0.08,
      })),
    []
  );

  useEffect(() => {
    if (!visible) return;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setCountdown(0);
      setPhase('liftoff');
      const t = window.setTimeout(onFinish, 180);
      return () => window.clearTimeout(t);
    }

    setCountdown(3);
    setPhase('countdown');

    const t2 = window.setTimeout(() => setCountdown(2), 560);
    const t1 = window.setTimeout(() => setCountdown(1), 1120);
    const tLiftoff = window.setTimeout(() => {
      setCountdown(0);
      setPhase('liftoff');
    }, 1680);
    const tDone = window.setTimeout(onFinish, 2550);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t1);
      window.clearTimeout(tLiftoff);
      window.clearTimeout(tDone);
    };
  }, [visible, onFinish]);

  const progressPct =
    phase === 'liftoff' ? 100 : countdown === 3 ? 25 : countdown === 2 ? 55 : 82;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="space-rocket-intro-curtain"
          initial={{ y: 0, opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.98 }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[110] flex flex-col items-center justify-between overflow-hidden bg-[radial-gradient(ellipse_at_top,#172554_0%,#090f24_48%,#050711_100%)] px-6 py-9 text-slate-100"
        >
          {/* Animated Deep Space Starfield */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {stars.map((s) => (
              <motion.span
                key={s.id}
                animate={{ opacity: [0.25, 0.95, 0.25], scale: [0.9, 1.25, 0.9] }}
                transition={{
                  duration: 2.2,
                  delay: s.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
                className="absolute rounded-full bg-sky-200"
              />
            ))}

            {/* Vertical Velocity Star Streaks during Liftoff */}
            {phase === 'liftoff' &&
              speedStreaks.map((st) => (
                <motion.span
                  key={st.id}
                  initial={{ y: -120, opacity: 0 }}
                  animate={{ y: 920, opacity: [0, 0.75, 0] }}
                  transition={{
                    duration: 0.52,
                    delay: st.delay,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                  style={{ left: st.left, height: st.height }}
                  className="absolute top-0 w-px bg-gradient-to-b from-transparent via-sky-300/80 to-indigo-400/20"
                />
              ))}
          </div>

          {/* Top Bar: Portfolio Label + Skip Button */}
          <div className="relative z-10 flex w-full max-w-5xl items-center justify-between text-xs font-medium text-sky-200/85">
            <span className="inline-flex items-center gap-2 font-mono">
              <Orbit className="h-4 w-4 text-sky-400" />
              <span>{ownerName}</span>
            </span>
            <motion.button
              type="button"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.94 }}
              onClick={onFinish}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-slate-900/60 px-3.5 py-1.5 text-xs font-medium text-sky-100 backdrop-blur-md transition-colors hover:border-sky-300 hover:bg-indigo-900/60"
            >
              <span>Skip</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </div>

          {/* Center Launch Pad: Countdown Ring + Detailed Animated SVG Rocket */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="relative flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
              {/* Outer Rotating Orbital Ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: phase === 'liftoff' ? 2.5 : 10, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border border-dashed border-sky-400/35"
              />
              {/* Inner Counter-Rotating Telemetry Ring */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: phase === 'liftoff' ? 3.5 : 14, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-5 rounded-full border border-indigo-400/30"
              />

              {/* Radial Glow Behind Rocket */}
              <motion.div
                animate={
                  phase === 'liftoff'
                    ? { scale: [1, 1.5, 1.8], opacity: [0.6, 0.9, 0.2] }
                    : { scale: [0.92, 1.06, 0.92], opacity: [0.35, 0.55, 0.35] }
                }
                transition={{
                  duration: phase === 'liftoff' ? 0.75 : 1.1,
                  repeat: phase === 'liftoff' ? 0 : Infinity,
                  ease: 'easeOut',
                }}
                className="absolute h-36 w-36 rounded-full bg-radial from-sky-500/35 via-indigo-600/20 to-transparent blur-xl"
              />

              {/* Expanding Shockwave on Liftoff */}
              {phase === 'liftoff' && (
                <motion.div
                  initial={{ scale: 0.4, opacity: 0.9 }}
                  animate={{ scale: 2.3, opacity: 0 }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute bottom-8 h-20 w-20 rounded-full border-2 border-amber-300/80"
                />
              )}

              {/* Animated Space Rocket SVG */}
              <motion.div
                initial={{ y: 12, scale: 0.92 }}
                animate={
                  phase === 'liftoff'
                    ? { y: -460, scale: 1.12, rotate: [0, -1, 1, 0] }
                    : {
                        y: [0, -3, 1, -2, 0],
                        x: countdown === 1 ? [-1.5, 1.5, -1.5, 1.5, 0] : 0,
                        scale: countdown === 1 ? 1.03 : 1,
                      }
                }
                transition={
                  phase === 'liftoff'
                    ? { duration: 0.85, ease: [0.35, 0, 0.2, 1] }
                    : {
                        duration: countdown === 1 ? 0.25 : 0.9,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }
                }
                className="relative z-10 flex flex-col items-center"
              >
                <svg
                  viewBox="0 0 120 170"
                  className="h-36 w-28 drop-shadow-[0_12px_28px_rgba(56,189,248,0.35)] sm:h-44 sm:w-32"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="rocketHull" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#f8fafc" />
                      <stop offset="55%" stopColor="#e2e8f0" />
                      <stop offset="100%" stopColor="#94a3b8" />
                    </linearGradient>
                    <linearGradient id="rocketNose" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#0ea5e9" />
                    </linearGradient>
                    <linearGradient id="flameOuter" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#fbbf24" />
                      <stop offset="60%" stopColor="#f97316" />
                      <stop offset="100%" stopColor="rgba(249,115,22,0)" />
                    </linearGradient>
                    <linearGradient id="flameCore" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="55%" stopColor="#38bdf8" />
                      <stop offset="100%" stopColor="rgba(56,189,248,0)" />
                    </linearGradient>
                  </defs>

                  {/* Left & Right Booster Fins */}
                  <path d="M36 92 L16 118 L36 114 Z" fill="#4f46e5" />
                  <path d="M84 92 L104 118 L84 114 Z" fill="#0284c7" />

                  {/* Main Fuselage */}
                  <path
                    d="M60 12 C42 36, 36 66, 36 106 L84 106 C84 66, 78 36, 60 12 Z"
                    fill="url(#rocketHull)"
                  />

                  {/* Nose Cone */}
                  <path d="M60 12 C51 24, 46 34, 43 44 L77 44 C74 34, 69 24, 60 12 Z" fill="url(#rocketNose)" />

                  {/* Viewport Window */}
                  <circle cx="60" cy="66" r="11" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                  <circle cx="56.5" cy="62.5" r="3" fill="#bae6fd" opacity="0.85" />

                  {/* Vertical Center Stabilizer Fin */}
                  <path d="M57 94 L63 94 L61 118 L59 118 Z" fill="#6366f1" />

                  {/* Thruster Nozzle */}
                  <path d="M45 106 L75 106 L70 116 L50 116 Z" fill="#334155" />

                  {/* Animated Thruster Flame Plume */}
                  <motion.g
                    animate={
                      phase === 'liftoff'
                        ? { scaleY: [1.1, 1.55, 1.25], opacity: [0.95, 1, 0.95] }
                        : {
                            scaleY: countdown === 1 ? [0.75, 1.05, 0.85] : [0.38, 0.56, 0.42],
                            opacity: countdown === 1 ? 0.95 : 0.72,
                          }
                    }
                    transition={{ duration: 0.18, repeat: Infinity, ease: 'easeInOut' }}
                    style={{ transformOrigin: '60px 116px' }}
                  >
                    <path d="M48 116 Q60 168 72 116 Z" fill="url(#flameOuter)" />
                    <path d="M54 116 Q60 150 66 116 Z" fill="url(#flameCore)" />
                  </motion.g>
                </svg>
              </motion.div>

              {/* Launch Pad Base Glow */}
              <div
                aria-hidden="true"
                className="absolute bottom-5 h-1 w-28 rounded-full bg-gradient-to-r from-transparent via-sky-400/75 to-transparent"
              />
            </div>

            {/* Countdown Numeric Readout */}
            <div className="mt-2 flex flex-col items-center">
              <div className="flex h-16 items-center justify-center">
                <AnimatePresence mode="wait">
                  {phase === 'countdown' ? (
                    <motion.span
                      key={countdown}
                      initial={{ scale: 0.45, opacity: 0, y: 10 }}
                      animate={{ scale: 1, opacity: 1, y: 0 }}
                      exit={{ scale: 1.35, opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="font-mono text-5xl font-bold tabular-nums tracking-tight text-sky-300 drop-shadow-[0_0_20px_rgba(56,189,248,0.45)]"
                    >
                      {countdown}
                    </motion.span>
                  ) : (
                    <motion.span
                      key="liftoff"
                      initial={{ scale: 0.6, opacity: 0 }}
                      animate={{ scale: 1.05, opacity: 1 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="font-display text-2xl font-bold tracking-wide text-amber-300 sm:text-3xl"
                    >
                      Liftoff
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.1 }}
                className="mt-1 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                {ownerName}
              </motion.h1>
              <p className="mt-1 max-w-md text-xs text-slate-300 sm:text-sm">{subtitle}</p>
            </div>
          </div>

          {/* Bottom Launch Trajectory Bar */}
          <div className="relative z-10 w-full max-w-sm">
            <div className="mb-2 flex items-center justify-between font-mono text-xs text-sky-200/80">
              <span>{phase === 'liftoff' ? 'Entering orbit' : `T-00:0${countdown}`}</span>
              <span className="tabular-nums">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900 ring-1 ring-sky-400/25">
              <motion.div
                animate={{ width: `${progressPct}%` }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-400 to-teal-400"
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
