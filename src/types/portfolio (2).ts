export type LanguageCode = 'en' | 'id' | 'ja' | 'ko' | 'zh' | 'ar' | 'ru';

export interface PortfolioProfile {
  id: string;
  full_name: string;
  headline: string;
  summary: string;
  location: string;
  availability: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
  avatar_url: string;
  hero_image_url: string;
  years_experience: string;
  systems_shipped: string;
  uptime_sla: string;
  languages_spoken: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  description: string;
  highlights: string[];
  tech_stack: string[];
  sort_order: number;
}

export type ProjectCategory = 'Distributed Systems' | 'Full-Stack' | 'Developer Tools';

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  period: string;
  summary: string;
  architecture_notes: string;
  impact_metric: string;
  tech_stack: string[];
  image_url: string;
  live_url: string;
  repo_url: string;
  featured: boolean;
  sort_order: number;
}

export type SkillCategory = 'Languages' | 'Frontend & UI' | 'Backend & Data' | 'Cloud & DevOps';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  years_used: string;
  sort_order: number;
}

export interface EducationItem {
  id: string;
  title: string;
  institution: string;
  period: string;
  kind: 'degree' | 'certification';
  credential_detail: string;
  sort_order: number;
}

export interface RecruiterMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  company: string;
  message: string;
  created_at: string;
}

export interface PortfolioBundle {
  profile: PortfolioProfile;
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  skills: SkillItem[];
  education: EducationItem[];
}
