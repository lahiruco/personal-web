import { cn } from '@/lib/utils';

interface SocialLink {
  label: string;
  href: string;
}

const socialLinks: SocialLink[] = [
  { label: 'Facebook (Personal)',  href: 'https://web.facebook.com/lahirukumarasinghe03/' },
  { label: 'Facebook (Auto Page)', href: 'https://web.facebook.com/profile.php?id=100063501139178' },
  { label: 'Instagram',            href: 'https://www.instagram.com/lahiru.auto/' },
  { label: 'LinkedIn',             href: 'https://www.linkedin.com/in/lahiruauto/' },
  { label: 'WhatsApp',             href: 'https://wa.me/94786584504' },
];

interface SocialLinksProps {
  size?: 'sm' | 'md';
  className?: string;
}

/** Social profiles, named in words. */
export default function SocialLinks({ className }: SocialLinksProps) {
  return (
    <ul className={cn('social', className)}>
      {socialLinks.map((link) => (
        <li key={link.label}>
          <a href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label}>
            {link.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
