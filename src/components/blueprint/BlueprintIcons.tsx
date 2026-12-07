import React from 'react';

export interface IconProps {
  className?: string;
  filled?: boolean;
}

export function IconHome({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M4.2 10.6L11.2 4.6a1.25 1.25 0 0 1 1.6 0l7 6a1.2 1.2 0 0 1 .4.9v7.2a1.8 1.8 0 0 1-1.8 1.8H5.6a1.8 1.8 0 0 1-1.8-1.8v-7.2c0-.35.15-.68.4-.9Z"
        fill="currentColor"
        fillOpacity={filled ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9.6 20.5v-5.2a1.4 1.4 0 0 1 1.4-1.4h2a1.4 1.4 0 0 1 1.4 1.4v5.2"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconWork({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.2"
        y="7.4"
        width="17.6"
        height="12.6"
        rx="3"
        fill="currentColor"
        fillOpacity={filled ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M8.8 7.4V5.6A1.8 1.8 0 0 1 10.6 3.8h2.8a1.8 1.8 0 0 1 1.8 1.8v1.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M3.5 12.2c2.8 1.15 5.6 1.65 8.5 1.65s5.7-.5 8.5-1.65"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
      <circle cx="12" cy="13.8" r="1.15" fill="currentColor" />
    </svg>
  );
}

export function IconProjects({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.4"
        y="3.4"
        width="7.4"
        height="7.4"
        rx="2.1"
        fill="currentColor"
        fillOpacity={filled ? 0.24 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="13.2"
        y="3.4"
        width="7.4"
        height="7.4"
        rx="2.1"
        fill="currentColor"
        fillOpacity={filled ? 0.14 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="3.4"
        y="13.2"
        width="17.2"
        height="7.4"
        rx="2.2"
        fill="currentColor"
        fillOpacity={filled ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M7.2 16.9h4.6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="16.4" cy="16.9" r="1" fill="currentColor" />
    </svg>
  );
}

export function IconSearch({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="10.8"
        cy="10.8"
        r="6.7"
        fill="currentColor"
        fillOpacity={filled ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth="1.85"
      />
      <path
        d="M15.9 15.9L20.4 20.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M10.8 7.6c.2 1.2.9 1.9 2.1 2.1-1.2.2-1.9.9-2.1 2.1-.2-1.2-.9-1.9-2.1-2.1 1.2-.2 1.9-.9 2.1-2.1Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
    </svg>
  );
}

export function IconMenu({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect
        x="3.8"
        y="4.6"
        width="16.4"
        height="5.6"
        rx="2.4"
        fill="currentColor"
        fillOpacity={filled ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle
        cx="7.2"
        cy="16.4"
        r="2.9"
        fill="currentColor"
        fillOpacity={filled ? 0.24 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <rect
        x="12.6"
        y="13.5"
        width="7.6"
        height="5.8"
        rx="2.4"
        fill="currentColor"
        fillOpacity={filled ? 0.16 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function IconSkills({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.6L20.4 8.2L12 12.8L3.6 8.2L12 3.6Z"
        fill="currentColor"
        fillOpacity={filled ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M4.2 12.5L12 16.8L19.8 12.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.2 16.4L12 20.7L19.8 16.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconEducation({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="12"
        cy="9.2"
        r="5.2"
        fill="currentColor"
        fillOpacity={filled ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M9.1 13.7L7.6 20.6l4.4-2.1 4.4 2.1-1.5-6.9"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="9.2" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function IconHighlights({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3.2c.6 4.7 3.9 8 8.8 8.8-4.9.8-8.2 4.1-8.8 8.8-.6-4.7-3.9-8-8.8-8.8 4.9-.8 8.2-4.1 8.8-8.8Z"
        fill="currentColor"
        fillOpacity={filled ? 0.22 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconAbout({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="8.4"
        fill="currentColor"
        fillOpacity={filled ? 0.18 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="12" r="2.7" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M7.4 10.1a5 5 0 0 1 2.7-2.7"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="0.85" fill="currentColor" />
    </svg>
  );
}

export function IconContact({ className = 'w-[18px] h-[18px]', filled = false }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M20.3 4.4L10.4 14.3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M20.4 4.3L14.2 20.4a.6.6 0 0 1-1.12.02l-2.68-6.12-6.12-2.68a.6.6 0 0 1 .02-1.12L20.4 4.3Z"
        fill="currentColor"
        fillOpacity={filled ? 0.2 : 0}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function IconSun({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle
        cx="12"
        cy="12"
        r="4.2"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.85"
      />
      <path
        d="M12 2.8v2.1M12 19.1v2.1M4.9 4.9l1.5 1.5M17.6 17.6l1.5 1.5M2.8 12h2.1M19.1 12h2.1M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconMoon({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M19.5 14.4A7.6 7.6 0 0 1 9.6 4.5a7.8 7.8 0 1 0 9.9 9.9Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 4.8v2.2M15.4 5.9h2.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function IconGlobe({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="12" cy="12" rx="3.9" ry="8.6" stroke="currentColor" strokeWidth="1.6" />
      <path d="M3.8 9.2h16.4M3.8 14.8h16.4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function IconResume({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M6.6 3.5h7.1l4.7 4.7v11.1a1.7 1.7 0 0 1-1.7 1.7H6.6a1.7 1.7 0 0 1-1.7-1.7V5.2a1.7 1.7 0 0 1 1.7-1.7Z"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M13.5 3.6v4.8h4.8" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path
        d="M8.6 12.6h6.8M8.6 16h4.6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}
