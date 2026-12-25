import type { ChurchSocialLinks } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';

export interface PublicFooterProps {
  churchName?: string;
  socialLinks?: ChurchSocialLinks;
  whatsappUrl?: string;
  onNavigatePrivacy: () => void;
}

export function PublicFooter({
  churchName,
  socialLinks,
  whatsappUrl,
  onNavigatePrivacy,
}: PublicFooterProps) {
  const { t } = useI18n();

  const linkClass =
    'text-[0.8125rem] font-semibold text-white/90 transition-colors hover:text-white hover:underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 rounded';

  return (
    <footer className="bg-[#006B61] text-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 py-10 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div className="max-w-md">
          <p className="text-[0.9375rem] font-bold text-white">
            {churchName ?? t.brand.fallbackName}
          </p>
          <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-white/80">
            {t.footer.rights} {t.footer.publicInfoNote}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5" aria-label="Redes sociais">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              WhatsApp
            </a>
          ) : null}

          {socialLinks?.instagramUrl ? (
            <a
              href={socialLinks.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Instagram
            </a>
          ) : null}

          {socialLinks?.facebookUrl ? (
            <a
              href={socialLinks.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              Facebook
            </a>
          ) : null}

          {socialLinks?.youtubeUrl ? (
            <a
              href={socialLinks.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              YouTube
            </a>
          ) : null}

          <a
            href="/privacidade"
            onClick={(event) => {
              event.preventDefault();
              onNavigatePrivacy();
            }}
            className={linkClass}
          >
            {t.footer.privacyLink}
          </a>
        </div>
      </div>
    </footer>
  );
}
