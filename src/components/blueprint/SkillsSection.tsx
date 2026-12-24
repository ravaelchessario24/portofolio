import React from 'react';
import {
  SiAnydesk,
  SiClaude,
  SiGithub,
  SiGooglecolab,
  SiMysql,
  SiPostgresql,
  SiTeamviewer,
  SiVercel,
} from 'react-icons/si';
import { VscVscode } from 'react-icons/vsc';
import { TbBrandOffice } from 'react-icons/tb';
import { type Lang } from './blueprintData';
import { MobileCurtainBlock, MobileCurtainReveal } from './MobileCurtainReveal';

interface MarqueeSkillItem {
  name: string;
  renderIcon: () => React.ReactNode;
}

/* ==========================================================================
   OFFICIAL BRAND LOGOS (Authentic Brand Colors for Light & Dark Mode)
   ========================================================================== */

function OfficialPythonLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      <path
        fill="#3776AB"
        d="M11.9 2.2c-4.7 0-4.4 2-4.4 2v2.1h4.5v.6H5.7S2.5 6.5 2.5 11.4s2.8 4.7 2.8 4.7h1.7v-2.3s-.1-2.8 2.8-2.8h4.8s2.7 0 2.7-2.6V4.8s.4-2.6-5.4-2.6zm-2.6 1.5a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8z"
      />
      <path
        fill="#FFD43B"
        d="M12.1 21.8c4.7 0 4.4-2 4.4-2v-2.1H12v-.6h6.3s3.2.4 3.2-4.5-2.8-4.7-2.8-4.7H17v2.3s.1 2.8-2.8 2.8H9.4s-2.7 0-2.7 2.6v3.6s-.4 2.6 5.4 2.6zm2.6-1.5a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8z"
      />
    </svg>
  );
}

function OfficialSqlLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="w-[19px] h-[19px] shrink-0 text-[#2563EB] dark:text-[#60A5FA]"
      aria-hidden="true"
    >
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M4.5 5.5v6.2c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8V5.5"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path
        d="M4.5 11.7v6.3c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-6.3"
        stroke="currentColor"
        strokeWidth="1.9"
      />
    </svg>
  );
}

function OfficialJsLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="3" fill="#F7DF1E" />
      <path
        fill="#18181B"
        d="M12.9 17.5c0 1.7-.98 2.6-2.54 2.6-1.35 0-2.16-.7-2.55-1.56l1.39-.84c.26.47.52.87 1.12.87.57 0 .93-.23.93-1.1V11.6h1.65v5.9zm2.05.35c.36.6.87 1.04 1.73 1.04.73 0 1.2-.36 1.2-.87 0-.6-.48-.82-1.29-1.17l-.44-.19c-1.28-.54-2.12-1.22-2.12-2.66 0-1.32 1.01-2.33 2.58-2.33 1.12 0 1.93.39 2.51 1.41l-1.37.88c-.3-.54-.63-.76-1.14-.76-.52 0-.85.33-.85.76 0 .53.33.74 1.09 1.07l.44.19c1.5.64 2.35 1.3 2.35 2.78 0 1.59-1.25 2.46-2.93 2.46-1.64 0-2.7-.78-3.22-1.81l1.46-.8z"
      />
    </svg>
  );
}

function OfficialTsLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] shrink-0" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="3" fill="#3178C6" />
      <path
        fill="#FFFFFF"
        d="M13.2 13.1h-2.35v6.6H9.17v-6.6H6.85v-1.4h6.35v1.4zm1.72 4.65c.46.37 1.17.65 1.94.65.8 0 1.25-.33 1.25-.83 0-.5-.37-.76-1.31-1.1l-.44-.16c-1.29-.47-2.07-1.13-2.07-2.38 0-1.42 1.12-2.43 2.79-2.43.92 0 1.66.22 2.2.58l-.52 1.27c-.45-.3-1.02-.5-1.65-.5-.72 0-1.16.32-1.16.78 0 .48.39.73 1.28 1.06l.44.16c1.43.52 2.18 1.2 2.18 2.47 0 1.52-1.18 2.5-3.02 2.5-1.05 0-1.94-.28-2.5-.69l.59-1.38z"
      />
    </svg>
  );
}

function OfficialWindowsLogo() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="w-[18px] h-[18px] shrink-0 text-[#0078D4] dark:text-[#38BDF8]"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="2.5" y="2.5" width="8.7" height="8.7" rx="1" />
      <rect x="12.8" y="2.5" width="8.7" height="8.7" rx="1" />
      <rect x="2.5" y="12.8" width="8.7" height="8.7" rx="1" />
      <rect x="12.8" y="12.8" width="8.7" height="8.7" rx="1" />
    </svg>
  );
}

function OfficialLinuxTuxLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
      {/* Tux Head & Back */}
      <path
        fill="#1E1E22"
        className="dark:fill-[#27272A]"
        d="M12 2.4c-2.6 0-4.1 1.9-4.1 4.5 0 1.2.15 2-.45 3.1C6.2 12.2 5 14.3 5 16.8c0 2.5 1.8 4.2 4.3 4.5h5.4c2.5-.3 4.3-2 4.3-4.5 0-2.5-1.2-4.6-2.45-6.8-.6-1.1-.45-1.9-.45-3.1 0-2.6-1.5-4.5-4.1-4.5z"
      />
      {/* Subtle ring outline in dark mode */}
      <path
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="0.7"
        d="M12 2.4c-2.6 0-4.1 1.9-4.1 4.5 0 1.2.15 2-.45 3.1C6.2 12.2 5 14.3 5 16.8c0 2.5 1.8 4.2 4.3 4.5h5.4c2.5-.3 4.3-2 4.3-4.5 0-2.5-1.2-4.6-2.45-6.8-.6-1.1-.45-1.9-.45-3.1 0-2.6-1.5-4.5-4.1-4.5z"
      />
      {/* White Belly */}
      <ellipse cx="12" cy="15.3" rx="4.1" ry="4.9" fill="#FFFFFF" />
      {/* Eyes */}
      <ellipse cx="10.25" cy="6.6" rx="1.15" ry="1.4" fill="#FFFFFF" />
      <ellipse cx="13.75" cy="6.6" rx="1.15" ry="1.4" fill="#FFFFFF" />
      <circle cx="10.55" cy="6.7" r="0.58" fill="#111113" />
      <circle cx="13.45" cy="6.7" r="0.58" fill="#111113" />
      {/* Iconic Golden Beak */}
      <path fill="#F59E0B" d="M9.6 8.35c1.5-.65 3.3-.65 4.8 0-.4 1.3-1.45 2.05-2.4 2.05s-2-.75-2.4-2.05z" />
      {/* Golden Webbed Feet */}
      <ellipse cx="8.1" cy="20.4" rx="2.7" ry="1.35" fill="#F59E0B" />
      <ellipse cx="15.9" cy="20.4" rx="2.7" ry="1.35" fill="#F59E0B" />
    </svg>
  );
}

function OfficialGoogleWorkspaceLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M21.6 12.23c0-.72-.06-1.4-.18-2.06H12v3.9h5.39a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.98-4.3 2.98-7.36z"
      />
      <path
        fill="#34A853"
        d="M12 22c2.7 0 4.96-.9 6.62-2.41l-3.23-2.5c-.9.6-2.04.96-3.39.96-2.6 0-4.81-1.76-5.6-4.12H3.06v2.58A10 10 0 0 0 12 22z"
      />
      <path
        fill="#FBBC05"
        d="M6.4 13.93a6.03 6.03 0 0 1 0-3.86V7.49H3.06a10 10 0 0 0 0 9.02l3.34-2.58z"
      />
      <path
        fill="#EA4335"
        d="M12 5.95c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.95 14.7 2 12 2a10 10 0 0 0-8.94 5.49l3.34 2.58c.79-2.36 3-4.12 5.6-4.12z"
      />
    </svg>
  );
}

function OfficialCanvaLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="canva-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#00C4CC" />
          <stop offset="55%" stopColor="#26A0DA" />
          <stop offset="100%" stopColor="#7D2AE8" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="url(#canva-grad)" />
      <path
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
        d="M15.4 9.1a4.35 4.35 0 1 0 .25 5.65"
      />
    </svg>
  );
}

function OfficialAntigravityLogo({ src }: { src: string }) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className="w-[19px] h-[19px] shrink-0 object-contain"
      loading="eager"
      decoding="async"
    />
  );
}

function OfficialGeminiLogo() {
  return (
    <svg viewBox="0 0 24 24" className="w-[19px] h-[19px] shrink-0" aria-hidden="true">
      <defs>
        <linearGradient id="gemini-grad" x1="15%" y1="15%" x2="85%" y2="85%">
          <stop offset="0%" stopColor="#4285F4" />
          <stop offset="50%" stopColor="#7C5CFF" />
          <stop offset="100%" stopColor="#26C6DA" />
        </linearGradient>
      </defs>
      <path
        fill="url(#gemini-grad)"
        d="M12 2.2c.6 5.2 4.6 9.2 9.8 9.8-5.2.6-9.2 4.6-9.8 9.8-.6-5.2-4.6-9.2-9.8-9.8 5.2-.6 9.2-4.6 9.8-9.8z"
      />
    </svg>
  );
}

/* ==========================================================================
   ROW 1 (TOP -> SLIDES LEFT): SKILLS & PLATFORMS
   ========================================================================== */
const TOP_SKILLS_ROW: MarqueeSkillItem[] = [
  { name: 'Python', renderIcon: () => <OfficialPythonLogo /> },
  { name: 'SQL', renderIcon: () => <OfficialSqlLogo /> },
  { name: 'JavaScript', renderIcon: () => <OfficialJsLogo /> },
  { name: 'TypeScript', renderIcon: () => <OfficialTsLogo /> },
  {
    name: 'MySQL',
    renderIcon: () => (
      <SiMysql className="w-6 h-6 shrink-0 text-[#00758F] dark:text-[#5EC2E6]" aria-hidden="true" />
    ),
  },
  {
    name: 'PostgreSQL',
    renderIcon: () => (
      <SiPostgresql
        className="w-[21px] h-[21px] shrink-0 text-[#336791] dark:text-[#7CB8F0]"
        aria-hidden="true"
      />
    ),
  },
  { name: 'Windows', renderIcon: () => <OfficialWindowsLogo /> },
  { name: 'Linux', renderIcon: () => <OfficialLinuxTuxLogo /> },
];

/* ==========================================================================
   ROW 2 (BOTTOM -> SLIDES RIGHT): TOOLS, REMOTE IT SUPPORT & AI WORKFLOW
   ========================================================================== */
function getBottomToolsRow(withBase: (p: string) => string): MarqueeSkillItem[] {
  return [
    {
      name: 'VS Code',
      renderIcon: () => (
        <VscVscode
          className="w-[20px] h-[20px] shrink-0 text-[#007ACC] dark:text-[#38BDF8]"
          aria-hidden="true"
        />
      ),
    },
    {
      name: 'Google Colab',
      renderIcon: () => (
        <SiGooglecolab
          className="w-[21px] h-[21px] shrink-0 text-[#F9AB00] dark:text-[#FBBF24]"
          aria-hidden="true"
        />
      ),
    },
    {
      name: 'GitHub',
      renderIcon: () => (
        <SiGithub
          className="w-[19px] h-[19px] shrink-0 text-[#181717] dark:text-[#FFFFFF]"
          aria-hidden="true"
        />
      ),
    },
    {
      name: 'Vercel',
      renderIcon: () => (
        <SiVercel
          className="w-[17px] h-[17px] shrink-0 text-[#000000] dark:text-[#FFFFFF]"
          aria-hidden="true"
        />
      ),
    },
    {
      name: 'Microsoft Office',
      renderIcon: () => (
        <TbBrandOffice
          className="w-[20px] h-[20px] shrink-0 text-[#D83B01] dark:text-[#FB7142]"
          aria-hidden="true"
        />
      ),
    },
    { name: 'Google Workspace', renderIcon: () => <OfficialGoogleWorkspaceLogo /> },
    { name: 'Canva', renderIcon: () => <OfficialCanvaLogo /> },
    {
      name: 'AnyDesk',
      renderIcon: () => (
        <SiAnydesk
          className="w-[19px] h-[19px] shrink-0 text-[#EF443B] dark:text-[#F87171]"
          aria-hidden="true"
        />
      ),
    },
    {
      name: 'TeamViewer',
      renderIcon: () => (
        <SiTeamviewer
          className="w-[20px] h-[20px] shrink-0 text-[#0E8EE9] dark:text-[#38BDF8]"
          aria-hidden="true"
        />
      ),
    },
    {
      name: 'Antigravity',
      renderIcon: () => (
        <OfficialAntigravityLogo src={withBase('images/antigravity-logo.png')} />
      ),
    },
    {
      name: 'Claude',
      renderIcon: () => (
        <SiClaude
          className="w-[19px] h-[19px] shrink-0 text-[#D97757] dark:text-[#F0977B]"
          aria-hidden="true"
        />
      ),
    },
    { name: 'Gemini', renderIcon: () => <OfficialGeminiLogo /> },
  ];
}

function MarqueeRow({
  items,
  direction,
  trackId,
}: {
  items: MarqueeSkillItem[];
  direction: 'left' | 'right';
  trackId: string;
}) {
  const animClass = direction === 'left' ? 'skills-marquee-left' : 'skills-marquee-right';

  const renderGroup = (suffix: string, ariaHidden?: boolean) => (
    <div
      aria-hidden={ariaHidden}
      className="flex shrink-0 items-center gap-7 sm:gap-9 pr-7 sm:pr-9"
    >
      {items.map((item) => (
        <div
          key={`${item.name}-${suffix}`}
          className="group/item inline-flex items-center gap-2.5 select-none transition-transform duration-200 hover:-translate-y-[1px]"
        >
          <span className="inline-flex items-center justify-center transition-transform duration-200 group-hover/item:scale-110">
            {item.renderIcon()}
          </span>
          <span className="text-[13.5px] sm:text-[14px] font-medium tracking-[-0.012em] text-neutral-700 dark:text-neutral-200 group-hover/item:text-neutral-950 dark:group-hover/item:text-white transition-colors whitespace-nowrap">
            {item.name}
          </span>
        </div>
      ))}
    </div>
  );

  return (
    <div
      data-skills-marquee={trackId}
      data-direction={direction}
      className="skills-marquee-mask group/track relative overflow-hidden py-1.5"
    >
      <div className={`flex w-max items-center ${animClass} group-hover/track:[animation-play-state:paused]`}>
        {renderGroup('a')}
        {renderGroup('b', true)}
      </div>
    </div>
  );
}

export function SkillsSection({
  lang,
  withBase,
}: {
  lang: Lang;
  withBase: (p: string) => string;
}) {
  const bottomToolsRow = React.useMemo(() => getBottomToolsRow(withBase), [withBase]);

  return (
    <section id="skills" className="bp-reveal w-full py-2 scroll-mt-16">
      <div className="px-4">
        <h2
          data-bp="section"
          className="text-xl md:text-2xl font-semibold tracking-[-0.025em] text-neutral-900 dark:text-neutral-100"
        >
          <MobileCurtainReveal
            text={lang === 'id' ? 'Keahlian & Teknologi' : 'Skills & Technologies'}
          />
        </h2>

        {/* Dual Opposite-Direction Seamless Brand Logo Marquee (Clean Borderless Aesthetic) */}
        <MobileCurtainBlock delayMs={50}>
          <div className="mt-5 flex flex-col gap-3.5 sm:gap-4">
            <MarqueeRow items={TOP_SKILLS_ROW} direction="left" trackId="skills-top" />
            <MarqueeRow items={bottomToolsRow} direction="right" trackId="tools-bottom" />
          </div>
        </MobileCurtainBlock>
      </div>
    </section>
  );
}
