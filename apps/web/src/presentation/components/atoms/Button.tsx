import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-[#2F7D5B] text-white hover:bg-[#1F6B4A] active:bg-[#1F6B4A] border border-transparent shadow-sm',
  secondary:
    'bg-white text-[#1A2420] border border-[#DDE3DF] hover:bg-[#EEF2EF] active:bg-[#E6F2EC]',
  ghost:
    'bg-transparent text-[#4A5952] border border-transparent hover:bg-[#EEF2EF] hover:text-[#1A2420]',
  danger:
    'bg-[#B42318] text-white border border-transparent hover:bg-[#912018]',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-3 py-2 text-[0.8125rem] rounded-xl',
  md: 'min-h-[44px] px-4 py-2.5 text-[0.9375rem] rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D5B] focus-visible:ring-offset-2 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
