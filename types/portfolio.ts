export type ImageType = "desktop" | "mobile";

export interface ProjectImage {
  src: string;
  type: ImageType;
}

export interface Project {
  id: number;
  /** Period shown on the timeline, e.g. "2026 – Present" or "Dec – 2024" */
  title: string;
  /** Context shown under the period, e.g. "Part-time Job at Marokko Biz" */
  subtitle: string;
  projectName: string;
  description: string;
  link?: string;
  images: ProjectImage[];
  /** True when the project is still being worked on */
  current: boolean;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  school: string;
  period: string;
}

export interface LandingData {
  name: string;
  role: string;
  tagline: string;
  profileImage: string;
}

export interface AboutData {
  /** First part of the intro sentence, e.g. "I'm Mohamed, a" */
  intro: string;
  /** Highlighted part of the intro sentence */
  highlight: string;
  bio: string;
  skills: SkillGroup[];
  education: EducationItem[];
}

export interface ContactData {
  subtitle: string;
  description: string;
  email: string;
  phone: string;
  location: string;
}

export interface SocialLink {
  name: string;
  href: string;
}

export interface NavLink {
  name: string;
  href: string;
}

export interface PortfolioData {
  landing: LandingData;
  about: AboutData;
  projects: Project[];
  contact: ContactData;
  socials: SocialLink[];
  links: NavLink[];
  updatedAt: string;
}

/** Data sent from the dashboard when saving (server sets `updatedAt`). */
export type PortfolioInput = Omit<PortfolioData, "updatedAt"> & {
  updatedAt?: string;
};
