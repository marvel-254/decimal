import { Facebook, Instagram, Youtube, Linkedin, Music2 } from "lucide-react";
import { SOCIAL_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

const ICONS = {
  Facebook,
  Instagram,
  TikTok: Music2,
  YouTube: Youtube,
  LinkedIn: Linkedin,
} as const;

export function SocialIcon({ name, className }: { name: (typeof SOCIAL_LINKS)[number]["name"]; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} aria-hidden />;
}

export function SocialLinks({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-2.5", className)}>
      {SOCIAL_LINKS.map((social) => (
        <li key={social.name}>
          <a
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={social.label}
            title={social.label}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-2xl bg-white/80 text-ink shadow-clay-soft transition-all duration-200 hover:-translate-y-0.5 hover:text-primary hover:shadow-clay-button",
              compact ? "h-10 w-10" : "min-h-11 px-3.5 py-2 text-xs font-bold",
            )}
          >
            <SocialIcon name={social.name} className="h-4 w-4" />
            {!compact && <span>{social.name}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
