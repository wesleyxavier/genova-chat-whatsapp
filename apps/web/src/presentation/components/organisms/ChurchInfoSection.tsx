import type { ChurchInfo } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';
import { InlineErrorBanner } from '../molecules/InlineErrorBanner';
import { AnnouncementsSection } from './AnnouncementsSection';
import { LocationAndSecretarySection } from './LocationAndSecretarySection';
import { MinistriesSection } from './MinistriesSection';
import { SchedulesSection } from './SchedulesSection';

export interface ChurchInfoSectionProps {
  church: ChurchInfo | null;
  isLoading: boolean;
  hasError: boolean;
  onRetry: () => void;
}

export function ChurchInfoSection({
  church,
  isLoading,
  hasError,
  onRetry,
}: ChurchInfoSectionProps) {
  const { t } = useI18n();

  if (isLoading) {
    return (
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-[1.5rem] font-bold text-[#1C1917]">{t.church.loadingTitle}</h2>
          <p className="mt-1.5 text-[0.9375rem] text-[#57534E]">{t.church.loadingMessage}</p>
          <div className="mt-6 grid gap-3">
            <div className="h-14 animate-pulse rounded-xl bg-[#F5EFE4]" />
            <div className="h-14 animate-pulse rounded-xl bg-[#F5EFE4]" />
            <div className="h-14 animate-pulse rounded-xl bg-[#F5EFE4]" />
          </div>
        </div>
      </section>
    );
  }

  if (hasError || !church) {
    return (
      <section className="bg-white py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="mb-3 text-[1.25rem] font-bold text-[#1C1917]">{t.church.errorTitle}</h2>
          <InlineErrorBanner
            message={t.church.errorMessage}
            retryLabel={t.church.retryButton}
            onRetry={onRetry}
          />
        </div>
      </section>
    );
  }

  return (
    <div className="flex flex-col">
      <SchedulesSection schedules={church.schedules} />
      <LocationAndSecretarySection
        churchName={church.name}
        address={church.address}
        secretary={church.secretary}
      />
      <MinistriesSection socialLinks={church.socialLinks} />
      <AnnouncementsSection announcements={church.announcements} />
    </div>
  );
}
