import { AlertCircle, RefreshCw } from 'lucide-react';
import { Button } from '../atoms/Button';

export interface InlineErrorBannerProps {
  message: string;
  retryLabel: string;
  onRetry: () => void;
}

export function InlineErrorBanner({ message, retryLabel, onRetry }: InlineErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-2.5 rounded-xl border border-[#F5C2C0] bg-[#FEF3F2] p-3 text-[#B42318]"
    >
      <div className="flex items-start gap-2 text-[0.8125rem] font-medium leading-snug">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" aria-hidden="true" />
        <span>{message}</span>
      </div>
      <div className="flex justify-end">
        <Button variant="secondary" size="sm" onClick={onRetry} className="text-[#B42318] border-[#F5C2C0] hover:bg-white">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{retryLabel}</span>
        </Button>
      </div>
    </div>
  );
}
