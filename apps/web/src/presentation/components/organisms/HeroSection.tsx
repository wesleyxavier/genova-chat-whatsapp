import type { ChurchInfo } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';

export interface HeroSectionProps {
  church: ChurchInfo | null;
}

export function HeroSection({ church }: HeroSectionProps) {
  const { locale, t } = useI18n();
  const nextSchedule = church?.schedules[0];

  const heroTitle =
    locale === 'en-US'
      ? 'Faith, welcome, and connection in one place.'
      : locale === 'es-ES'
        ? 'Fe, acogida y conexión en un solo lugar.'
        : 'Fé, acolhimento e conexão em um só lugar.';

  const heroSubtitle =
    locale === 'en-US'
      ? 'Check service times, address, digital channels, and chat with our automated assistant right now with no login required.'
      : locale === 'es-ES'
        ? 'Consulta horarios de culto, dirección, canales digitales y conversa con nuestro asistente automático ahora mismo, sin iniciar sesión.'
        : 'Consulte horários de culto, endereço, canais digitais e converse com nosso atendimento automático agora mesmo, sem precisar de login.';

  const heroLocationCta =
    locale === 'en-US'
      ? 'See address and map'
      : locale === 'es-ES'
        ? 'Ver dirección y mapa'
        : 'Ver endereço e mapa';

  const nextMeetingLabel =
    locale === 'en-US'
      ? 'Next gathering'
      : locale === 'es-ES'
        ? 'Próximo encuentro'
        : 'Próximo encontro';

  const directionsLabel =
    locale === 'en-US'
      ? 'Get directions'
      : locale === 'es-ES'
        ? 'Cómo llegar'
        : 'Como chegar';

  return (
    <section className="relative overflow-hidden bg-[#006B61] text-white">
      <div className="relative h-8 w-full bg-white sm:h-11" aria-hidden="true">
        <svg
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <polygon points="0,72 420,8 1440,72" fill="#006B61" />
          <polyline
            points="0,70 420,6 1440,70"
            fill="none"
            stroke="#F5A600"
            strokeWidth="7"
          />
        </svg>
      </div>

      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-8 sm:px-6 sm:pb-20 sm:pt-12 lg:grid-cols-[minmax(0,1.2fr)_340px] lg:gap-12">
        <div className="max-w-xl">
          <h1 className="text-[2.25rem] font-extrabold leading-[1.06] tracking-[-0.03em] text-white sm:text-[3.25rem]">
            {church?.name ?? t.brand.fallbackName}
          </h1>
          <p className="mt-2 text-[1.125rem] font-bold text-[#FDE68A] sm:text-[1.25rem]">
            {heroTitle}
          </p>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-white/85 sm:text-[1rem]">
            {heroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href="#localizacao"
              className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-white/55 px-5 py-2 text-[0.875rem] font-semibold text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {heroLocationCta}
            </a>
          </div>
        </div>

        {nextSchedule ? (
          <div className="w-full rounded-[20px] bg-[#FFA900] p-7 text-[#1C1917] shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
            <p className="text-[0.8125rem] font-semibold text-[#1C1917]/80">
              {nextMeetingLabel}
            </p>
            <p className="mt-2 text-[3.5rem] font-black leading-none tracking-[-0.04em] text-[#1C1917] sm:text-[4rem]">
              {nextSchedule.time}
            </p>
            <p className="mt-3 text-[1.0625rem] font-bold leading-snug text-[#1C1917]">
              {nextSchedule.title}
            </p>
            <p className="mt-0.5 text-[0.8125rem] font-medium text-[#1C1917]/75">
              {nextSchedule.day}
            </p>

            <div className="my-5 border-t border-[#1C1917]/20" />

            <p className="text-[0.8125rem] font-medium text-[#1C1917]/85">
              {church?.address.street}
            </p>
            {church?.address.mapsUrl ? (
              <a
                href={church.address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-[0.8125rem] font-bold text-[#1C1917] underline decoration-2 underline-offset-4 hover:text-[#44403C]"
              >
                {directionsLabel}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
