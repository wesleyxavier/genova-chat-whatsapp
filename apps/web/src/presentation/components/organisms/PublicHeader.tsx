import { useI18n } from '../../../i18n/useI18n';
import { ChurchFamilyLogo } from '../atoms/ChurchFamilyLogo';
import { LocaleToggle } from '../atoms/LocaleToggle';

export interface PublicHeaderProps {
  churchName?: string;
  onGoHome: () => void;
}

const NAV_LINKS = [
  { href: '#horarios', label: { 'pt-BR': 'Horários', 'en-US': 'Schedules', 'es-ES': 'Horarios' } },
  { href: '#localizacao', label: { 'pt-BR': 'Localização', 'en-US': 'Location', 'es-ES': 'Ubicación' } },
  { href: '#ministerios', label: { 'pt-BR': 'Ministérios', 'en-US': 'Ministries', 'es-ES': 'Ministerios' } },
  { href: '#avisos', label: { 'pt-BR': 'Avisos', 'en-US': 'Announcements', 'es-ES': 'Avisos' } },
] as const;

export function PublicHeader({ churchName, onGoHome }: PublicHeaderProps) {
  const { locale, t } = useI18n();
  const displayName = churchName ?? t.brand.fallbackName;

  return (
    <header className="sticky top-0 z-30 border-b border-[#EAE5DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onGoHome}
          className="flex min-h-[40px] items-center gap-2.5 text-left cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B61] focus-visible:ring-offset-2"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FDF6E7] border border-[#F3DFB4]">
            <ChurchFamilyLogo variant="badge" />
          </span>
          <span className="truncate text-[0.9375rem] font-bold tracking-[-0.01em] text-[#1C1917] sm:text-[1rem]">
            {displayName}
          </span>
        </button>

        <nav aria-label="Navegação principal" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[0.8125rem] font-semibold text-[#1C1917] transition-colors hover:text-[#006B61] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B61] rounded"
            >
              {item.label[locale]}
            </a>
          ))}
        </nav>

        <div className="flex items-center">
          <LocaleToggle />
        </div>
      </div>
    </header>
  );
}
