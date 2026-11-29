import React from 'react';
import type { LucideIcon } from 'lucide-react';

export function Pill({
  children,
  kind = 'green',
}: {
  children: React.ReactNode;
  kind?: 'green' | 'neutral' | 'sand' | 'blue';
}) {
  return <span className={`pill ${kind}`}>{children}</span>;
}

export function IconBox({
  icon: Icon,
  kind = 'green',
}: {
  icon: LucideIcon;
  kind?: 'green' | 'sand' | 'blue';
}) {
  return (
    <span className={`icon-box ${kind}`}>
      <Icon size={20} />
    </span>
  );
}

export function SectionHead({
  eyebrow,
  title,
  desc,
  children,
}: {
  eyebrow: string;
  title: string;
  desc: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-page-head">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {children}
    </div>
  );
}

export function TipCard({
  icon: Icon,
  title,
  desc,
  label,
  link,
  kind = 'green',
  onNavigate,
}: {
  icon: LucideIcon;
  title: string;
  desc: string;
  label: string;
  link: string;
  kind?: 'green' | 'sand' | 'blue';
  onNavigate: (path: string) => void;
}) {
  return (
    <article className={`card tip-card ${kind}`}>
      <div className="tip-top">
        <IconBox icon={Icon} kind={kind} />
      </div>
      <h3>{title}</h3>
      <p>{desc}</p>
      <button
        className="text-link"
        onClick={() => onNavigate(link)}
        type="button"
      >
        {label}
      </button>
    </article>
  );
}
