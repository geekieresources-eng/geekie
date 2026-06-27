import { Facebook, Instagram, Linkedin, Twitter, Youtube, type LucideIcon } from "lucide-react";

export const SOCIAL_LINKS = [
  { name: "Facebook", href: "https://www.facebook.com/GeekieSolutionsLimited", icon: Facebook },
  { name: "Instagram", href: "https://www.instagram.com/geekie.solutionsltd", icon: Instagram },
  { name: "X (Twitter)", href: "https://www.x.com/GeekieResources", icon: Twitter },
  { name: "LinkedIn", href: "https://www.linkedin.com/in/christian-akpan-45a04716", icon: Linkedin },
  { name: "YouTube", href: "https://www.youtube.com/@ChristianAkpanHub", icon: Youtube },
] as const satisfies ReadonlyArray<{ name: string; href: string; icon: LucideIcon }>;

export const SOCIAL_URLS = SOCIAL_LINKS.map((s) => s.href);
