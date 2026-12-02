export interface Profile {
  full_name: string;
  headline: string;
  short_bio: string | null;
  about: string | null;
  interests: string[];
  location: string | null;
  email: string | null;
  phone: string | null;
  photo_media_id: number | null;
  about_photo_media_id: number | null;
  hero_media_id: number | null;
  has_cv: boolean;
}

export interface SiteSettings {
  site_title: string;
  site_description: string | null;
  site_keywords: string | null;
  footer_text: string | null;
  contact_intro: string | null;
  availability_text: string | null;
  show_availability: boolean;
  og_image_media_id: number | null;
}

export interface SocialLink {
  id: number;
  platform: string;
  label: string;
  url: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  icon: string | null;
}

export interface Project {
  id: number;
  title: string;
  slug: string;
  category: string | null;
  summary: string | null;
  description: string | null;
  tech_stack: string[];
  features: string[];
  github_url: string | null;
  demo_url: string | null;
  cover_media_id: number | null;
  is_featured: boolean;
}

export interface ProjectDetail extends Project {
  images: { id: number; media_id: number; caption: string | null }[];
}

export interface Certificate {
  id: number;
  title: string;
  issuer: string | null;
  issue_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  description: string | null;
  image_media_id: number | null;
}

export interface Education {
  id: number;
  institution: string;
  degree: string | null;
  major: string | null;
  start_year: number | null;
  end_year: number | null;
  graduation_date: string | null;
  gpa: number | null;
  gpa_scale: number | null;
  description: string | null;
}

export interface Experience {
  id: number;
  organization: string;
  position: string;
  type: string;
  period: string | null;
  description: string[];
}

export interface Portfolio {
  profile: Profile | null;
  settings: SiteSettings | null;
  social_links: SocialLink[];
  skills: Skill[];
  projects: Project[];
  certificates: Certificate[];
  education: Education[];
  experiences: Experience[];
}
