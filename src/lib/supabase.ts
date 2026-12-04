import { createClient, SupabaseClient, User } from '@supabase/supabase-js';
import { DEFAULT_PORTFOLIO } from '../data/defaultPortfolio';
import {
  EducationItem,
  ExperienceItem,
  PortfolioBundle,
  PortfolioProfile,
  ProjectItem,
  RecruiterMessage,
  SkillItem,
} from '../types/portfolio';

function cleanEnvVar(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.trim().replace(/^["']|["']$/g, '');
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const supabaseUrl = cleanEnvVar(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = cleanEnvVar(import.meta.env.VITE_SUPABASE_ANON_KEY);

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    isValidHttpUrl(supabaseUrl) &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

function initSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.warn('Failed to initialize Supabase client, falling back to preview mode:', err);
    return null;
  }
}

export const supabase: SupabaseClient | null = initSupabaseClient();

const PREVIEW_DATA_KEY = 'portfolio_preview_bundle_v1';
const PREVIEW_MESSAGES_KEY = 'portfolio_preview_messages_v1';
const PREVIEW_PASSCODE_HASH_KEY = 'portfolio_preview_passcode_hash_v1';

export function sanitizeExternalUrl(url: string | undefined | null): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    const base = import.meta.env.BASE_URL || '/';
    if (trimmed.startsWith('/src/assets/') && base !== '/') {
      const normalizedBase = base.endsWith('/') ? base : `${base}/`;
      return `${normalizedBase}${trimmed.slice(1)}`;
    }
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
    return '';
  } catch {
    return '';
  }
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function hasLocalPreviewPasscode(): boolean {
  try {
    return Boolean(localStorage.getItem(PREVIEW_PASSCODE_HASH_KEY));
  } catch {
    return false;
  }
}

export async function claimLocalPreviewPasscode(passcode: string): Promise<void> {
  const clean = passcode.trim();
  if (clean.length < 4) {
    throw new Error('Passcode must be at least 4 characters.');
  }
  const hash = await sha256Hex(`portfolio-local:${clean}`);
  localStorage.setItem(PREVIEW_PASSCODE_HASH_KEY, hash);
}

export async function verifyLocalPreviewPasscode(passcode: string): Promise<boolean> {
  const stored = localStorage.getItem(PREVIEW_PASSCODE_HASH_KEY);
  if (!stored) return false;
  const candidate = await sha256Hex(`portfolio-local:${passcode.trim()}`);
  return candidate === stored;
}

function readLocalBundle(): PortfolioBundle {
  try {
    const raw = localStorage.getItem(PREVIEW_DATA_KEY);
    if (!raw) return structuredClone(DEFAULT_PORTFOLIO);
    const parsed = JSON.parse(raw) as Partial<PortfolioBundle>;
    return {
      profile: parsed.profile ?? structuredClone(DEFAULT_PORTFOLIO.profile),
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences
        : structuredClone(DEFAULT_PORTFOLIO.experiences),
      projects: Array.isArray(parsed.projects)
        ? parsed.projects
        : structuredClone(DEFAULT_PORTFOLIO.projects),
      skills: Array.isArray(parsed.skills)
        ? parsed.skills
        : structuredClone(DEFAULT_PORTFOLIO.skills),
      education: Array.isArray(parsed.education)
        ? parsed.education
        : structuredClone(DEFAULT_PORTFOLIO.education),
    };
  } catch {
    return structuredClone(DEFAULT_PORTFOLIO);
  }
}

function writeLocalBundle(bundle: PortfolioBundle): void {
  localStorage.setItem(PREVIEW_DATA_KEY, JSON.stringify(bundle));
}

export function resetLocalBundle(): PortfolioBundle {
  const fresh = structuredClone(DEFAULT_PORTFOLIO);
  writeLocalBundle(fresh);
  return fresh;
}

export async function fetchPortfolioBundle(): Promise<PortfolioBundle> {
  if (!supabase) {
    return readLocalBundle();
  }

  try {
    const [profileRes, expRes, projRes, skillRes, eduRes] = await Promise.all([
      supabase.from('portfolio_profile').select('*').limit(1).maybeSingle(),
      supabase.from('portfolio_experiences').select('*').order('sort_order', { ascending: true }),
      supabase.from('portfolio_projects').select('*').order('sort_order', { ascending: true }),
      supabase.from('portfolio_skills').select('*').order('sort_order', { ascending: true }),
      supabase.from('portfolio_education').select('*').order('sort_order', { ascending: true }),
    ]);

    return {
      profile: (profileRes.data as PortfolioProfile | null) ?? DEFAULT_PORTFOLIO.profile,
      experiences:
        expRes.data && expRes.data.length > 0
          ? (expRes.data as ExperienceItem[])
          : DEFAULT_PORTFOLIO.experiences,
      projects:
        projRes.data && projRes.data.length > 0
          ? (projRes.data as ProjectItem[])
          : DEFAULT_PORTFOLIO.projects,
      skills:
        skillRes.data && skillRes.data.length > 0
          ? (skillRes.data as SkillItem[])
          : DEFAULT_PORTFOLIO.skills,
      education:
        eduRes.data && eduRes.data.length > 0
          ? (eduRes.data as EducationItem[])
          : DEFAULT_PORTFOLIO.education,
    };
  } catch (err) {
    console.warn('Supabase fetch failed, falling back to default portfolio:', err);
    return DEFAULT_PORTFOLIO;
  }
}

export async function getCurrentSupabaseUser(): Promise<User | null> {
  if (!supabase) return null;
  try {
    const { data } = await supabase.auth.getUser();
    return data.user ?? null;
  } catch {
    return null;
  }
}

export async function signInSupabaseOwner(email: string, password: string): Promise<User> {
  if (!supabase) throw new Error('Supabase is not configured.');
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (!data.user) throw new Error('Authentication succeeded without user payload.');
  return data.user;
}

export async function signOutSupabaseOwner(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

function toReadableError(err: unknown, fallback: string): Error {
  if (err instanceof Error) return err;
  if (err && typeof err === 'object') {
    const e = err as { message?: string; code?: string; details?: string; hint?: string };
    if (e.code === 'PGRST205' || e.code === '42P01') {
      return new Error(
        'Tabel database belum dibuat di Supabase. Buka tab "Panduan Supabase & GitHub", salin skema SQL lengkap, lalu jalankan di Supabase → SQL Editor.'
      );
    }
    if (e.code === '42501') {
      return new Error(
        'Izin ditolak oleh Row Level Security (RLS). Pastikan Anda sudah login dan kebijakan RLS di supabase/schema.sql sudah dijalankan.'
      );
    }
    const parts = [e.message, e.details, e.hint].filter(Boolean);
    if (parts.length > 0) {
      return new Error(parts.join(' — '));
    }
  }
  return new Error(fallback);
}

export async function saveProfile(profile: PortfolioProfile): Promise<PortfolioProfile> {
  if (!supabase) {
    const bundle = readLocalBundle();
    bundle.profile = profile;
    writeLocalBundle(bundle);
    return profile;
  }

  let targetId = profile.id;
  if (!targetId || targetId === 'default-profile') {
    const { data: existing, error: lookupError } = await supabase
      .from('portfolio_profile')
      .select('id')
      .limit(1)
      .maybeSingle();
    if (lookupError) {
      throw toReadableError(lookupError, 'Gagal memeriksa tabel portfolio_profile di Supabase.');
    }
    targetId = (existing as { id?: string } | null)?.id || crypto.randomUUID();
  }

  const payload = {
    id: targetId,
    full_name: profile.full_name,
    headline: profile.headline,
    summary: profile.summary,
    location: profile.location,
    availability: profile.availability,
    email: profile.email,
    github_url: profile.github_url,
    linkedin_url: profile.linkedin_url,
    website_url: profile.website_url,
    avatar_url: profile.avatar_url,
    hero_image_url: profile.hero_image_url,
    years_experience: profile.years_experience,
    systems_shipped: profile.systems_shipped,
    uptime_sla: profile.uptime_sla,
    languages_spoken: profile.languages_spoken,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from('portfolio_profile')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw toReadableError(error, 'Gagal menyimpan profil ke Supabase.');
  return data as PortfolioProfile;
}

export async function saveExperience(item: ExperienceItem): Promise<ExperienceItem> {
  if (!supabase) {
    const bundle = readLocalBundle();
    const exists = bundle.experiences.some((e) => e.id === item.id);
    bundle.experiences = exists
      ? bundle.experiences.map((e) => (e.id === item.id ? item : e))
      : [...bundle.experiences, item];
    bundle.experiences.sort((a, b) => a.sort_order - b.sort_order);
    writeLocalBundle(bundle);
    return item;
  }

  const isSeedId = !item.id || item.id.startsWith('exp-');
  const payload = {
    ...item,
    id: isSeedId ? crypto.randomUUID() : item.id,
  };

  const { data, error } = await supabase
    .from('portfolio_experiences')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw toReadableError(error, 'Gagal menyimpan pengalaman kerja ke Supabase.');
  return data as ExperienceItem;
}

export async function deleteExperience(id: string): Promise<void> {
  if (!supabase) {
    const bundle = readLocalBundle();
    bundle.experiences = bundle.experiences.filter((e) => e.id !== id);
    writeLocalBundle(bundle);
    return;
  }
  if (id.startsWith('exp-')) return;
  const { error } = await supabase.from('portfolio_experiences').delete().eq('id', id);
  if (error) throw toReadableError(error, 'Gagal menghapus pengalaman kerja.');
}

export async function saveProject(item: ProjectItem): Promise<ProjectItem> {
  if (!supabase) {
    const bundle = readLocalBundle();
    const exists = bundle.projects.some((p) => p.id === item.id);
    bundle.projects = exists
      ? bundle.projects.map((p) => (p.id === item.id ? item : p))
      : [...bundle.projects, item];
    bundle.projects.sort((a, b) => a.sort_order - b.sort_order);
    writeLocalBundle(bundle);
    return item;
  }

  const isSeedId = !item.id || item.id.startsWith('proj-');
  const payload = {
    ...item,
    id: isSeedId ? crypto.randomUUID() : item.id,
  };

  const { data, error } = await supabase
    .from('portfolio_projects')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw toReadableError(error, 'Gagal menyimpan proyek ke Supabase.');
  return data as ProjectItem;
}

export async function deleteProject(id: string): Promise<void> {
  if (!supabase) {
    const bundle = readLocalBundle();
    bundle.projects = bundle.projects.filter((p) => p.id !== id);
    writeLocalBundle(bundle);
    return;
  }
  if (id.startsWith('proj-')) return;
  const { error } = await supabase.from('portfolio_projects').delete().eq('id', id);
  if (error) throw toReadableError(error, 'Gagal menghapus proyek.');
}

export async function saveSkill(item: SkillItem): Promise<SkillItem> {
  if (!supabase) {
    const bundle = readLocalBundle();
    const exists = bundle.skills.some((s) => s.id === item.id);
    bundle.skills = exists
      ? bundle.skills.map((s) => (s.id === item.id ? item : s))
      : [...bundle.skills, item];
    bundle.skills.sort((a, b) => a.sort_order - b.sort_order);
    writeLocalBundle(bundle);
    return item;
  }

  const isSeedId = !item.id || item.id.startsWith('sk-');
  const payload = {
    ...item,
    id: isSeedId ? crypto.randomUUID() : item.id,
  };

  const { data, error } = await supabase
    .from('portfolio_skills')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw toReadableError(error, 'Gagal menyimpan keahlian ke Supabase.');
  return data as SkillItem;
}

export async function deleteSkill(id: string): Promise<void> {
  if (!supabase) {
    const bundle = readLocalBundle();
    bundle.skills = bundle.skills.filter((s) => s.id !== id);
    writeLocalBundle(bundle);
    return;
  }
  if (id.startsWith('sk-')) return;
  const { error } = await supabase.from('portfolio_skills').delete().eq('id', id);
  if (error) throw toReadableError(error, 'Gagal menghapus keahlian.');
}

export async function saveEducation(item: EducationItem): Promise<EducationItem> {
  if (!supabase) {
    const bundle = readLocalBundle();
    const exists = bundle.education.some((ed) => ed.id === item.id);
    bundle.education = exists
      ? bundle.education.map((ed) => (ed.id === item.id ? item : ed))
      : [...bundle.education, item];
    bundle.education.sort((a, b) => a.sort_order - b.sort_order);
    writeLocalBundle(bundle);
    return item;
  }

  const isSeedId = !item.id || item.id.startsWith('edu-');
  const payload = {
    ...item,
    id: isSeedId ? crypto.randomUUID() : item.id,
  };

  const { data, error } = await supabase
    .from('portfolio_education')
    .upsert(payload, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw toReadableError(error, 'Gagal menyimpan pendidikan ke Supabase.');
  return data as EducationItem;
}

export async function deleteEducation(id: string): Promise<void> {
  if (!supabase) {
    const bundle = readLocalBundle();
    bundle.education = bundle.education.filter((ed) => ed.id !== id);
    writeLocalBundle(bundle);
    return;
  }
  if (id.startsWith('edu-')) return;
  const { error } = await supabase.from('portfolio_education').delete().eq('id', id);
  if (error) throw toReadableError(error, 'Gagal menghapus pendidikan.');
}

export async function submitRecruiterMessage(
  msg: Omit<RecruiterMessage, 'id' | 'created_at'>
): Promise<void> {
  if (!supabase) {
    const existing = readLocalMessages();
    const next: RecruiterMessage = {
      ...msg,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(PREVIEW_MESSAGES_KEY, JSON.stringify([next, ...existing]));
    return;
  }

  const { error } = await supabase.from('recruiter_messages').insert(msg);
  if (error) throw toReadableError(error, 'Gagal mengirim pesan.');
}

function readLocalMessages(): RecruiterMessage[] {
  try {
    const raw = localStorage.getItem(PREVIEW_MESSAGES_KEY);
    return raw ? (JSON.parse(raw) as RecruiterMessage[]) : [];
  } catch {
    return [];
  }
}

export async function fetchRecruiterMessages(): Promise<RecruiterMessage[]> {
  if (!supabase) {
    return readLocalMessages();
  }
  const { data, error } = await supabase
    .from('recruiter_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw toReadableError(error, 'Gagal mengambil pesan masuk.');
  return (data as RecruiterMessage[]) ?? [];
}

export async function removeRecruiterMessage(id: string): Promise<void> {
  if (!supabase) {
    const next = readLocalMessages().filter((m) => m.id !== id);
    localStorage.setItem(PREVIEW_MESSAGES_KEY, JSON.stringify(next));
    return;
  }
  const { error } = await supabase.from('recruiter_messages').delete().eq('id', id);
  if (error) throw toReadableError(error, 'Gagal menghapus pesan.');
}

export async function seedDefaultPortfolioToSupabase(bundle: PortfolioBundle): Promise<PortfolioBundle> {
  if (!supabase) throw new Error('Supabase is not configured.');

  const profilePayload = {
    ...bundle.profile,
    id: crypto.randomUUID(),
    updated_at: new Date().toISOString(),
  };
  const pRes = await supabase.from('portfolio_profile').insert(profilePayload);
  if (pRes.error) throw toReadableError(pRes.error, 'Gagal menyinkronkan profil.');

  const expPayloads = bundle.experiences.map((e, idx) => ({
    ...e,
    id: crypto.randomUUID(),
    sort_order: idx + 1,
  }));
  const eRes = await supabase.from('portfolio_experiences').insert(expPayloads);
  if (eRes.error) throw toReadableError(eRes.error, 'Gagal menyinkronkan pengalaman.');

  const projPayloads = bundle.projects.map((p, idx) => ({
    ...p,
    id: crypto.randomUUID(),
    sort_order: idx + 1,
  }));
  const prRes = await supabase.from('portfolio_projects').insert(projPayloads);
  if (prRes.error) throw toReadableError(prRes.error, 'Gagal menyinkronkan proyek.');

  const skillPayloads = bundle.skills.map((s, idx) => ({
    ...s,
    id: crypto.randomUUID(),
    sort_order: idx + 1,
  }));
  const sRes = await supabase.from('portfolio_skills').insert(skillPayloads);
  if (sRes.error) throw toReadableError(sRes.error, 'Gagal menyinkronkan keahlian.');

  const eduPayloads = bundle.education.map((ed, idx) => ({
    ...ed,
    id: crypto.randomUUID(),
    sort_order: idx + 1,
  }));
  const edRes = await supabase.from('portfolio_education').insert(eduPayloads);
  if (edRes.error) throw toReadableError(edRes.error, 'Gagal menyinkronkan pendidikan.');

  return fetchPortfolioBundle();
}
