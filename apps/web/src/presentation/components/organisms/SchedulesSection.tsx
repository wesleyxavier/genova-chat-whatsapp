import type { ChurchSchedule } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';

export interface SchedulesSectionProps {
  schedules: ChurchSchedule[];
}

export function SchedulesSection({ schedules }: SchedulesSectionProps) {
  const { locale, t } = useI18n();

  const openEntryLabel =
    locale === 'en-US'
      ? 'Open to visitors and families'
      : locale === 'es-ES'
        ? 'Entrada abierta para visitantes y familias'
        : 'Entrada aberta para visitantes e famílias';

  return (
    <section id="horarios" className="scroll-mt-16 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-[1.625rem] font-extrabold tracking-[-0.02em] text-[#1C1917] sm:text-[1.875rem]">
            {t.church.schedulesTitle}
          </h2>
          <p className="text-[0.8125rem] font-medium text-[#57534E]">{openEntryLabel}</p>
        </div>

        {schedules.length === 0 ? (
          <p className="mt-6 text-[0.9375rem] text-[#57534E]">{t.church.schedulesEmpty}</p>
        ) : (
          <div className="mt-6 border-t-2 border-[#1C1917]">
            {schedules.map((schedule) => (
              <div
                key={schedule.id}
                className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-x-4 gap-y-1 border-b border-[#DFD8CA] py-5 sm:grid-cols-[110px_minmax(0,1fr)_auto] sm:gap-x-6"
              >
                <span className="text-[1.375rem] font-extrabold tracking-[-0.02em] text-[#006B61] sm:text-[1.625rem]">
                  {schedule.time}
                </span>
                <span className="text-[0.9375rem] font-semibold text-[#1C1917] sm:text-[1rem]">
                  {schedule.title}
                </span>
                <span className="col-start-2 text-[0.8125rem] font-medium text-[#57534E] sm:col-start-3 sm:text-right">
                  {schedule.day}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
