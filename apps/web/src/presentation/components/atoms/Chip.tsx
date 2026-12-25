import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function Chip({ className = '', type = 'button', children, ...props }: ChipProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-start min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#E6F2EC] text-[#1F6B4A] border border-[#C6DFD2] text-[0.8125rem] font-medium text-left transition-all duration-150 cursor-pointer hover:bg-[#D5E9DE] hover:border-[#2F7D5B] hover:translate-x-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-x-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D5B] focus-visible:ring-offset-2 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
