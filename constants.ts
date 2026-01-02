
import { PortfolioData } from './types';

export const INITIAL_DATA: PortfolioData = {
  basics: {
    name: "Juliana Rivers",
    role: "Senior Product Engineer",
    bio: "Pioneering the next generation of cloud-native experiences. Specialized in bridging the gap between high-end design systems and scalable distributed architectures.",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=400&h=400&auto=format&fit=crop",
    email: "hello@rivers.dev",
    location: "Austin, Texas",
    copywriter: "",
    trademark: "",
    version: "",
    socials: [
      { platform: "github", url: "https://github.com" },
      { platform: "linkedin", url: "https://linkedin.com" },
      { platform: "dribbble", url: "https://dribbble.com" }
    ]
  },
  skills: [
    { category: "Frontend Core", items: ["React 19", "TypeScript", "Tailwind CSS", "Framer Motion"] },
    { category: "Cloud & Dev", items: ["AWS Lambda", "Terraform", "Docker", "Node.js"] }
  ],
  projects: [
    {
      id: "p1",
      title: "Vortex Analytics",
      description: "Real-time visualization engine for high-frequency trading data. Reached 50k DAU within the first month.",
      tags: ["D3.js", "Web Workers", "WebSockets"],
      link: "#",
      image: "https://images.unsplash.com/photo-1551288049-bbda38a5f9a2?q=80&w=800&auto=format&fit=crop"
    },
    {
      id: "p2",
      title: "Zenith Design System",
      description: "A comprehensive UI framework adopted by enterprise teams for cross-platform consistency.",
      tags: ["Storybook", "Stencil.js", "Accessibility"],
      link: "#",
      image: "https://images.unsplash.com/photo-1586717791821-3f44a563eb4c?q=80&w=800&auto=format&fit=crop"
    }
  ],
  experience: [
    {
      id: "e1",
      company: "Stripe",
      position: "Lead UI Engineer",
      duration: "2021 — PRESENT",
      description: "Driving accessibility initiatives and core dashboard performance for the billing engine team."
    }
  ],
  theme: {
    primaryColor: "#6366f1",
    secondaryColor: "#ec4899",
    font: "Inter",
    layout: "glass",
    darkMode: false
  }
};
