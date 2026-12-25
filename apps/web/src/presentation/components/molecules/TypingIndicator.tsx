import { useI18n } from '../../../i18n/useI18n';

export function TypingIndicator() {
  const { t } = useI18n();

  return (
    <div
      className="flex items-center gap-2 self-start rounded-2xl rounded-bl-[4px] border border-[#DDE3DF] bg-[#EEF2EF] px-4 py-3 text-[0.8125rem] text-[#4A5952]"
      role="status"
      aria-live="polite"
    >
      <span className="flex items-center gap-1" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-[#2F7D5B] animate-bounce [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#2F7D5B] animate-bounce [animation-delay:120ms]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#2F7D5B] animate-bounce [animation-delay:240ms]" />
      </span>
      <span>{t.chat.typingLabel}</span>
    </div>
  );
}
