import type { Locale } from '../../../domain/entities/chat';
import { useI18n } from '../../../i18n/useI18n';

export function LocaleToggle() {
  const { locale, setLocale, t } = useI18n();

  const options: { value: Locale; label: string }[] = [
    { value: 'pt-BR', label: t.locale.ptLabel },
    { value: 'en-US', label: t.locale.enLabel },
    { value: 'es-ES', label: t.locale.esLabel },
  ];

  return (
    <div
      role="group"
      aria-label={t.locale.switcherLabel}
      className="inline-flex items-center gap-1"
    >
      {options.map((option) => {
        const isActive = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLocale(option.value)}
            aria-pressed={isActive}
            className={`relative min-h-[36px] px-2 text-[0.75rem] font-semibold tracking-wide transition-colors cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B61] ${
              isActive
                ? 'text-[#B45309] underline decoration-2 underline-offset-[6px]'
                : 'text-[#57534E] hover:text-[#1C1917]'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
