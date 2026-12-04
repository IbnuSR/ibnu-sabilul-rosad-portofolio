import { FormEvent, MouseEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Globe,
  Layers,
  Lock,
  Mail,
  MapPin,
  Moon,
  Send,
  Settings2,
  Sun,
} from 'lucide-react';
import { DEFAULT_PORTFOLIO } from './data/defaultPortfolio';
import { SUPPORTED_LANGUAGES, TRANSLATIONS } from './i18n/translations';
import {
  deleteEducation,
  deleteExperience,
  deleteProject,
  deleteSkill,
  fetchPortfolioBundle,
  getCurrentSupabaseUser,
  isSupabaseConfigured,
  sanitizeExternalUrl,
  saveEducation,
  saveExperience,
  saveProfile,
  saveProject,
  saveSkill,
  submitRecruiterMessage,
} from './lib/supabase';
import {
  EducationItem,
  ExperienceItem,
  LanguageCode,
  PortfolioBundle,
  PortfolioProfile,
  ProjectCategory,
  ProjectItem,
  SkillCategory,
  SkillItem,
} from './types/portfolio';
import { TechBackground } from './components/TechBackground';
import { InteractivePipeline } from './components/InteractivePipeline';
import { EclipseBurstState, ThemeTransitionOverlay } from './components/ThemeTransitionOverlay';
import { ProjectLightbox } from './components/ProjectLightbox';
import { SplashConfig, SplashTransition } from './components/SplashTransition';
import { IntroCurtain } from './components/IntroCurtain';
import { LoginPage } from './components/LoginPage';
import { PortfolioEditorPage } from './components/PortfolioEditorPage';

type ActivePage = 'landing' | 'login' | 'editor';

function safeStorageGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing contexts
  }
}

function trackCursor(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--btn-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--btn-y', `${e.clientY - rect.top}px`);
}

function parseHashPage(): ActivePage {
  const h = window.location.hash;
  if (h === '#/login') return 'login';
  if (h === '#/edit') return 'editor';
  return 'landing';
}

export default function App() {
  const [bundle, setBundle] = useState<PortfolioBundle>(DEFAULT_PORTFOLIO);
  const [isLoading, setIsLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState<ActivePage>(() => {
    const requested = parseHashPage();
    return requested === 'login' ? 'login' : 'landing';
  });

  // Pre-landing rocket countdown opening screen on initial landing visit
  const [showIntro, setShowIntro] = useState<boolean>(() => parseHashPage() === 'landing');

  const [splash, setSplash] = useState<SplashConfig>({
    visible: false,
    title: '',
    subtitle: '',
    mode: 'login',
  });

  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = safeStorageGet('portfolio_lang') as LanguageCode | null;
    return saved && TRANSLATIONS[saved] ? saved : 'en';
  });
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = safeStorageGet('portfolio_theme');
    return saved === 'dark';
  });
  const [eclipseBurst, setEclipseBurst] = useState<EclipseBurstState | null>(null);
  const burstCounterRef = useRef(0);

  // Icon click micro-animation counters
  const [langPulse, setLangPulse] = useState(0);
  const [printPulse, setPrintPulse] = useState(0);
  const [copyPulse, setCopyPulse] = useState(0);

  // Hero visual switcher
  const [heroView, setHeroView] = useState<'workspace' | 'architecture'>('architecture');

  // Filters
  const [projectFilter, setProjectFilter] = useState<'All' | ProjectCategory>('All');
  const [skillFilter, setSkillFilter] = useState<'All' | SkillCategory>('All');

  // Modals & Auth (session held strictly in React state)
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [isOwnerAuthed, setIsOwnerAuthed] = useState(false);
  const [ownerEmail, setOwnerEmail] = useState('Owner');
  const [projectToEdit, setProjectToEdit] = useState<ProjectItem | null>(null);

  // Contact form
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [msgSentSuccess, setMsgSentSuccess] = useState(false);
  const [msgError, setMsgError] = useState('');

  const t = TRANSLATIONS[language];
  const currentLangMeta = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === language) ?? SUPPORTED_LANGUAGES[0],
    [language]
  );

  // Animated Space Splash Transition between Page 1 (Landing), Page 2 (Login), Page 3 (Editor)
  const navigateWithSplash = useCallback(
    (target: ActivePage, splashMeta?: { title: string; subtitle: string }) => {
      const targetHash = target === 'login' ? '#/login' : target === 'editor' ? '#/edit' : '#/';
      const defaultMeta =
        target === 'login'
          ? { title: 'Owner Authentication', subtitle: 'Meluncur ke halaman login pemilik...' }
          : target === 'editor'
          ? { title: 'Portfolio Studio', subtitle: 'Membuka ruang edit portofolio...' }
          : { title: bundle.profile.full_name, subtitle: 'Kembali ke Landing Page...' };

      const meta = splashMeta ?? defaultMeta;
      setSplash({
        visible: true,
        title: meta.title,
        subtitle: meta.subtitle,
        mode: target,
      });

      window.setTimeout(() => {
        if (window.location.hash !== targetHash) {
          window.location.hash = targetHash;
        }
        setCurrentPage(target);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }, 380);

      window.setTimeout(() => {
        setSplash((prev) => ({ ...prev, visible: false }));
      }, 840);
    },
    [bundle.profile.full_name]
  );

  // Listen to browser back/forward hash navigation
  useEffect(() => {
    const onHashChange = () => {
      const target = parseHashPage();
      if (target === 'editor' && !isOwnerAuthed) {
        setCurrentPage('login');
        return;
      }
      setCurrentPage(target);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [isOwnerAuthed]);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      safeStorageSet('portfolio_theme', 'dark');
    } else {
      root.classList.remove('dark');
      safeStorageSet('portfolio_theme', 'light');
    }
  }, [isDark]);

  // Sync HTML lang & dir (for Arabic RTL)
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = currentLangMeta.dir;
    safeStorageSet('portfolio_lang', language);
  }, [language, currentLangMeta.dir]);

  // Load portfolio data & check existing Supabase session
  useEffect(() => {
    let active = true;
    Promise.all([fetchPortfolioBundle(), getCurrentSupabaseUser()])
      .then(([loadedBundle, user]) => {
        if (!active) return;
        setBundle(loadedBundle);
        if (isSupabaseConfigured && user) {
          setIsOwnerAuthed(true);
          setOwnerEmail(user.email ?? 'Owner');
          if (parseHashPage() === 'editor') {
            setCurrentPage('editor');
          }
        }
      })
      .catch(() => {
        // Keep DEFAULT_PORTFOLIO on error
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Animated Night Mode Eclipse Transition
  const handleToggleTheme = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${x}px`);
    root.style.setProperty('--theme-y', `${y}px`);
    root.style.setProperty('--theme-r', `${endRadius}px`);

    const nextDark = !isDark;
    burstCounterRef.current += 1;
    const burstId = burstCounterRef.current;
    setEclipseBurst({ id: burstId, x, y, toDark: nextDark });
    window.setTimeout(() => {
      setEclipseBurst((prev) => (prev?.id === burstId ? null : prev));
    }, 760);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const docWithTransition = document as Document & {
      startViewTransition?: (callback: () => void) => { finished: Promise<void> };
    };

    if (!prefersReducedMotion && typeof docWithTransition.startViewTransition === 'function') {
      docWithTransition.startViewTransition(() => {
        if (nextDark) {
          root.classList.add('dark');
        } else {
          root.classList.remove('dark');
        }
        setIsDark(nextDark);
      });
    } else {
      setIsDark(nextDark);
    }
  };

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'All') return bundle.projects;
    return bundle.projects.filter((p) => p.category === projectFilter);
  }, [bundle.projects, projectFilter]);

  const filteredSkills = useMemo(() => {
    if (skillFilter === 'All') return bundle.skills;
    return bundle.skills.filter((s) => s.category === skillFilter);
  }, [bundle.skills, skillFilter]);

  const handleCopyEmail = async () => {
    await navigator.clipboard.writeText(bundle.profile.email);
    setCopiedEmail(true);
    setCopyPulse((c) => c + 1);
    window.setTimeout(() => setCopiedEmail(false), 2200);
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMsgError('');
    setIsSendingMsg(true);
    try {
      await submitRecruiterMessage({
        sender_name: contactName.trim(),
        sender_email: contactEmail.trim(),
        company: contactCompany.trim(),
        message: contactMessage.trim(),
      });
      setMsgSentSuccess(true);
      setContactName('');
      setContactEmail('');
      setContactCompany('');
      setContactMessage('');
      window.setTimeout(() => setMsgSentSuccess(false), 4500);
    } catch (err) {
      setMsgError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setIsSendingMsg(false);
    }
  };

  // Owner CMS CRUD handlers — immediately update shared bundle state for Page 1
  const handleSaveProfile = async (profile: PortfolioProfile) => {
    const saved = await saveProfile(profile);
    setBundle((prev) => ({ ...prev, profile: saved }));
  };

  const handleSaveExperience = async (item: ExperienceItem) => {
    const saved = await saveExperience(item);
    setBundle((prev) => {
      const exists = prev.experiences.some((e) => e.id === item.id || e.id === saved.id);
      const next = exists
        ? prev.experiences.map((e) => (e.id === item.id || e.id === saved.id ? saved : e))
        : [...prev.experiences, saved];
      return { ...prev, experiences: next.sort((a, b) => a.sort_order - b.sort_order) };
    });
  };

  const handleDeleteExperience = async (id: string) => {
    await deleteExperience(id);
    setBundle((prev) => ({
      ...prev,
      experiences: prev.experiences.filter((e) => e.id !== id),
    }));
  };

  const handleSaveProject = async (item: ProjectItem) => {
    const saved = await saveProject(item);
    setBundle((prev) => {
      const exists = prev.projects.some((p) => p.id === item.id || p.id === saved.id);
      const next = exists
        ? prev.projects.map((p) => (p.id === item.id || p.id === saved.id ? saved : p))
        : [...prev.projects, saved];
      return { ...prev, projects: next.sort((a, b) => a.sort_order - b.sort_order) };
    });
  };

  const handleDeleteProject = async (id: string) => {
    await deleteProject(id);
    setBundle((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
  };

  const handleSaveSkill = async (item: SkillItem) => {
    const saved = await saveSkill(item);
    setBundle((prev) => {
      const exists = prev.skills.some((s) => s.id === item.id || s.id === saved.id);
      const next = exists
        ? prev.skills.map((s) => (s.id === item.id || s.id === saved.id ? saved : s))
        : [...prev.skills, saved];
      return { ...prev, skills: next.sort((a, b) => a.sort_order - b.sort_order) };
    });
  };

  const handleDeleteSkill = async (id: string) => {
    await deleteSkill(id);
    setBundle((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s.id !== id),
    }));
  };

  const handleSaveEducation = async (item: EducationItem) => {
    const saved = await saveEducation(item);
    setBundle((prev) => {
      const exists = prev.education.some((ed) => ed.id === item.id || ed.id === saved.id);
      const next = exists
        ? prev.education.map((ed) => (ed.id === item.id || ed.id === saved.id ? saved : ed))
        : [...prev.education, saved];
      return { ...prev, education: next.sort((a, b) => a.sort_order - b.sort_order) };
    });
  };

  const handleDeleteEducation = async (id: string) => {
    await deleteEducation(id);
    setBundle((prev) => ({
      ...prev,
      education: prev.education.filter((ed) => ed.id !== id),
    }));
  };

  const githubUrl = sanitizeExternalUrl(bundle.profile.github_url);
  const linkedinUrl = sanitizeExternalUrl(bundle.profile.linkedin_url);
  const avatarUrl = sanitizeExternalUrl(bundle.profile.avatar_url);
  const heroImageUrl = sanitizeExternalUrl(bundle.profile.hero_image_url);

  const handleOpenOwnerAction = () => {
    setProjectToEdit(null);
    if (isOwnerAuthed) {
      navigateWithSplash('editor');
    } else {
      navigateWithSplash('login');
    }
  };

  const handleFinishIntro = useCallback(() => {
    setShowIntro(false);
  }, []);

  // Wait until Rocket Launch Countdown finishes before firing Hero entrance choreography
  const heroReady = !showIntro;

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#f4f7fb] text-slate-900 transition-colors duration-300 dark:bg-[#060913] dark:text-slate-100">
        {/* Interactive Astronomical Starfield, Constellations & Shooting Stars Canvas */}
        <TechBackground isDark={isDark} />

        {/* Pre-Landing Space Rocket Launch Countdown Screen */}
        <IntroCurtain
          visible={showIntro && currentPage === 'landing'}
          ownerName={bundle.profile.full_name}
          subtitle={t.hero.kicker}
          onFinish={handleFinishIntro}
        />

        {/* Radial Night Mode Eclipse Overlay */}
        <ThemeTransitionOverlay burst={eclipseBurst} />

        {/* Dedicated Space Splash Screen Between Pages */}
        <SplashTransition splash={splash} />

        {/* PAGE 2: DEDICATED LOGIN PAGE */}
        {currentPage === 'login' && (
          <LoginPage
            ownerName={bundle.profile.full_name}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onBackToLanding={() => navigateWithSplash('landing')}
            onLoginSuccess={(email) => {
              setIsOwnerAuthed(true);
              setOwnerEmail(email ?? 'Owner');
              navigateWithSplash('editor', {
                title: 'Akses Diterima',
                subtitle: 'Membuka halaman edit portofolio...',
              });
            }}
            t={t}
          />
        )}

        {/* PAGE 3: DEDICATED PORTFOLIO EDITOR PAGE */}
        {currentPage === 'editor' && isOwnerAuthed && (
          <PortfolioEditorPage
            ownerEmail={ownerEmail}
            isDark={isDark}
            onToggleTheme={handleToggleTheme}
            onBackToLanding={() =>
              navigateWithSplash('landing', {
                title: bundle.profile.full_name,
                subtitle: 'Menampilkan perubahan terbaru di Landing Page...',
              })
            }
            onSignOut={() => {
              setIsOwnerAuthed(false);
              navigateWithSplash('landing', {
                title: 'Signed Out',
                subtitle: 'Kembali ke halaman publik portofolio...',
              });
            }}
            bundle={bundle}
            onSaveProfile={handleSaveProfile}
            onSaveExperience={handleSaveExperience}
            onDeleteExperience={handleDeleteExperience}
            onSaveProject={handleSaveProject}
            onDeleteProject={handleDeleteProject}
            onSaveSkill={handleSaveSkill}
            onDeleteSkill={handleDeleteSkill}
            onSaveEducation={handleSaveEducation}
            onDeleteEducation={handleDeleteEducation}
            onBundleReplace={(nextBundle) => setBundle(nextBundle)}
            initialProjectToEdit={projectToEdit}
            t={t}
          />
        )}

        {/* PAGE 1: ASTRONOMICAL SPACE-STYLED LANDING PAGE */}
        {currentPage === 'landing' && (
          <>
            {/* STRICT 3-ZONE TOP BAR CONTRACT */}
            <header className="glass-surface sticky top-0 z-40 border-b border-slate-200/75 dark:border-slate-800/75 no-print">
              <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
                {/* Zone 1: Single-line Brand Wordmark */}
                <a
                  href="#top"
                  className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 transition-colors hover:text-indigo-600 dark:text-slate-50 dark:hover:text-sky-400"
                >
                  {bundle.profile.full_name}
                </a>

                {/* Zone 2: 5 concise single-line text nav links */}
                <nav
                  aria-label="Primary navigation"
                  className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-400"
                >
                  <a
                    href="#projects"
                    className="transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-sky-400"
                  >
                    {t.nav.projects}
                  </a>
                  <a
                    href="#experience"
                    className="transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-sky-400"
                  >
                    {t.nav.experience}
                  </a>
                  <a
                    href="#about"
                    className="transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-sky-400"
                  >
                    {t.nav.about}
                  </a>
                  <a
                    href="#skills"
                    className="transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-sky-400"
                  >
                    {t.nav.skills}
                  </a>
                  <a
                    href="#contact"
                    className="transition-colors hover:text-indigo-600 hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0 dark:hover:text-sky-400"
                  >
                    {t.nav.contact}
                  </a>
                </nav>

                {/* Zone 3: 1 Primary Action with Animated Icon */}
                <div className="shrink-0">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.94 }}
                    onMouseMove={trackCursor}
                    onClick={handleOpenOwnerAction}
                    className="btn-magnetic group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    <motion.span
                      whileHover={{ rotate: isOwnerAuthed ? 90 : -15, scale: 1.15 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 16 }}
                      className="inline-flex"
                    >
                      {isOwnerAuthed ? (
                        <Settings2 className="h-3.5 w-3.5" />
                      ) : (
                        <Lock className="h-3.5 w-3.5" />
                      )}
                    </motion.span>
                    <span>{isOwnerAuthed ? t.nav.editPortfolio : t.nav.ownerLogin}</span>
                  </motion.button>
                </div>
              </div>
            </header>

            <main id="top" className="relative z-10 overflow-x-clip">
              {/* HERO SECTION (CHOREOGRAPHED ORBITAL ENTRANCE ANIMATIONS) */}
              <section className="mx-auto max-w-6xl px-4 pt-6 pb-16 sm:px-6 lg:px-8 lg:pt-10 lg:pb-20">
                {/* Hero Workspace Toolbar: Descending Top Bar Animation */}
                <motion.div
                  initial={{ opacity: 0, y: -14 }}
                  animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: -14 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-surface mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 px-4 py-2.5 dark:border-slate-800/80 no-print"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    <motion.span
                      key={langPulse}
                      initial={{ rotate: -140, scale: 0.65 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 16 }}
                      className="me-1.5 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400"
                    >
                      <Globe className="h-3.5 w-3.5 text-indigo-600 dark:text-sky-400" />
                      <span className="hidden sm:inline">{t.controls.language}:</span>
                    </motion.span>
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <motion.button
                        key={lang.code}
                        type="button"
                        whileHover={{ scale: 1.06, y: -1 }}
                        whileTap={{ scale: 0.92 }}
                        onMouseMove={trackCursor}
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangPulse((c) => c + 1);
                        }}
                        aria-pressed={language === lang.code}
                        className={`btn-magnetic rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                          language === lang.code
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-600 hover:bg-indigo-50 hover:text-indigo-900 dark:text-slate-400 dark:hover:bg-indigo-950/60 dark:hover:text-sky-100'
                        }`}
                      >
                        {lang.nativeName}
                      </motion.button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.92 }}
                      onMouseMove={trackCursor}
                      onClick={() => {
                        setPrintPulse((c) => c + 1);
                        window.print();
                      }}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-400 hover:text-indigo-700 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-sky-600 dark:hover:text-sky-400"
                    >
                      <motion.span
                        key={printPulse}
                        initial={{ y: -4, scale: 0.7 }}
                        animate={{ y: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                        className="inline-flex"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </motion.span>
                      <span>{t.controls.printCv}</span>
                    </motion.button>

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.9 }}
                      onMouseMove={trackCursor}
                      onClick={handleToggleTheme}
                      aria-label={isDark ? t.controls.dayMode : t.controls.nightMode}
                      className="btn-magnetic inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50/90 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 whitespace-nowrap shrink-0 dark:border-indigo-900/70 dark:bg-indigo-950/60 dark:text-sky-300 dark:hover:bg-indigo-900/60"
                    >
                      <motion.span
                        key={isDark ? 'moon' : 'sun'}
                        initial={{ rotate: -140, scale: 0.5 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 16 }}
                        className="inline-flex"
                      >
                        {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                      </motion.span>
                      <span>{isDark ? t.controls.dayMode : t.controls.nightMode}</span>
                    </motion.button>
                  </div>
                </motion.div>

                {/* Asymmetric 2-Column Hero Split with Distinct Per-Side & Inner Element Animations */}
                <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch">
                  {/* Left Column (6 cols): Orbital Scale & Tilt Settle */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.91, rotate: -1.6, y: 24 }}
                    animate={
                      heroReady
                        ? { opacity: 1, scale: 1, rotate: 0, y: 0 }
                        : { opacity: 0, scale: 0.91, rotate: -1.6, y: 24 }
                    }
                    transition={{ duration: 0.62, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                    className="glass-surface flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 lg:col-span-6 dark:border-slate-800/80"
                  >
                    <div className="flex items-center justify-between border-b border-slate-200/75 px-4 py-2.5 dark:border-slate-800/80 no-print">
                      <div className="flex items-center gap-1 rounded-lg bg-slate-100/90 p-1 dark:bg-slate-900/90">
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.94 }}
                          onMouseMove={trackCursor}
                          onClick={() => setHeroView('architecture')}
                          className={`btn-magnetic rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                            heroView === 'architecture'
                              ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-sky-400'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                          }`}
                        >
                          {t.controls.viewArchitecture}
                        </motion.button>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.94 }}
                          onMouseMove={trackCursor}
                          onClick={() => setHeroView('workspace')}
                          className={`btn-magnetic rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                            heroView === 'workspace'
                              ? 'bg-white text-indigo-700 shadow-sm dark:bg-slate-800 dark:text-sky-400'
                              : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                          }`}
                        >
                          {t.controls.viewWorkspace}
                        </motion.button>
                      </div>

                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {bundle.profile.location.split('(')[0].trim()}
                      </span>
                    </div>

                    <div className="relative flex-1 min-h-[340px]">
                      {heroView === 'workspace' ? (
                        <div className="relative h-full w-full">
                          {heroImageUrl ? (
                            <img
                              src={heroImageUrl}
                              alt={`${bundle.profile.full_name} engineering workstation`}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center bg-slate-100 dark:bg-slate-900">
                              <Layers className="h-10 w-10 text-indigo-600" />
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                          <div className="absolute right-5 bottom-4 left-5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-100">
                            <span className="font-medium">{bundle.profile.availability}</span>
                            <span className="font-mono tabular-nums text-sky-300">
                              {bundle.profile.uptime_sla} SLA
                            </span>
                          </div>
                        </div>
                      ) : (
                        <InteractivePipeline
                          title={t.hero.archTitle}
                          subtitle={t.hero.archSubtitle}
                          simulateLabel={t.hero.archSimulate}
                        />
                      )}
                    </div>
                  </motion.div>

                  {/* Right Column (6 cols): Choreographed Right-Wing Glide + Staggered Un-Blur */}
                  <motion.div
                    initial={{ opacity: 0, x: 34 }}
                    animate={heroReady ? { opacity: 1, x: 0 } : { opacity: 0, x: 34 }}
                    transition={{ duration: 0.62, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="glass-surface flex flex-col justify-between rounded-2xl border border-slate-200/80 p-7 sm:p-9 lg:col-span-6 dark:border-slate-800/80"
                  >
                    <div>
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                        transition={{ duration: 0.48, delay: 0.2 }}
                        className="flex items-center gap-3.5"
                      >
                        <motion.div
                          initial={{ scale: 0.65, rotate: -14 }}
                          animate={
                            heroReady ? { scale: 1, rotate: 0 } : { scale: 0.65, rotate: -14 }
                          }
                          transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.22 }}
                          whileHover={{ scale: 1.08, rotate: 4 }}
                          className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-indigo-200 bg-indigo-50 dark:border-indigo-900 dark:bg-slate-900"
                        >
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={bundle.profile.full_name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-sm font-bold text-indigo-600">
                              {bundle.profile.full_name.slice(0, 2)}
                            </div>
                          )}
                        </motion.div>
                        <div>
                          <p className="text-xs font-semibold tracking-wide text-indigo-600 dark:text-sky-400">
                            {t.hero.kicker}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {bundle.profile.availability}
                          </p>
                        </div>
                      </motion.div>

                      <motion.h1
                        initial={{ opacity: 0, y: 18, filter: 'blur(5px)' }}
                        animate={
                          heroReady
                            ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                            : { opacity: 0, y: 18, filter: 'blur(5px)' }
                        }
                        transition={{ duration: 0.65, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-6 font-display text-[clamp(2rem,3.5vw,3.05rem)] font-bold leading-[1.12] tracking-tight text-balance text-slate-900 dark:text-slate-50"
                      >
                        {bundle.profile.headline}
                      </motion.h1>

                      <motion.p
                        initial={{ opacity: 0, y: 14 }}
                        animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                        transition={{ duration: 0.55, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300"
                      >
                        {bundle.profile.summary}
                      </motion.p>
                    </div>

                    <motion.div
                      initial={{ opacity: 0, y: 16 }}
                      animate={heroReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
                      transition={{ duration: 0.5, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      className="mt-8 flex flex-wrap items-center gap-3 border-t border-slate-200/75 pt-6 dark:border-slate-800/80"
                    >
                      <motion.a
                        href="#projects"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.94 }}
                        onMouseMove={trackCursor}
                        className="btn-magnetic group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-sky-700 whitespace-nowrap shrink-0"
                      >
                        <span>{t.hero.primaryCta}</span>
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:rotate-12" />
                      </motion.a>
                      <motion.a
                        href="#contact"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.94 }}
                        onMouseMove={trackCursor}
                        className="btn-magnetic group inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-indigo-500 hover:text-indigo-700 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-400"
                      >
                        <Mail className="h-4 w-4 transition-transform duration-200 group-hover:-rotate-12" />
                        <span>{t.hero.secondaryCta}</span>
                      </motion.a>
                    </motion.div>
                  </motion.div>
                </div>

                {/* Full-Width 4-Column KPI Strip: Each Card Enters from a Distinct Direction */}
                <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
                  {[
                    {
                      label: t.hero.kpiYears,
                      value: bundle.profile.years_experience,
                      initial: { opacity: 0, x: -24, y: 6 },
                    },
                    {
                      label: t.hero.kpiSystems,
                      value: bundle.profile.systems_shipped,
                      initial: { opacity: 0, y: 24, scale: 0.94 },
                    },
                    {
                      label: t.hero.kpiUptime,
                      value: bundle.profile.uptime_sla,
                      initial: { opacity: 0, y: -18, scale: 0.94 },
                    },
                    {
                      label: t.hero.kpiLanguages,
                      value: bundle.profile.languages_spoken,
                      initial: { opacity: 0, x: 24, y: 6 },
                    },
                  ].map((kpi, idx) => (
                    <motion.div
                      key={kpi.label}
                      initial={kpi.initial}
                      animate={
                        heroReady
                          ? { opacity: 1, x: 0, y: 0, scale: 1 }
                          : kpi.initial
                      }
                      transition={{ duration: 0.52, delay: 0.36 + idx * 0.07, ease: [0.16, 1, 0.3, 1] }}
                      whileHover={{ y: -4, scale: 1.015 }}
                      className="glass-surface rounded-xl border border-slate-200/80 px-5 py-4 transition-colors hover:border-indigo-400/70 dark:border-slate-800/80 dark:hover:border-sky-500/60"
                    >
                      <p className="font-display text-2xl font-bold tabular-nums tracking-tight text-slate-900 dark:text-slate-50">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                        {kpi.label}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* MARQUEE SECTION DIVIDER: HORIZON SWEEP */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.92 }}
                whileInView={{ opacity: 1, scaleX: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden border-y border-slate-200/75 bg-white/75 py-3 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/70 no-print"
              >
                <div className="animate-marquee font-mono text-xs font-medium text-slate-600 dark:text-slate-400">
                  <span className="px-4">{t.hero.marquee}</span>
                  <span className="px-4 text-indigo-600 dark:text-sky-400">{t.hero.marquee}</span>
                  <span className="px-4">{t.hero.marquee}</span>
                  <span className="px-4 text-teal-600 dark:text-teal-400">{t.hero.marquee}</span>
                </div>
              </motion.div>

              {/* SECTION 01: PROJECTS BENTO — OPPOSITE HEADER GLIDE + VARIED CARD ORBITS */}
              <section
                id="projects"
                className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
              >
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <motion.div
                    initial={{ opacity: 0, x: -34 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-2xl"
                  >
                    <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                      {t.sections.projectsHeading}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                      {t.sections.projectsSubtitle}
                    </p>
                  </motion.div>

                  {/* Filter Tabs gliding in from right */}
                  <motion.div
                    initial={{ opacity: 0, x: 34 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="glass-surface flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 p-1 dark:border-slate-800/80 no-print"
                  >
                    {(
                      [
                        ['All', t.filters.all],
                        ['Distributed Systems', t.filters.distributed],
                        ['Full-Stack', t.filters.fullstack],
                        ['Developer Tools', t.filters.devtools],
                      ] as ['All' | ProjectCategory, string][]
                    ).map(([key, label]) => (
                      <motion.button
                        key={key}
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.94 }}
                        onMouseMove={trackCursor}
                        onClick={() => setProjectFilter(key)}
                        className={`btn-magnetic rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                          projectFilter === key
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-indigo-900 dark:text-slate-400 dark:hover:text-sky-100'
                        }`}
                      >
                        {label}
                      </motion.button>
                    ))}
                  </motion.div>
                </div>

                <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredProjects.map((project, idx) => {
                    const isFeatured = project.featured && projectFilter === 'All' && idx === 0;
                    const imgUrl = sanitizeExternalUrl(project.image_url);
                    const cardInitial = isFeatured
                      ? { opacity: 0, scale: 0.93, y: 34, filter: 'blur(4px)' }
                      : idx % 2 === 1
                      ? { opacity: 0, x: 28, y: 26, rotate: 1.2 }
                      : { opacity: 0, x: -28, y: 26, rotate: -1.2 };

                    return (
                      <motion.button
                        key={project.id}
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        onMouseMove={trackCursor}
                        initial={cardInitial}
                        whileInView={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: 0, filter: 'blur(0px)' }}
                        whileHover={{ y: -6, scale: 1.012 }}
                        whileTap={{ scale: 0.98 }}
                        viewport={{ once: true, amount: 0.14 }}
                        transition={{ duration: 0.55, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
                        className={`glass-surface btn-magnetic group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 text-start hover:border-indigo-400/80 dark:border-slate-800/80 dark:hover:border-sky-500/70 ${
                          isFeatured ? 'md:col-span-2 lg:col-span-2' : 'col-span-1'
                        }`}
                      >
                        <div
                          className={`relative w-full overflow-hidden bg-slate-100 dark:bg-slate-900 ${
                            isFeatured ? 'aspect-[16/9]' : 'aspect-[4/3]'
                          }`}
                        >
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={project.title}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                            />
                          ) : (
                            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-indigo-500/12 via-sky-50/70 to-slate-100 p-6 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-950">
                              <motion.div whileHover={{ rotate: 12, scale: 1.15 }}>
                                <Layers className="h-8 w-8 text-indigo-600 dark:text-sky-400" />
                              </motion.div>
                              <span className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                                {project.category}
                              </span>
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

                          <div className="absolute right-4 bottom-3.5 left-4 flex items-end justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 text-xs font-medium text-slate-200">
                                <span>{project.category}</span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">{project.period}</span>
                              </div>
                              <h3 className="mt-0.5 font-display text-lg font-bold text-white sm:text-xl">
                                {project.title}
                              </h3>
                            </div>
                            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-md transition-all duration-200 group-hover:rotate-12 group-hover:scale-110 group-hover:bg-indigo-600">
                              <ArrowUpRight className="h-4 w-4" />
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-5">
                          <div>
                            <p className="text-xs font-semibold text-indigo-700 dark:text-sky-400">
                              {project.impact_metric}
                            </p>
                            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                              {project.summary}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-200/70 pt-3 font-mono text-[11px] text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
                            {project.tech_stack.slice(0, 5).map((tech, tIdx) => (
                              <span key={tech} className="inline-flex items-center gap-2">
                                {tIdx > 0 && (
                                  <span aria-hidden="true" className="text-sky-500">
                                    ·
                                  </span>
                                )}
                                <span>{tech}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 02: EXPERIENCE & PROFILE — ALTERNATING ORBITAL SLINGSHOT */}
              <section
                id="experience"
                className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
              >
                <motion.div
                  id="about"
                  initial={{ opacity: 0, scale: 0.94, y: 22 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                  className="mb-10 max-w-2xl"
                >
                  <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                    {t.sections.experienceHeading}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                    {t.sections.experienceSubtitle}
                  </p>
                </motion.div>

                <div className="grid gap-8 lg:grid-cols-12">
                  {/* Left Experience Column: Alternating Left / Right Arrival */}
                  <div className="space-y-5 lg:col-span-8">
                    {isLoading ? (
                      <div className="glass-surface rounded-2xl border border-slate-200/80 p-8 text-sm text-slate-500 dark:border-slate-800">
                        Loading engineering background...
                      </div>
                    ) : (
                      bundle.experiences.map((exp, idx) => {
                        const fromLeft = idx % 2 === 0;
                        return (
                          <motion.article
                            key={exp.id}
                            initial={{
                              opacity: 0,
                              x: fromLeft ? -42 : 42,
                              rotate: fromLeft ? -1 : 1,
                            }}
                            whileInView={{ opacity: 1, x: 0, rotate: 0 }}
                            whileHover={{ y: -3 }}
                            viewport={{ once: true, amount: 0.18 }}
                            transition={{
                              duration: 0.55,
                              delay: idx * 0.06,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="glass-surface rounded-2xl border border-slate-200/80 p-6 transition-colors hover:border-indigo-400/75 dark:border-slate-800/80 dark:hover:border-sky-500/60"
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                                {exp.role}
                              </h3>
                              <span className="font-mono text-xs font-medium tabular-nums text-indigo-700 dark:text-sky-400">
                                {exp.period}
                              </span>
                            </div>

                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                              <span className="text-slate-800 dark:text-slate-200">{exp.company}</span>
                              <span aria-hidden="true">·</span>
                              <span>{exp.location}</span>
                            </div>

                            <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              {exp.description}
                            </p>

                            {exp.highlights.length > 0 && (
                              <ul className="mt-4 space-y-2 border-t border-slate-200/70 pt-4 text-sm text-slate-600 dark:border-slate-800/70 dark:text-slate-300">
                                {exp.highlights.map((bullet) => (
                                  <li key={bullet} className="flex items-start gap-2.5">
                                    <span
                                      aria-hidden="true"
                                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-600 dark:bg-sky-400"
                                    />
                                    <span>{bullet}</span>
                                  </li>
                                ))}
                              </ul>
                            )}

                            {exp.tech_stack.length > 0 && (
                              <div className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-slate-200/70 pt-3 font-mono text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
                                {exp.tech_stack.map((tech, tIdx) => (
                                  <span key={tech} className="inline-flex items-center gap-2">
                                    {tIdx > 0 && (
                                      <span aria-hidden="true" className="text-sky-500">
                                        ·
                                      </span>
                                    )}
                                    <span>{tech}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </motion.article>
                        );
                      })
                    )}
                  </div>

                  {/* Right Profile & Education Column: Top-Right Orbital Descent */}
                  <aside className="space-y-6 lg:col-span-4">
                    <motion.div
                      initial={{ opacity: 0, x: 30, y: -16, scale: 0.96 }}
                      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                      className="glass-surface rounded-2xl border border-slate-200/80 p-6 dark:border-slate-800/80"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-indigo-200 bg-indigo-50 dark:border-slate-800 dark:bg-slate-900">
                          {avatarUrl ? (
                            <img
                              src={avatarUrl}
                              alt={bundle.profile.full_name}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center font-display text-xl font-bold text-indigo-600">
                              {bundle.profile.full_name.slice(0, 2)}
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
                            {bundle.profile.full_name}
                          </h3>
                          <p className="mt-0.5 text-xs font-medium text-indigo-700 dark:text-sky-400">
                            {bundle.profile.availability}
                          </p>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <MapPin className="h-3.5 w-3.5 text-indigo-600 dark:text-sky-400" />
                            <span>{bundle.profile.location}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-200/70 pt-4 text-xs font-semibold dark:border-slate-800">
                        {githubUrl && (
                          <motion.a
                            href={githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.94 }}
                            onMouseMove={trackCursor}
                            className="btn-magnetic group inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-700 hover:border-indigo-500 hover:text-indigo-700 dark:border-slate-800 dark:text-slate-300 dark:hover:text-sky-400"
                          >
                            <span>GitHub</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </motion.a>
                        )}
                        {linkedinUrl && (
                          <motion.a
                            href={linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.94 }}
                            onMouseMove={trackCursor}
                            className="btn-magnetic group inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-700 hover:border-indigo-500 hover:text-indigo-700 dark:border-slate-800 dark:text-slate-300 dark:hover:text-sky-400"
                          >
                            <span>LinkedIn</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </motion.a>
                        )}
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.92 }}
                          onMouseMove={trackCursor}
                          onClick={handleCopyEmail}
                          className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/80 px-2.5 py-1.5 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/40 dark:text-sky-400"
                        >
                          <motion.span
                            key={copyPulse}
                            initial={{ scale: 0.6, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                            className="inline-flex"
                          >
                            {copiedEmail ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </motion.span>
                          <span>{copiedEmail ? t.actions.emailCopied : t.actions.copyEmail}</span>
                        </motion.button>
                      </div>
                    </motion.div>

                    {/* Education & Certifications: Delayed Orbital Slide */}
                    <motion.div
                      initial={{ opacity: 0, x: 30, y: 18, scale: 0.96 }}
                      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                      className="glass-surface rounded-2xl border border-slate-200/80 p-6 dark:border-slate-800/80"
                    >
                      <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                        {t.sections.educationTitle}
                      </h3>
                      <div className="mt-4 divide-y divide-slate-200/70 dark:divide-slate-800/70">
                        {bundle.education.map((edu) => (
                          <div key={edu.id} className="py-3 first:pt-0 last:pb-0">
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              {edu.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                              <span>{edu.institution}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">{edu.period}</span>
                            </div>
                            {edu.credential_detail && (
                              <p className="mt-1 text-xs text-indigo-700 dark:text-sky-400">
                                {edu.credential_detail}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </aside>
                </div>
              </section>

              {/* SECTION 03: TECHNICAL CAPABILITIES MATRIX — SYMMETRIC WAVE REVEAL */}
              <section id="skills" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <motion.div
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="max-w-2xl"
                  >
                    <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                      {t.sections.skillsHeading}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                      {t.sections.skillsSubtitle}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, scale: 0.88 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                    className="glass-surface flex flex-wrap items-center gap-1 rounded-xl border border-slate-200/80 p-1 dark:border-slate-800/80 no-print"
                  >
                    {(
                      [
                        ['All', t.filters.allSkills],
                        ['Languages', t.filters.languages],
                        ['Frontend & UI', t.filters.frontend],
                        ['Backend & Data', t.filters.backend],
                        ['Cloud & DevOps', t.filters.cloud],
                      ] as ['All' | SkillCategory, string][]
                    ).map(([key, label]) => (
                      <motion.button
                        key={key}
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.94 }}
                        onMouseMove={trackCursor}
                        onClick={() => setSkillFilter(key)}
                        className={`btn-magnetic rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                          skillFilter === key
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-indigo-900 dark:text-slate-400 dark:hover:text-sky-100'
                        }`}
                      >
                        {label}
                      </motion.button>
                    ))}
                  </motion.div>
                </div>

                <div className="mt-10 grid gap-4 md:grid-cols-2">
                  {filteredSkills.map((skill, idx) => {
                    const leftCol = idx % 2 === 0;
                    return (
                      <motion.div
                        key={skill.id}
                        initial={{ opacity: 0, x: leftCol ? -22 : 22, y: 20 }}
                        whileInView={{ opacity: 1, x: 0, y: 0 }}
                        whileHover={{ y: -3, scale: 1.01 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.45,
                          delay: Math.floor(idx / 2) * 0.06,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="glass-surface rounded-xl border border-slate-200/80 p-5 transition-colors hover:border-indigo-400/80 dark:border-slate-800/80 dark:hover:border-sky-500/70"
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {skill.name}
                          </h3>
                          <span className="font-mono text-xs tabular-nums text-indigo-700 dark:text-sky-400">
                            {skill.proficiency}%
                          </span>
                        </div>

                        <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span>{skill.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">{skill.years_used}</span>
                        </div>

                        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                          <motion.div
                            initial={{ scaleX: 0 }}
                            whileInView={{ scaleX: skill.proficiency / 100 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.72, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                            style={{
                              transformOrigin: currentLangMeta.dir === 'rtl' ? 'right' : 'left',
                            }}
                            className="h-full w-full rounded-full bg-gradient-to-r from-indigo-500 via-sky-500 to-teal-400"
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </section>

              {/* SECTION 04: RECRUITER & HIRING CONTACT — ORBITAL DOCKING REVEAL */}
              <section
                id="contact"
                className="mx-auto max-w-6xl px-4 pt-12 pb-20 sm:px-6 lg:px-8 lg:pb-24"
              >
                <motion.div
                  initial={{ opacity: 0, y: 36, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="glass-surface grid gap-8 rounded-2xl border border-slate-200/80 p-6 sm:p-10 lg:grid-cols-12 dark:border-slate-800/80"
                >
                  <motion.div
                    initial={{ opacity: 0, x: -24 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.52, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col justify-between lg:col-span-5"
                  >
                    <div>
                      <h2 className="font-display text-2xl font-bold tracking-tight text-balance text-slate-900 sm:text-3xl dark:text-slate-50">
                        {t.sections.contactHeading}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                        {t.sections.contactSubtitle}
                      </p>
                    </div>

                    <div className="mt-8 space-y-4 border-t border-slate-200/70 pt-6 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {t.contactForm.directReach}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <motion.a
                          href={`mailto:${bundle.profile.email}`}
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.94 }}
                          onMouseMove={trackCursor}
                          className="btn-magnetic group inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white/80 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-500 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-900/75 dark:text-slate-200"
                        >
                          <Mail className="h-3.5 w-3.5 text-indigo-600 transition-transform group-hover:-rotate-12 dark:text-sky-400" />
                          <span>{bundle.profile.email}</span>
                        </motion.a>
                        <motion.button
                          type="button"
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.92 }}
                          onMouseMove={trackCursor}
                          onClick={handleCopyEmail}
                          className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/80 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/60 dark:bg-indigo-950/50 dark:text-sky-300"
                        >
                          <motion.span
                            key={copyPulse}
                            initial={{ scale: 0.6, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 16 }}
                            className="inline-flex"
                          >
                            {copiedEmail ? (
                              <Check className="h-3.5 w-3.5" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </motion.span>
                          <span>{copiedEmail ? t.actions.emailCopied : t.actions.copyEmail}</span>
                        </motion.button>
                      </div>
                    </div>
                  </motion.div>

                  <motion.form
                    onSubmit={handleContactSubmit}
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.52, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4 lg:col-span-7 no-print"
                  >
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                          {t.contactForm.nameLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={t.contactForm.namePlaceholder}
                          className="mt-1.5 w-full rounded-lg border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-slate-100"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                          {t.contactForm.emailLabel}
                        </label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder={t.contactForm.emailPlaceholder}
                          className="mt-1.5 w-full rounded-lg border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-slate-100"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.contactForm.companyLabel}
                      </label>
                      <input
                        type="text"
                        value={contactCompany}
                        onChange={(e) => setContactCompany(e.target.value)}
                        placeholder={t.contactForm.companyPlaceholder}
                        className="mt-1.5 w-full rounded-lg border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-slate-100"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                        {t.contactForm.messageLabel}
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={t.contactForm.messagePlaceholder}
                        className="mt-1.5 w-full rounded-lg border border-slate-200/90 bg-white/85 px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/85 dark:text-slate-100"
                      />
                    </div>

                    {msgError && (
                      <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                        {msgError}
                      </p>
                    )}

                    {msgSentSuccess && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="h-4 w-4" />
                        <span>{t.actions.messageSent}</span>
                      </p>
                    )}

                    <div className="flex justify-end">
                      <motion.button
                        type="submit"
                        disabled={isSendingMsg}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.94 }}
                        onMouseMove={trackCursor}
                        className="btn-magnetic group inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-sky-700 disabled:opacity-60"
                      >
                        <Send className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        <span>{isSendingMsg ? t.actions.sending : t.actions.sendMessage}</span>
                      </motion.button>
                    </div>
                  </motion.form>
                </motion.div>
              </section>
            </main>

            {/* QUIET FOOTER */}
            <footer className="relative z-10 border-t border-slate-200/75 bg-white/60 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/60">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
                <span>
                  © {new Date().getFullYear()} {bundle.profile.full_name} · {t.footer.builtWith}
                </span>
                <span>{t.footer.readyForRecruiters}</span>
              </div>
            </footer>

            {/* FULLSCREEN PROJECT LIGHTBOX */}
            <ProjectLightbox
              project={selectedProject}
              onClose={() => setSelectedProject(null)}
              t={t}
              isOwner={isOwnerAuthed}
              onEditProject={(proj) => {
                setProjectToEdit(proj);
                navigateWithSplash('editor');
              }}
              onDeleteProject={handleDeleteProject}
            />
          </>
        )}
      </div>
    </MotionConfig>
  );
}
