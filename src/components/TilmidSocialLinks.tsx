import React from 'react';
import { Mail, ExternalLink } from 'lucide-react';
import { TILMID_BRAND } from '../data/brand';
import { Language } from '../types/tilmid';

interface TilmidSocialLinksProps {
  language: Language;
  compact?: boolean;
}

export const TilmidSocialLinks: React.FC<TilmidSocialLinksProps> = ({
  language,
  compact = false,
}) => {
  const isAr = language === 'ar';

  const socials = [
    {
      name: 'Instagram',
      href: TILMID_BRAND.instagramUrl,
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      ),
    },
    {
      name: 'TikTok',
      href: TILMID_BRAND.tiktokUrl,
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
        </svg>
      ),
    },
    {
      name: 'Facebook',
      href: TILMID_BRAND.facebookUrl,
      icon: (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={`mailto:${TILMID_BRAND.email}`}
        className={`inline-flex items-center gap-2 rounded-xl border border-[#040FD9]/20 dark:border-[#7A86FF]/30 bg-[#040FD9]/6 dark:bg-[#040FD9]/20 text-[#040FD9] dark:text-[#98A2FF] font-medium transition-colors hover:bg-[#040FD9]/12 ${
          compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[44px] px-3.5 text-xs sm:text-sm'
        }`}
      >
        <Mail className="w-4 h-4 shrink-0" />
        <span>{TILMID_BRAND.email}</span>
      </a>

      {socials.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${item.name} TILMID`}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-[#0D163D]/12 dark:border-white/15 bg-white dark:bg-[#111936] text-[#0D163D] dark:text-[#F4F6FC] font-medium transition-colors hover:border-[#040FD9] dark:hover:border-[#7A86FF] ${
            compact ? 'min-h-[38px] px-3 text-xs' : 'min-h-[44px] px-3.5 text-xs sm:text-sm'
          }`}
        >
          {item.icon}
          <span>{item.name}</span>
          {!compact && <ExternalLink className="w-3 h-3 opacity-60" />}
        </a>
      ))}

      {!compact && (
        <span className="sr-only">
          {isAr ? 'تواصل مع تلميذ' : 'Contacter TILMID'}
        </span>
      )}
    </div>
  );
};
