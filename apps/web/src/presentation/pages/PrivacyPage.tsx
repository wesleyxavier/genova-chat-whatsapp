import { ArrowLeft, MessageCircle, ShieldCheck } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { Badge } from '../components/atoms/Badge';
import { PublicFooter } from '../components/organisms/PublicFooter';
import { PublicHeader } from '../components/organisms/PublicHeader';
import { useChurchInfo } from '../hooks/useChurchInfo';

export interface PrivacyPageProps {
  onGoHome: () => void;
  onNavigatePrivacy: () => void;
}

export function PrivacyPage({ onGoHome, onNavigatePrivacy }: PrivacyPageProps) {
  const { t } = useI18n();
  const { church } = useChurchInfo();

  const sections = [
    {
      title: t.privacy.sections.dataCollectedTitle,
      body: t.privacy.sections.dataCollectedBody,
    },
    {
      title: t.privacy.sections.usageTitle,
      body: t.privacy.sections.usageBody,
    },
    {
      title: t.privacy.sections.storageTitle,
      body: t.privacy.sections.storageBody,
    },
    {
      title: t.privacy.sections.whatsappTitle,
      body: t.privacy.sections.whatsappBody,
    },
    {
      title: t.privacy.sections.rightsTitle,
      body: t.privacy.sections.rightsBody,
    },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7F6] text-[#1A2420]">
      <PublicHeader
        churchName={church?.name}
        onGoHome={onGoHome}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 sm:py-10">
        <a
          href="/"
          onClick={(event) => {
            event.preventDefault();
            onGoHome();
          }}
          className="mb-6 inline-flex min-h-[44px] items-center gap-2 rounded-xl text-[0.875rem] font-medium text-[#2F7D5B] hover:text-[#1F6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D5B] focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{t.privacy.backHome}</span>
        </a>

        <article className="rounded-2xl border border-[#DDE3DF] bg-white p-6 shadow-card sm:p-8">
          <Badge tone="primary">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.privacy.badge}</span>
          </Badge>

          <h1 className="mt-4 text-[1.75rem] font-bold leading-[1.2] text-[#1A2420] sm:text-[2.25rem]">
            {t.privacy.title}
          </h1>
          <p className="mt-2 text-[0.8125rem] font-medium text-[#4A5952]">{t.privacy.updatedAt}</p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-[#4A5952]">
            {t.privacy.intro}
          </p>

          <div className="mt-8 space-y-6">
            {sections.map((section) => (
              <section key={section.title} className="border-t border-[#DDE3DF] pt-5">
                <h2 className="text-[1.125rem] font-semibold text-[#1A2420]">{section.title}</h2>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-[#4A5952]">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          {church?.secretary ? (
            <section className="mt-8 rounded-xl border border-[#CBE0D5] bg-[#E6F2EC] p-5">
              <h2 className="text-[1rem] font-semibold text-[#1A2420]">
                {t.privacy.contactTitle}
              </h2>
              <p className="mt-1 text-[0.875rem] text-[#4A5952]">{t.privacy.contactBody}</p>
              <a
                href={church.secretary.waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2F7D5B] px-4 py-2.5 text-[0.875rem] font-medium text-white transition-colors hover:bg-[#1F6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D5B] focus-visible:ring-offset-2"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t.privacy.contactCta}</span>
              </a>
            </section>
          ) : null}
        </article>
      </main>

      <PublicFooter
        churchName={church?.name}
        socialLinks={church?.socialLinks}
        whatsappUrl={church?.secretary.waUrl || church?.whatsappBotUrl}
        onNavigatePrivacy={onNavigatePrivacy}
      />
    </div>
  );
}
