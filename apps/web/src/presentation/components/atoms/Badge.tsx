import type { ReactNode } from 'react';

export type BadgeTone = 'primary' | 'neutral';

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneStyles: Record<BadgeTone, string> = {
  primary: 'bg-[#E6F2EC] text-[#1F6B4A] border border-[#CBE0D5]',
  neutral: 'bg-[#EEF2EF] text-[#4A5952] border border-[#DDE3DF]',
};

export function Badge({ tone = 'primary', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.75rem] font-medium leading-none ${toneStyles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
