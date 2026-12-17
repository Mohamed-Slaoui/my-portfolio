import {
  Dribbble,
  Facebook,
  Github,
  Gitlab,
  Globe,
  Instagram,
  Link as LinkIcon,
  Linkedin,
  Mail,
  MessageCircle,
  Send,
  Twitter,
  Youtube,
} from "lucide-react";

type IconProps = { size?: number; className?: string };

/**
 * Resolve an icon for a social link based on its name / hostname.
 * Used for both the default constants and links managed from the dashboard.
 */
export function getSocialIcon(name: string, { size = 20, className }: IconProps = {}) {
  const key = name.toLowerCase();

  if (key.includes("github")) return <Github size={size} className={className} />;
  if (key.includes("linkedin")) return <Linkedin size={size} className={className} />;
  if (key.includes("twitter") || key === "x" || key.includes("x.com")) {
    return <Twitter size={size} className={className} />;
  }
  if (key.includes("instagram")) return <Instagram size={size} className={className} />;
  if (key.includes("facebook")) return <Facebook size={size} className={className} />;
  if (key.includes("youtube")) return <Youtube size={size} className={className} />;
  if (key.includes("gitlab")) return <Gitlab size={size} className={className} />;
  if (key.includes("dribbble")) return <Dribbble size={size} className={className} />;
  if (key.includes("mail") || key.includes("email")) return <Mail size={size} className={className} />;
  if (key.includes("telegram")) return <Send size={size} className={className} />;
  if (key.includes("whatsapp") || key.includes("message")) {
    return <MessageCircle size={size} className={className} />;
  }
  if (key.includes("website") || key.includes("portfolio") || key.includes("web")) {
    return <Globe size={size} className={className} />;
  }

  return <LinkIcon size={size} className={className} />;
}
