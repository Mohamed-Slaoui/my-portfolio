import { Github, Linkedin } from 'lucide-react';
import {
  CarRentalHero,
  CarRentalCatalog,
  eLearningPlatform1,
  eLearningPlatform2,
  RealEstate1,
  RealEstate2,
  TravelApp1,
  TravelApp2,
  TravelApp3,
  TravelApp4,
  CodeQuest1,
  CodeQuest2,
  CodeQuest3
} from '@/constants/images'
import ProfileImage from '@/assets/profile.png';
import type {
  AboutData,
  ContactData,
  LandingData,
  NavLink,
  PortfolioData,
  Project,
  SocialLink,
} from '@/types/portfolio';

export const links: NavLink[] = [
  {
    name: "About",
    href: "/about",
  },
  {
    name: "Projects",
    href: "/projects",
  },
  {
    name: "Contact",
    href: "/contact",
  }
]

export const socials = [
  {
    name: "GitHub",
    href: "https://github.com/Mohamed-Slaoui",
    icon: <Github size={20} />,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/mohamed-slaoui18/",
    icon: <Linkedin size={20} />,
  },
]

export const defaultSocials: SocialLink[] = socials.map(({ name, href }) => ({
  name,
  href,
}));


const travelAppImages = [
  { src: TravelApp1.src, type: 'mobile' as const },
  { src: TravelApp2.src, type: 'mobile' as const },
  { src: TravelApp3.src, type: 'mobile' as const },
  { src: TravelApp4.src, type: 'mobile' as const },
];

export const codeQuestImages = [
  { src: CodeQuest1.src, type: 'desktop' as const },
  { src: CodeQuest2.src, type: 'desktop' as const },
  { src: CodeQuest3.src, type: 'desktop' as const },
];



export const data: Project[] = [
  {
    id: 6,
    title: "2026 – Present",
    subtitle: "Part-time Job at Marokko Biz",
    projectName: "MarokkoBiz – Corporate Website",
    description:
      "Built and maintain the corporate website for Marokko Biz of 31.01.12 S.A.R.L, a Danish-owned company operating in Morocco since 2012. The site showcases the company's network across real estate investment, securities trading, IT development, and recruitment, featuring team profiles, job listings, and a contact system.",
    link: "https://marokkobiz.com",
    images: [],
    current: true,
  },

  {
    id: 7,
    title: "2025 – Present",
    subtitle: "Part-time Job at Marokko Biz",
    projectName: "De-Bail – Rental Contracts Platform",
    description:
      "Developed a platform for creating professional, legally compliant rental contracts for residential and commercial properties in Morocco. Features include multi-language support (EN/FR/AR), court-ready PDF generation, secure storage, and full compliance with Moroccan rental laws. Trusted by 500+ Moroccan landlords.",
    link: "https://de-bail.com",
    images: [],
    current: true,
  },

  {
    id: 8,
    title: "2026 – Present",
    subtitle: "Part-time Job at Marokko Biz",
    projectName: "Marokko Biz TV – Streaming Platform",
    description:
      "Built a live TV streaming platform featuring multi-language support (EN/FR/AR), a channel lineup including Yahoo Finance, CNN, Bloomberg, and NBC News, plus an archive section and news/ad management dashboard for content publishing.",
    link: "https://marokkobiztv.com/test",
    images: [],
    current: true,
  },

  {
    id: 9,
    title: "2026 – Present",
    subtitle: "Part-time Job at Marokko Biz",
    projectName: "MarocLoi – Legal Research Platform",
    description:
      "Developed a professional legal research platform for Moroccan legislation. Features include searching across 16,000+ indexed articles from 200+ legal sources, official bulletin metadata, legal texts with version tracking, multi-language support (EN/FR/AR), and direct links to original official documents.",
    link: "https://marocloi.com/test",
    images: [],
    current: true,
  },

  {
    id: 1,
    title: "Dec – 2024",
    subtitle: "Academic Project",
    projectName: "CodeQuest",
    description:
      "Collaborated with colleagues to build CodeQuest, a Java-based desktop application designed for computer science education. The platform enables professors to create and manage programming problems, while students can solve and test their code directly inside the app. CodeQuest enhances hands-on learning by helping students strengthen their problem-solving and coding skills.",
    images: codeQuestImages,
    link: "https://github.com/Mohamed-Slaoui/java-quiz-app",
    current: false,
  },

  {
    id: 2,
    title: "Aug – Sep 2024",
    subtitle: "Personal Project",
    projectName: "Travel App",
    description:
      "Built a complete mobile Travel App as a personal project. Focused on UI/UX, navigation, content management, and smooth animations.",
    images: travelAppImages,
    current: false,
  },

  {
    id: 3,
    title: "May – June 2024",
    subtitle: "Internship at GISMA IT SOLUTIONS",
    projectName: "Real Estate Platform",
    description:
      "Full Stack Developer Internship at GISMA IT SOLUTIONS. Built a real estate platform including authentication, real-time chat, payments, and admin tools.",
    images: [
      { src: RealEstate1.src, type: 'desktop' as const },
      { src: RealEstate2.src, type: 'desktop' as const },
    ],
    current: false,
  },

  {
    id: 4,
    title: "Jan – Apr 2024",
    subtitle: "Academic Project",
    projectName: "E-Learning Platform",
    description:
      "End-of-Studies Academic Project: Collaborated with a colleague to build an e-learning web platform. Focused on frontend architecture and UI using React and Redux.",
    images: [
      { src: eLearningPlatform1.src, type: 'desktop' as const },
      { src: eLearningPlatform2.src, type: 'desktop' as const },
    ],
    current: false,
  },

  {
    id: 5,
    title: "May – Aug 2023",
    subtitle: "Internship at GISMA IT SOLUTIONS",
    projectName: "Car Rental Platform",
    description:
      "A full-stack car rental platform featuring a client interface for browsing cars, making reservations, and managing profiles, plus an admin dashboard for managing vehicles, clients, and bookings.",
    images: [
      { src: CarRentalHero.src, type: 'desktop' as const },
      { src: CarRentalCatalog.src, type: 'desktop' as const },
    ],
    current: false,
  },
];

export const defaultLanding: LandingData = {
  name: "Mohamed Slaoui",
  role: "Software Engineer Student",
  tagline: "Full-stack developer crafting clean, functional digital experiences",
  profileImage: ProfileImage.src,
};

export const defaultAbout: AboutData = {
  intro: "I'm Mohamed, a",
  highlight: "Software Engineering Student",
  bio: "Software Engineering student specializing in full-stack development with hands-on experience building production-ready web and mobile applications using Laravel, React, Next.js, and Stripe. Experienced in scalable systems, REST APIs, authentication, and payment integrations, with a strong focus on clean UI and real-world problem solving.",
  skills: [
    {
      label: "Programming Languages",
      items: ["C", "C++", "Java", "Python", "TypeScript"],
    },
    {
      label: "Frameworks",
      items: ["Laravel", "Spring Boot", "React", "React Native", "Next.js"],
    },
    {
      label: "Databases",
      items: ["MySQL"],
    },
    {
      label: "Tools & Tech",
      items: ["Stripe", "Socket.IO", "Prisma", "Redux", "Sanity CMS", "Tailwind CSS"],
    },
  ],
  education: [
    {
      degree: "Software Engineering Degree",
      school: "ENSIASD, TAROUDANT",
      period: "2024 - Present",
    },
    {
      degree: "Diploma in Computer Science",
      school: "EST, ESSAOUIRA",
      period: "2022 - 2024",
    },
    {
      degree: "Baccalaureate in Physics and Chemistry",
      school: "",
      period: "2021 - 2022",
    },
  ],
};

export const defaultContact: ContactData = {
  subtitle:
    "Have an idea, internship opportunity, or collaboration in mind? Let's build something meaningful together.",
  description:
    "I'm currently open to internships, freelance work, and exciting software projects.",
  email: "mohamedslaoui18@gmail.com",
  phone: "+212 680 615 618",
  location: "Morocco",
};

export const defaultPortfolioData: PortfolioData = {
  landing: defaultLanding,
  about: defaultAbout,
  projects: data,
  contact: defaultContact,
  socials: defaultSocials,
  links,
  updatedAt: "",
};
