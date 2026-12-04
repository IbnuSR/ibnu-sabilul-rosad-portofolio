import { AnimatePresence, motion } from 'motion/react';
import { Code2, Lock, Rocket } from 'lucide-react';

export interface SplashConfig {
  visible: boolean;
  title: string;
  subtitle: string;
  mode: 'login' | 'editor' | 'landing';
}

interface SplashTransitionProps {
  splash: SplashConfig;
}

export function SplashTransition({ splash }: SplashTransitionProps) {
  const Icon = splash.mode === 'login' ? Lock : splash.mode === 'editor' ? Code2 : Rocket;

  return (
    <AnimatePresence>
      {splash.visible && (
        <motion.div
          key="space-page-splash"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center bg-slate-950/92 px-6 text-slate-100 backdrop-blur-2xl"
          aria-live="polite"
        >
          {/* Orbital Rings + Launching Rocket Emblem */}
          <div className="relative flex h-28 w-28 items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0 rounded-full border-2 border-dashed border-sky-400/60"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 2.3, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-2.5 rounded-full border border-indigo-400/60"
            />
            <motion.div
              initial={{ y: 8, scale: 0.7, opacity: 0 }}
              animate={{ y: [4, -4, 4], scale: 1, opacity: 1 }}
              transition={{
                y: { duration: 0.9, repeat: Infinity, ease: 'easeInOut' },
                scale: { duration: 0.32, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.25 },
              }}
              className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-xl shadow-indigo-500/35"
            >
              <Icon className="h-6 w-6" />
            </motion.div>
          </div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.08 }}
            className="mt-7 text-center font-display text-xl font-bold tracking-tight text-white sm:text-2xl"
          >
            {splash.title}
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.14 }}
            className="mt-1.5 inline-flex items-center gap-2 text-center text-xs font-medium text-sky-200/80 sm:text-sm"
          >
            <Rocket className="h-3.5 w-3.5 animate-bounce text-sky-400" />
            <span>{splash.subtitle}</span>
          </motion.p>

          {/* Animated Orbital Sweep */}
          <div className="mt-6 h-1.5 w-56 overflow-hidden rounded-full bg-slate-800">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: 'left' }}
              className="h-full w-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-400 to-teal-400"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
