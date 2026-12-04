import { FormEvent, MouseEvent, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  Database,
  GraduationCap,
  LogOut,
  Moon,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Sun,
  Trash2,
} from 'lucide-react';
import {
  EducationItem,
  ExperienceItem,
  PortfolioBundle,
  PortfolioProfile,
  ProjectCategory,
  ProjectItem,
  RecruiterMessage,
  SkillCategory,
  SkillItem,
} from '../types/portfolio';
import {
  fetchRecruiterMessages,
  isSupabaseConfigured,
  removeRecruiterMessage,
  resetLocalBundle,
  seedDefaultPortfolioToSupabase,
  signOutSupabaseOwner,
} from '../lib/supabase';
import { TranslationStrings } from '../i18n/translations';

type EditorTab =
  | 'profile'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'education'
  | 'messages'
  | 'setup';

interface PortfolioEditorPageProps {
  ownerEmail: string;
  isDark: boolean;
  onToggleTheme: (e: MouseEvent<HTMLButtonElement>) => void;
  onBackToLanding: () => void;
  onSignOut: () => void;
  bundle: PortfolioBundle;
  onSaveProfile: (profile: PortfolioProfile) => Promise<void>;
  onSaveExperience: (item: ExperienceItem) => Promise<void>;
  onDeleteExperience: (id: string) => Promise<void>;
  onSaveProject: (item: ProjectItem) => Promise<void>;
  onDeleteProject: (id: string) => Promise<void>;
  onSaveSkill: (item: SkillItem) => Promise<void>;
  onDeleteSkill: (id: string) => Promise<void>;
  onSaveEducation: (item: EducationItem) => Promise<void>;
  onDeleteEducation: (id: string) => Promise<void>;
  onBundleReplace: (bundle: PortfolioBundle) => void;
  initialProjectToEdit?: ProjectItem | null;
  t: TranslationStrings;
}

const SUPABASE_QUICK_SQL = `CREATE TABLE IF NOT EXISTS public.portfolio_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  headline TEXT NOT NULL,
  summary TEXT NOT NULL,
  location TEXT NOT NULL,
  availability TEXT NOT NULL,
  email TEXT NOT NULL,
  github_url TEXT,
  linkedin_url TEXT,
  website_url TEXT,
  avatar_url TEXT,
  hero_image_url TEXT,
  years_experience TEXT DEFAULT '6+',
  systems_shipped TEXT DEFAULT '28+',
  uptime_sla TEXT DEFAULT '99.98%',
  languages_spoken TEXT DEFAULT 'EN · ID · JP',
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_experiences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT NOT NULL,
  highlights TEXT[] DEFAULT '{}',
  tech_stack TEXT[] DEFAULT '{}',
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  period TEXT NOT NULL,
  summary TEXT NOT NULL,
  architecture_notes TEXT NOT NULL,
  impact_metric TEXT NOT NULL,
  tech_stack TEXT[] DEFAULT '{}',
  image_url TEXT,
  live_url TEXT,
  repo_url TEXT,
  featured BOOLEAN DEFAULT false,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  proficiency INT NOT NULL CHECK (proficiency BETWEEN 1 AND 100),
  years_used TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.portfolio_education (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  institution TEXT NOT NULL,
  period TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'degree',
  credential_detail TEXT,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.recruiter_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  company TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE public.portfolio_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruiter_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read profile" ON public.portfolio_profile FOR SELECT USING (true);
CREATE POLICY "Public read experiences" ON public.portfolio_experiences FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON public.portfolio_projects FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON public.portfolio_skills FOR SELECT USING (true);
CREATE POLICY "Public read education" ON public.portfolio_education FOR SELECT USING (true);

CREATE POLICY "Anyone can send recruiter message" ON public.recruiter_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated owner can read messages" ON public.recruiter_messages FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated owner can delete messages" ON public.recruiter_messages FOR DELETE USING (auth.uid() IS NOT NULL);

CREATE POLICY "Owner manage profile" ON public.portfolio_profile FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage experiences" ON public.portfolio_experiences FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage projects" ON public.portfolio_projects FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage skills" ON public.portfolio_skills FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage education" ON public.portfolio_education FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);`;

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error) return err.message;
  if (err && typeof err === 'object' && 'message' in err && typeof (err as { message?: unknown }).message === 'string') {
    return (err as { message: string }).message;
  }
  return fallback;
}

function trackCursor(e: MouseEvent<HTMLElement>) {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--btn-x', `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty('--btn-y', `${e.clientY - rect.top}px`);
}

export function PortfolioEditorPage({
  ownerEmail,
  isDark,
  onToggleTheme,
  onBackToLanding,
  onSignOut,
  bundle,
  onSaveProfile,
  onSaveExperience,
  onDeleteExperience,
  onSaveProject,
  onDeleteProject,
  onSaveSkill,
  onDeleteSkill,
  onSaveEducation,
  onDeleteEducation,
  onBundleReplace,
  initialProjectToEdit,
  t,
}: PortfolioEditorPageProps) {
  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Profile form state
  const [profileForm, setProfileForm] = useState<PortfolioProfile>(bundle.profile);

  // Experience form state
  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [expHighlightsText, setExpHighlightsText] = useState('');
  const [expStackText, setExpStackText] = useState('');

  // Project form state
  const [editingProj, setEditingProj] = useState<ProjectItem | null>(null);
  const [projStackText, setProjStackText] = useState('');

  // Skill form state
  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);

  // Education form state
  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null);

  // Recruiter messages
  const [messages, setMessages] = useState<RecruiterMessage[]>([]);
  const [copiedSql, setCopiedSql] = useState(false);

  useEffect(() => {
    setProfileForm(bundle.profile);
  }, [bundle.profile]);

  useEffect(() => {
    if (initialProjectToEdit) {
      setActiveTab('projects');
      setEditingProj(initialProjectToEdit);
      setProjStackText(initialProjectToEdit.tech_stack.join(', '));
    }
  }, [initialProjectToEdit]);

  useEffect(() => {
    if (activeTab === 'messages') {
      fetchRecruiterMessages()
        .then(setMessages)
        .catch(() => setMessages([]));
    }
  }, [activeTab]);

  const showSuccessBanner = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
    window.setTimeout(() => setStatusMessage(''), 4500);
  };

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveProfile(profileForm);
      showSuccessBanner('Profil berhasil disimpan & langsung diperbarui di Landing Page.');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Gagal menyimpan profil.'));
    } finally {
      setIsSaving(false);
    }
  };

  const startNewExperience = () => {
    setEditingExp({
      id: `exp-${Date.now()}`,
      role: '',
      company: '',
      location: '',
      period: '2025 — Present',
      description: '',
      highlights: [],
      tech_stack: [],
      sort_order: bundle.experiences.length + 1,
    });
    setExpHighlightsText('');
    setExpStackText('TypeScript, React, PostgreSQL');
  };

  const handleSaveExp = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingExp) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveExperience({
        ...editingExp,
        highlights: expHighlightsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        tech_stack: expStackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditingExp(null);
      showSuccessBanner('Pengalaman kerja tersimpan & langsung tampil di Landing Page.');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Gagal menyimpan pengalaman.'));
    } finally {
      setIsSaving(false);
    }
  };

  const startNewProject = () => {
    setEditingProj({
      id: `proj-${Date.now()}`,
      title: '',
      category: 'Full-Stack',
      period: '2026',
      summary: '',
      architecture_notes: '',
      impact_metric: '',
      tech_stack: [],
      image_url: '',
      live_url: '',
      repo_url: '',
      featured: false,
      sort_order: bundle.projects.length + 1,
    });
    setProjStackText('TypeScript, React, Supabase');
  };

  const handleSaveProj = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProj) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveProject({
        ...editingProj,
        tech_stack: projStackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setEditingProj(null);
      showSuccessBanner('Proyek tersimpan & langsung tampil di Landing Page.');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Gagal menyimpan proyek.'));
    } finally {
      setIsSaving(false);
    }
  };

  const startNewSkill = () => {
    setEditingSkill({
      id: `sk-${Date.now()}`,
      name: '',
      category: 'Languages',
      proficiency: 90,
      years_used: '3 yrs',
      sort_order: bundle.skills.length + 1,
    });
  };

  const handleSaveSkillForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingSkill) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveSkill(editingSkill);
      setEditingSkill(null);
      showSuccessBanner('Keahlian tersimpan & langsung diperbarui di Landing Page.');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Gagal menyimpan keahlian.'));
    } finally {
      setIsSaving(false);
    }
  };

  const startNewEducation = () => {
    setEditingEdu({
      id: `edu-${Date.now()}`,
      title: '',
      institution: '',
      period: '2026',
      kind: 'certification',
      credential_detail: '',
      sort_order: bundle.education.length + 1,
    });
  };

  const handleSaveEducationForm = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingEdu) return;
    setIsSaving(true);
    setErrorMessage('');
    try {
      await onSaveEducation(editingEdu);
      setEditingEdu(null);
      showSuccessBanner('Pendidikan / sertifikasi tersimpan & langsung diperbarui di Landing Page.');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Gagal menyimpan pendidikan.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedSupabase = async () => {
    setIsSaving(true);
    setErrorMessage('');
    try {
      const updated = await seedDefaultPortfolioToSupabase(bundle);
      onBundleReplace(updated);
      showSuccessBanner('Seluruh data awal berhasil disinkronkan ke Supabase.');
    } catch (err) {
      setErrorMessage(extractErrorMessage(err, 'Sinkronisasi Supabase gagal.'));
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetLocal = () => {
    const fresh = resetLocalBundle();
    onBundleReplace(fresh);
    showSuccessBanner('Data preview lokal berhasil dikembalikan ke default.');
  };

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(SUPABASE_QUICK_SQL);
    setCopiedSql(true);
    window.setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleLogoutClick = async () => {
    await signOutSupabaseOwner();
    onSignOut();
  };

  return (
    <div className="relative z-10 min-h-screen">
      {/* Page 3 Dedicated Top Bar */}
      <header className="glass-surface sticky top-0 z-30 border-b border-zinc-200/80 dark:border-zinc-800/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onMouseMove={trackCursor}
              onClick={onBackToLanding}
              className="btn-magnetic inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-sky-600 px-3.5 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700 whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Lihat Landing Page</span>
            </motion.button>
            <span className="hidden truncate text-xs font-medium text-zinc-500 md:inline dark:text-zinc-400">
              {t.admin.title} · {ownerEmail}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onMouseMove={trackCursor}
              onClick={onToggleTheme}
              aria-label={isDark ? t.controls.dayMode : t.controls.nightMode}
              className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/90 px-3 py-1.5 text-xs font-semibold text-indigo-700 whitespace-nowrap shrink-0 dark:border-indigo-900/70 dark:bg-indigo-950/60 dark:text-sky-300"
            >
              {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">
                {isDark ? t.controls.dayMode : t.controls.nightMode}
              </span>
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onMouseMove={trackCursor}
              onClick={handleLogoutClick}
              className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white/80 px-3 py-1.5 text-xs font-semibold text-zinc-700 hover:border-indigo-400 hover:text-indigo-600 whitespace-nowrap shrink-0 dark:border-zinc-700 dark:bg-zinc-900/80 dark:text-zinc-200"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{t.actions.signOut}</span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Main Editor Workspace */}
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-indigo-600 dark:text-sky-400">
              {isSupabaseConfigured ? t.admin.subtitleSupabase : t.admin.subtitlePreview}
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-zinc-50">
              {t.admin.title}
            </h1>
          </div>
        </div>

        {/* Instant Save Confirmation Banner */}
        <AnimatePresence>
          {statusMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-xs font-semibold text-emerald-800 backdrop-blur-md dark:border-emerald-900/60 dark:bg-emerald-950/60 dark:text-emerald-300"
            >
              <span className="inline-flex items-center gap-2">
                <Check className="h-4 w-4" />
                <span>{statusMessage}</span>
              </span>
              <button
                type="button"
                onClick={onBackToLanding}
                onMouseMove={trackCursor}
                className="btn-magnetic inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <span>Buka Landing Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {errorMessage && (
          <div className="mb-6 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
            {errorMessage}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="glass-surface mb-6 flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200/80 p-1.5 dark:border-zinc-800/80">
          {(
            [
              ['profile', t.admin.tabProfile],
              ['experience', t.admin.tabExperience],
              ['projects', t.admin.tabProjects],
              ['skills', t.admin.tabSkills],
              ['education', t.sections.educationTitle],
              ['messages', t.admin.tabMessages],
              ['setup', t.admin.tabSetup],
            ] as [EditorTab, string][]
          ).map(([tabKey, label]) => (
            <motion.button
              key={tabKey}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onMouseMove={trackCursor}
              onClick={() => setActiveTab(tabKey)}
              className={`btn-magnetic rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 ${
                activeTab === tabKey
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
              }`}
            >
              {label}
            </motion.button>
          ))}
        </div>

        {/* Tab Content Panel */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="glass-surface rounded-2xl border border-zinc-200/80 p-6 sm:p-8 dark:border-zinc-800/80"
        >
          {/* PROFILE TAB */}
          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Nama Lengkap
                </label>
                <input
                  required
                  value={profileForm.full_name}
                  onChange={(e) => setProfileForm({ ...profileForm, full_name: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Lokasi
                </label>
                <input
                  required
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Headline Utama Hero
                </label>
                <input
                  required
                  value={profileForm.headline}
                  onChange={(e) => setProfileForm({ ...profileForm, headline: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Ringkasan Profil Software Engineer
                </label>
                <textarea
                  rows={3}
                  required
                  value={profileForm.summary}
                  onChange={(e) => setProfileForm({ ...profileForm, summary: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Status Ketersediaan Rekrutmen
                </label>
                <input
                  value={profileForm.availability}
                  onChange={(e) => setProfileForm({ ...profileForm, availability: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Email Kontak
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  GitHub URL
                </label>
                <input
                  value={profileForm.github_url}
                  onChange={(e) => setProfileForm({ ...profileForm, github_url: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  LinkedIn URL
                </label>
                <input
                  value={profileForm.linkedin_url}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, linkedin_url: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  KPI: Pengalaman
                </label>
                <input
                  value={profileForm.years_experience}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, years_experience: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  KPI: Sistem Dirilis
                </label>
                <input
                  value={profileForm.systems_shipped}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, systems_shipped: e.target.value })
                  }
                  className="mt-1.5 w-full rounded-xl border border-zinc-300 bg-white/90 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-950/90"
                />
              </div>

              <div className="sm:col-span-2 flex justify-end pt-2">
                <motion.button
                  type="submit"
                  disabled={isSaving}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  onMouseMove={trackCursor}
                  className="btn-magnetic inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-indigo-700 hover:to-sky-700 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? t.actions.sending : t.actions.save}</span>
                </motion.button>
              </div>
            </form>
          )}

          {/* EXPERIENCE TAB */}
          {activeTab === 'experience' && (
            <div className="space-y-4">
              {!editingExp ? (
                <>
                  <div className="flex justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      onClick={startNewExperience}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.actions.addItem}</span>
                    </motion.button>
                  </div>
                  <div className="space-y-3">
                    {bundle.experiences.map((exp) => (
                      <div
                        key={exp.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200/80 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
                      >
                        <div>
                          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {exp.role} · {exp.company}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {exp.period} · {exp.location}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => {
                              setEditingExp(exp);
                              setExpHighlightsText(exp.highlights.join('\n'));
                              setExpStackText(exp.tech_stack.join(', '));
                            }}
                            className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>{t.actions.edit}</span>
                          </button>
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => onDeleteExperience(exp.id)}
                            className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 dark:border-rose-900/60 dark:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>{t.actions.delete}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveExp} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium">Posisi / Jabatan</label>
                    <input
                      required
                      value={editingExp.role}
                      onChange={(e) => setEditingExp({ ...editingExp, role: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Perusahaan</label>
                    <input
                      required
                      value={editingExp.company}
                      onChange={(e) => setEditingExp({ ...editingExp, company: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Lokasi</label>
                    <input
                      required
                      value={editingExp.location}
                      onChange={(e) => setEditingExp({ ...editingExp, location: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Periode</label>
                    <input
                      required
                      value={editingExp.period}
                      onChange={(e) => setEditingExp({ ...editingExp, period: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">Deskripsi</label>
                    <textarea
                      rows={2}
                      required
                      value={editingExp.description}
                      onChange={(e) =>
                        setEditingExp({ ...editingExp, description: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">
                      Pencapaian Utama (satu per baris)
                    </label>
                    <textarea
                      rows={3}
                      value={expHighlightsText}
                      onChange={(e) => setExpHighlightsText(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">
                      Tech Stack (pisahkan dengan koma)
                    </label>
                    <input
                      value={expStackText}
                      onChange={(e) => setExpStackText(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingExp(null)}
                      onMouseMove={trackCursor}
                      className="btn-magnetic rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium dark:border-zinc-700"
                    >
                      {t.actions.cancel}
                    </button>
                    <motion.button
                      type="submit"
                      disabled={isSaving}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{t.actions.save}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* PROJECTS TAB */}
          {activeTab === 'projects' && (
            <div className="space-y-4">
              {!editingProj ? (
                <>
                  <div className="flex justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      onClick={startNewProject}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.actions.addItem}</span>
                    </motion.button>
                  </div>
                  <div className="space-y-3">
                    {bundle.projects.map((proj) => (
                      <div
                        key={proj.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200/80 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
                      >
                        <div>
                          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {proj.title}
                          </h3>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {proj.category} · {proj.period} · {proj.impact_metric}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => {
                              setEditingProj(proj);
                              setProjStackText(proj.tech_stack.join(', '));
                            }}
                            className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>{t.actions.edit}</span>
                          </button>
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => onDeleteProject(proj.id)}
                            className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 dark:border-rose-900/60 dark:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>{t.actions.delete}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveProj} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium">Nama Proyek</label>
                    <input
                      required
                      value={editingProj.title}
                      onChange={(e) => setEditingProj({ ...editingProj, title: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Kategori</label>
                    <select
                      value={editingProj.category}
                      onChange={(e) =>
                        setEditingProj({
                          ...editingProj,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="Distributed Systems">Distributed Systems</option>
                      <option value="Full-Stack">Full-Stack</option>
                      <option value="Developer Tools">Developer Tools</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Tahun / Periode</label>
                    <input
                      required
                      value={editingProj.period}
                      onChange={(e) => setEditingProj({ ...editingProj, period: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Metrik Dampak</label>
                    <input
                      required
                      value={editingProj.impact_metric}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, impact_metric: e.target.value })
                      }
                      placeholder="42ms p99 latency"
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">Ringkasan</label>
                    <textarea
                      rows={2}
                      required
                      value={editingProj.summary}
                      onChange={(e) => setEditingProj({ ...editingProj, summary: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">Catatan Arsitektur</label>
                    <textarea
                      rows={2}
                      required
                      value={editingProj.architecture_notes}
                      onChange={(e) =>
                        setEditingProj({ ...editingProj, architecture_notes: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">GitHub Repo URL</label>
                    <input
                      value={editingProj.repo_url}
                      onChange={(e) => setEditingProj({ ...editingProj, repo_url: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Live Demo URL</label>
                    <input
                      value={editingProj.live_url}
                      onChange={(e) => setEditingProj({ ...editingProj, live_url: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">
                      Tech Stack (pisahkan dengan koma)
                    </label>
                    <input
                      value={projStackText}
                      onChange={(e) => setProjStackText(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProj(null)}
                      onMouseMove={trackCursor}
                      className="btn-magnetic rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium dark:border-zinc-700"
                    >
                      {t.actions.cancel}
                    </button>
                    <motion.button
                      type="submit"
                      disabled={isSaving}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{t.actions.save}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* SKILLS TAB */}
          {activeTab === 'skills' && (
            <div className="space-y-4">
              {!editingSkill ? (
                <>
                  <div className="flex justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      onClick={startNewSkill}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.actions.addItem}</span>
                    </motion.button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {bundle.skills.map((skill) => (
                      <div
                        key={skill.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-white/60 p-3.5 dark:border-zinc-800 dark:bg-zinc-900/60"
                      >
                        <div>
                          <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                            {skill.name}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400">
                            {skill.category} · {skill.years_used} · {skill.proficiency}%
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => setEditingSkill(skill)}
                            className="btn-magnetic rounded-lg border border-zinc-300 p-2 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => onDeleteSkill(skill.id)}
                            className="btn-magnetic rounded-lg border border-rose-200 p-2 text-rose-600 dark:border-rose-900/60 dark:text-rose-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveSkillForm} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium">Nama Keahlian</label>
                    <input
                      required
                      value={editingSkill.name}
                      onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Kategori</label>
                    <select
                      value={editingSkill.category}
                      onChange={(e) =>
                        setEditingSkill({
                          ...editingSkill,
                          category: e.target.value as SkillCategory,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="Languages">Languages</option>
                      <option value="Frontend & UI">Frontend & UI</option>
                      <option value="Backend & Data">Backend & Data</option>
                      <option value="Cloud & DevOps">Cloud & DevOps</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Lama Pemakaian</label>
                    <input
                      required
                      value={editingSkill.years_used}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, years_used: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">
                      Tingkat Penguasaan ({editingSkill.proficiency}%)
                    </label>
                    <input
                      type="range"
                      min={40}
                      max={100}
                      value={editingSkill.proficiency}
                      onChange={(e) =>
                        setEditingSkill({
                          ...editingSkill,
                          proficiency: Number(e.target.value),
                        })
                      }
                      className="mt-3 w-full accent-indigo-600"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingSkill(null)}
                      onMouseMove={trackCursor}
                      className="btn-magnetic rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium dark:border-zinc-700"
                    >
                      {t.actions.cancel}
                    </button>
                    <motion.button
                      type="submit"
                      disabled={isSaving}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{t.actions.save}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* EDUCATION TAB */}
          {activeTab === 'education' && (
            <div className="space-y-4">
              {!editingEdu ? (
                <>
                  <div className="flex justify-end">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      onClick={startNewEducation}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>{t.actions.addItem}</span>
                    </motion.button>
                  </div>
                  <div className="space-y-3">
                    {bundle.education.map((edu) => (
                      <div
                        key={edu.id}
                        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200/80 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
                      >
                        <div className="flex items-start gap-3">
                          <GraduationCap className="mt-0.5 h-4 w-4 text-indigo-600 dark:text-sky-400" />
                          <div>
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                              {edu.title}
                            </p>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">
                              {edu.institution} · {edu.period}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => setEditingEdu(edu)}
                            className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>{t.actions.edit}</span>
                          </button>
                          <button
                            type="button"
                            onMouseMove={trackCursor}
                            onClick={() => onDeleteEducation(edu.id)}
                            className="btn-magnetic inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 dark:border-rose-900/60 dark:text-rose-400"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>{t.actions.delete}</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <form onSubmit={handleSaveEducationForm} className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium">Gelar / Nama Sertifikasi</label>
                    <input
                      required
                      value={editingEdu.title}
                      onChange={(e) => setEditingEdu({ ...editingEdu, title: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Institusi / Penerbit</label>
                    <input
                      required
                      value={editingEdu.institution}
                      onChange={(e) =>
                        setEditingEdu({ ...editingEdu, institution: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Tahun / Periode</label>
                    <input
                      required
                      value={editingEdu.period}
                      onChange={(e) => setEditingEdu({ ...editingEdu, period: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium">Jenis</label>
                    <select
                      value={editingEdu.kind}
                      onChange={(e) =>
                        setEditingEdu({
                          ...editingEdu,
                          kind: e.target.value as 'degree' | 'certification',
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    >
                      <option value="degree">Pendidikan / Gelar</option>
                      <option value="certification">Sertifikasi</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium">Detail Kredensial</label>
                    <input
                      value={editingEdu.credential_detail}
                      onChange={(e) =>
                        setEditingEdu({ ...editingEdu, credential_detail: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-950"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingEdu(null)}
                      onMouseMove={trackCursor}
                      className="btn-magnetic rounded-xl border border-zinc-300 px-4 py-2 text-xs font-medium dark:border-zinc-700"
                    >
                      {t.actions.cancel}
                    </button>
                    <motion.button
                      type="submit"
                      disabled={isSaving}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      className="btn-magnetic inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>{t.actions.save}</span>
                    </motion.button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* INBOX TAB */}
          {activeTab === 'messages' && (
            <div className="space-y-3">
              {messages.length === 0 ? (
                <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  {t.admin.noMessages}
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className="rounded-xl border border-zinc-200/80 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/60"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {msg.sender_name}{' '}
                          <span className="font-normal text-zinc-500">
                            · {msg.company || 'Recruiter'}
                          </span>
                        </p>
                        <p className="text-xs text-indigo-600 dark:text-sky-400">
                          {msg.sender_email}
                        </p>
                      </div>
                      <button
                        type="button"
                        onMouseMove={trackCursor}
                        onClick={async () => {
                          await removeRecruiterMessage(msg.id);
                          setMessages((prev) => prev.filter((m) => m.id !== msg.id));
                        }}
                        className="btn-magnetic rounded-lg border border-zinc-200 p-1.5 text-zinc-500 hover:text-rose-600 dark:border-zinc-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">{msg.message}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SETUP TAB */}
          {activeTab === 'setup' && (
            <div className="space-y-5">
              <div className="rounded-xl border border-zinc-200/80 bg-white/60 p-5 dark:border-zinc-800 dark:bg-zinc-900/60">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <Database className="h-5 w-5 text-indigo-600 dark:text-sky-400" />
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      VS Code + Supabase + GitHub Pages Setup
                    </h3>
                  </div>
                  <button
                    type="button"
                    onMouseMove={trackCursor}
                    onClick={handleCopySql}
                    className="btn-magnetic inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium dark:border-zinc-700"
                  >
                    {copiedSql ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedSql ? t.admin.sqlCopied : t.admin.copySql}</span>
                  </button>
                </div>

                <ol className="mt-4 list-decimal space-y-2 pl-5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
                  <li>
                    Jalankan skema SQL lengkap dari <code className="font-mono text-indigo-600 dark:text-sky-400">supabase/schema.sql</code> di Supabase SQL Editor.
                  </li>
                  <li>
                    Buat akun pemilik di <strong>Supabase → Authentication → Users</strong>.
                  </li>
                  <li>
                    Isi <code className="font-mono">VITE_SUPABASE_URL</code> dan <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> di <code className="font-mono">.env</code> (VS Code) serta di <strong>GitHub Secrets → Actions</strong>.
                  </li>
                </ol>

                <div className="mt-5 flex flex-wrap items-center gap-3">
                  {isSupabaseConfigured ? (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      onClick={handleSeedSupabase}
                      disabled={isSaving}
                      className="btn-magnetic inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white hover:from-indigo-700 hover:to-sky-700"
                    >
                      <Database className="h-3.5 w-3.5" />
                      <span>{t.admin.seedSupabase}</span>
                    </motion.button>
                  ) : (
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onMouseMove={trackCursor}
                      onClick={handleResetLocal}
                      className="btn-magnetic inline-flex items-center gap-2 rounded-xl border border-zinc-300 px-4 py-2 text-xs font-semibold text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{t.admin.resetDemo}</span>
                    </motion.button>
                  )}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
