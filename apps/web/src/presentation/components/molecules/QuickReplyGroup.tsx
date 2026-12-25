import type { QuickReplyOption } from '../../../domain/entities/chat';
import { useI18n } from '../../../i18n/useI18n';
import { Chip } from '../atoms/Chip';

export interface QuickReplyGroupProps {
  prompt: string;
  options: QuickReplyOption[];
  disabled?: boolean;
  onSelect: (option: QuickReplyOption) => void;
}

export function QuickReplyGroup({
  prompt,
  options,
  disabled = false,
  onSelect,
}: QuickReplyGroupProps) {
  const { t } = useI18n();

  return (
    <div className="flex flex-col gap-2.5">
      {prompt ? (
        <p className="text-[0.875rem] font-medium text-[#1A2420] leading-snug">{prompt}</p>
      ) : null}
      <div
        role="group"
        aria-label={t.chat.quickRepliesAriaLabel}
        className="flex flex-col items-start gap-1.5"
      >
        {options.map((option) => (
          <Chip
            key={option.id}
            disabled={disabled}
            onClick={() => onSelect(option)}
          >
            {option.label}
          </Chip>
        ))}
      </div>
    </div>
  );
}
