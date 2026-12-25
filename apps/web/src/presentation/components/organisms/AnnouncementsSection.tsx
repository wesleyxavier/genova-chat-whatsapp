import type { ChurchAnnouncement } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';

export interface AnnouncementsSectionProps {
  announcements: ChurchAnnouncement[];
}

function formatShortDate(raw: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) {
    return raw;
  }
  const months = [
    'jan.',
    'fev.',
    'mar.',
    'abr.',
    'mai.',
    'jun.',
    'jul.',
    'ago.',
    'set.',
    'out.',
    'nov.',
    'dez.',
  ];
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const month = months[monthIdx];
  if (!month || !Number.isFinite(day)) {
    return raw;
  }
  return `${day} de ${month}`;
}

export function AnnouncementsSection({ announcements }: AnnouncementsSectionProps) {
  const { t } = useI18n();

  return (
    <section id="avisos" className="scroll-mt-16 bg-[#F5EFE4] py-14 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:grid-cols-[240px_1fr] md:gap-12">
        <div>
          <h2 className="text-[1.625rem] font-extrabold leading-[1.15] tracking-[-0.02em] text-[#1C1917] sm:text-[1.875rem]">
            {t.church.announcementsTitle}
          </h2>
        </div>

        {announcements.length === 0 ? (
          <p className="text-[0.9375rem] text-[#57534E]">{t.church.announcementsEmpty}</p>
        ) : (
          <div className="flex flex-col divide-y divide-[#E2DACB]">
            {announcements.map((announcement) => (
              <article
                key={announcement.id}
                className="grid gap-1.5 py-5 first:pt-0 last:pb-0 sm:grid-cols-[110px_1fr] sm:gap-6"
              >
                <time
                  dateTime={announcement.date}
                  className="text-[0.8125rem] font-bold text-[#B45309]"
                >
                  {formatShortDate(announcement.date)}
                </time>
                <div>
                  <h3 className="text-[1rem] font-bold text-[#1C1917]">{announcement.title}</h3>
                  <p className="mt-1 text-[0.875rem] leading-relaxed text-[#44403C]">
                    {announcement.body}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
