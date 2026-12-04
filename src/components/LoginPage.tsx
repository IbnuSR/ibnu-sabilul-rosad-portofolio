import { FormEvent, MouseEvent, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, KeyRound, Moon, Rocket, ShieldCheck, Sun } from 'lucide-react';
import {
  claimLocalPreviewPasscode,
  hasLocalPreviewPasscode,
  isSupabaseConfigured,
  signInSupabaseOwner,
  verifyLocalPreviewPasscode,
} from '../lib/supabase';
import { TranslationStrings } from '../i18n/translations';

interface LoginPageProps {
  ownerName: string;
  isDark: boolean;
  onToggleTheme: (e: MouseEvent<HTMLButtonElement>) => void;
  onBackToLanding: () => void;
  onLoginSuccess: (email?: string) => void;
  t: TranslationStrings;
}

function trackCursor(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--btn-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--btn-y', `${e.clientY - rect.top}px`);
}

export function LoginPage({
  ownerName,
  isDark,
  onToggleTheme,
  onBackToLanding,
  onLoginSuccess,
  t,
}: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localHasPasscode, setLocalHasPasscode] = useState(() => hasLocalPreviewPasscode());

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsSubmitting(true);
    try {
      if (isSupabaseConfigured) {
        const user = await signInSupabaseOwner(email, password);
        onLoginSuccess(user.email ?? email);
      } else {
        await new Promise((r) => window.setTimeout(r, 520));
        if (!localHasPasscode) {
          await claimLocalPreviewPasscode(password);
          setLocalHasPasscode(true);
          onLoginSuccess('Local Preview Owner');
        } else {
          const ok = await verifyLocalPreviewPasscode(password);
          if (!ok) {
            throw new Error('Incorrect preview passcode.');
          }
          onLoginSuccess('Local Preview Owner');
        }
      }
      setPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      {/* Page 2 Header */}
      <header className="glass-surface sticky top-0 z-30 border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.95 }}
            onClick={onBackToLanding}
            onMouseMove={trackCursor}
            className="btn-magnetic group inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-500 hover:text-indigo-700 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-400"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>{ownerName}</span>
          </motion.button>

          <span className="hidden text-xs font-medium text-slate-500 sm:inline dark:text-slate-400">
            {t.nav.ownerLogin}
          </span>

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            onClick={onToggleTheme}
            onMouseMove={trackCursor}
            aria-label={isDark ? t.controls.dayMode : t.controls.nightMode}
            className="btn-magnetic inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/90 px-3 py-1.5 text-xs font-semibold text-indigo-700 whitespace-nowrap shrink-0 dark:border-indigo-900/70 dark:bg-indigo-950/60 dark:text-sky-300"
          >
            <motion.span
              key={isDark ? 'moon' : 'sun'}
              initial={{ rotate: -90, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 320, damping: 18 }}
              className="inline-flex"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </motion.span>
            <span>{isDark ? t.controls.dayMode : t.controls.nightMode}</span>
          </motion.button>
        </div>
      </header>

      {/* Centered Space Login Card */}
      <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface relative w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 p-7 shadow-2xl sm:p-9 dark:border-slate-800/80"
        >
          {/* Dedicated Rocket Launch Authenticating Overlay */}
          <AnimatePresence>
            {isSubmitting && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/92 px-6 text-center text-slate-100 backdrop-blur-md"
              >
                <div className="relative flex h-24 w-24 items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.3, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-0 rounded-full border-2 border-dashed border-sky-400/70"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-2 rounded-full border border-indigo-400/60"
                  />
                  <motion.div
                    animate={{ y: [3, -5, 3], rotate: [0, -3, 3, 0] }}
                    transition={{ duration: 0.7, repeat: Infinity, ease: 'easeInOut' }}
                    className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-lg shadow-sky-500/30"
                  >
                    <Rocket className="h-6 w-6" />
                  </motion.div>
                </div>
                <p className="mt-4 font-display text-sm font-bold text-white">
                  Launching Session...
                </p>
                <p className="mt-1 text-xs text-sky-200/75">
                  {isSupabaseConfigured
                    ? 'Verifying credentials with Supabase'
                    : 'Unlocking portfolio studio'}
                </p>
                <div className="mt-4 h-1 w-44 overflow-hidden rounded-full bg-slate-800">
                  <motion.div
                    initial={{ x: '-100%' }}
                    animate={{ x: '100%' }}
                    transition={{ duration: 0.85, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-full w-1/2 rounded-full bg-gradient-to-r from-indigo-500 via-sky-400 to-teal-400"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3.5">
            <motion.div
              whileHover={{ rotate: 10, scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-lg shadow-indigo-600/25"
            >
              <ShieldCheck className="h-6 w-6" />
            </motion.div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                {isSupabaseConfigured
                  ? t.nav.ownerLogin
                  : localHasPasscode
                  ? t.nav.ownerLogin
                  : t.admin.claimTitle}
              </h1>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {isSupabaseConfigured ? t.admin.subtitleSupabase : t.admin.claimDesc}
              </p>
            </div>
          </div>

          <form onSubmit={handleLoginSubmit} className="mt-7 space-y-5">
            {isSupabaseConfigured && (
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.admin.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@domain.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white/85 px-4 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-slate-100"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.admin.passwordLabel}
              </label>
              <div className="relative mt-1.5">
                <input
                  type="password"
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 bg-white/85 px-4 py-2.5 pr-10 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-slate-100"
                />
                <KeyRound className="pointer-events-none absolute top-3 right-3.5 h-4 w-4 text-slate-400" />
              </div>
            </div>

            {authError && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300"
              >
                {authError}
              </motion.p>
            )}

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.96 }}
              onMouseMove={trackCursor}
              className="btn-magnetic group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-3 text-sm font-semibold text-white hover:from-indigo-700 hover:to-sky-700 disabled:opacity-60"
            >
              <span>{isSubmitting ? t.actions.sending : t.actions.signIn}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
          </form>

          <div className="mt-6 border-t border-slate-200/80 pt-5 text-center dark:border-slate-800">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={onBackToLanding}
              onMouseMove={trackCursor}
              className="btn-magnetic group inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-sky-400"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Kembali ke Landing Page</span>
            </motion.button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
