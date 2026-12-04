-- ============================================================================
-- Portfolio Database Schema & Row Level Security (RLS) for Supabase
-- Run this script inside your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Profile Table (Single row for your main portfolio profile)
CREATE TABLE IF NOT EXISTS public.portfolio_profile (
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

-- 2. Work Experience Table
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

-- 3. Engineering Projects Table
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

-- 4. Technical Skills Table
CREATE TABLE IF NOT EXISTS public.portfolio_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  proficiency INT NOT NULL CHECK (proficiency BETWEEN 1 AND 100),
  years_used TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Education & Certifications Table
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

-- 6. Recruiter Messages Table (Optional: recruiters can send messages directly)
CREATE TABLE IF NOT EXISTS public.recruiter_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  company TEXT,
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================================
-- Enable Row Level Security (RLS)
-- ============================================================================
ALTER TABLE public.portfolio_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recruiter_messages ENABLE ROW LEVEL SECURITY;

-- Public Read Policies (Recruiters can view your portfolio without logging in)
CREATE POLICY "Public read profile" ON public.portfolio_profile FOR SELECT USING (true);
CREATE POLICY "Public read experiences" ON public.portfolio_experiences FOR SELECT USING (true);
CREATE POLICY "Public read projects" ON public.portfolio_projects FOR SELECT USING (true);
CREATE POLICY "Public read skills" ON public.portfolio_skills FOR SELECT USING (true);
CREATE POLICY "Public read education" ON public.portfolio_education FOR SELECT USING (true);

-- Public Insert Policy for Recruiter Messages
CREATE POLICY "Anyone can send recruiter message" ON public.recruiter_messages FOR INSERT WITH CHECK (true);
CREATE POLICY "Authenticated owner can read messages" ON public.recruiter_messages FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Authenticated owner can delete messages" ON public.recruiter_messages FOR DELETE USING (auth.uid() IS NOT NULL);

-- Owner Write Policies (Only authenticated Supabase Auth users can modify data)
CREATE POLICY "Owner manage profile" ON public.portfolio_profile FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage experiences" ON public.portfolio_experiences FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage projects" ON public.portfolio_projects FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage skills" ON public.portfolio_skills FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owner manage education" ON public.portfolio_education FOR ALL USING (auth.uid() IS NOT NULL) WITH CHECK (auth.uid() IS NOT NULL);
