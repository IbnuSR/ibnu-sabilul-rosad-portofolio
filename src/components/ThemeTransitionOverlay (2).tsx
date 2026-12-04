import { AnimatePresence, motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';

export interface EclipseBurstState {
  id: number;
  x: number;
  y: number;
  toDark: boolean;
}

interface ThemeTransitionOverlayProps {
  burst: EclipseBurstState | null;
}

export function ThemeTransitionOverlay({ burst }: ThemeTransitionOverlayProps) {
  return (
    <AnimatePresence>
      {burst && (
        <motion.div
          key={burst.id}
          aria-hidden="true"
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-[100] overflow-hidden no-print"
        >
          {/* Expanding concentric celestial shockwave ring */}
          <motion.div
            initial={{ scale: 0, opacity: 0.85 }}
            animate={{ scale: 26, opacity: 0 }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: burst.x - 40,
              top: burst.y - 40,
              width: 80,
              height: 80,
            }}
            className="absolute rounded-full border-2 border-indigo-400/80 shadow-[0_0_40px_rgba(99,102,241,0.45)]"
          />

          {/* Secondary orbital halo wave */}
          <motion.div
            initial={{ scale: 0, opacity: 0.55 }}
            animate={{ scale: 18, opacity: 0 }}
            transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: burst.x - 32,
              top: burst.y - 32,
              width: 64,
              height: 64,
            }}
            className="absolute rounded-full border border-sky-400/75 dark:border-teal-300/50"
          />

          {/* Center celestial morph badge flash */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0.95, rotate: -60 }}
            animate={{ scale: 1.55, opacity: 0, rotate: 25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            style={{
              left: burst.x - 20,
              top: burst.y - 20,
            }}
            className="absolute flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-lg"
          >
            {burst.toDark ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
