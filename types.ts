
export interface SocialLink {
  platform: string;
  url: string;
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface Project {
  id: string;
  title: string;
  description: string;
  tags: string[];
  link: string;
  image: string;
}

export interface Experience {
  id: string;
  company: string;
  position: string;
  duration: string;
  description: string;
}

export type LayoutType = 'modern' | 'minimalist' | 'glass';

export interface PortfolioData {
  basics: {
    name: string;
    role: string;
    bio: string;
    avatar: string;
    email: string;
    location: string;
    copywriter: string;
    trademark: string;
    version: string;
    socials: SocialLink[];
  };
  skills: SkillCategory[];
  projects: Project[];
  experience: Experience[];
  theme: {
    primaryColor: string;
    secondaryColor: string;
    font: string;
    layout: LayoutType;
    darkMode: boolean;
  };
}
