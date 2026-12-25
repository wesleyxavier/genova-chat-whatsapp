import { forwardRef, type InputHTMLAttributes } from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = '', ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white border border-[#DDE3DF] text-[0.9375rem] text-[#1A2420] placeholder:text-[#6B7A73] transition-colors focus:border-[#2F7D5B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D5B] focus-visible:ring-offset-2 disabled:bg-[#EEF2EF] disabled:opacity-60 ${className}`}
      {...props}
    />
  );
});
