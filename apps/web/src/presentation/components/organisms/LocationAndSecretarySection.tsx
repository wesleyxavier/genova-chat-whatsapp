import { ExternalLink, MessageCircle } from 'lucide-react';
import type { ChurchAddress, SecretaryContact } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';
import { ChurchMap } from '../molecules/ChurchMap';

export interface LocationAndSecretarySectionProps {
  churchName: string;
  address: ChurchAddress;
  secretary: SecretaryContact;
}

export function LocationAndSecretarySection({
  churchName,
  address,
  secretary,
}: LocationAndSecretarySectionProps) {
  const { locale, t } = useI18n();

  const secretaryDescription =
    locale === 'en-US'
      ? 'Need to speak with our pastoral team, update your registration, or send a prayer request? Our office is ready to help.'
      : locale === 'es-ES'
        ? '¿Necesitas hablar con el equipo pastoral, actualizar tus datos o enviar una petición de oración? Nuestra secretaría está disponible.'
        : 'Precisa falar com a equipe pastoral, atualizar cadastro ou enviar um pedido de oração? Nossa secretaria está à disposição.';

  const secretaryHoursLabel =
    locale === 'en-US'
      ? 'In-person and WhatsApp'
      : locale === 'es-ES'
        ? 'Atención presencial y WhatsApp'
        : 'Atendimento presencial e WhatsApp';

  return (
    <section id="localizacao" className="scroll-mt-16 bg-[#F5EFE4] py-14 sm:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.9fr)] lg:gap-14">
        <div>
          <h2 className="text-[1.625rem] font-extrabold tracking-[-0.02em] text-[#1C1917] sm:text-[1.875rem]">
            {t.church.addressTitle}
          </h2>
          <p className="mt-3 text-[0.9375rem] font-semibold text-[#1C1917]">{address.street}</p>
          <p className="mt-0.5 text-[0.875rem] text-[#57534E]">{address.city}</p>

          <ChurchMap
            churchName={churchName}
            street={address.street}
            city={address.city}
            mapsUrl={address.mapsUrl}
            latitude={address.latitude}
            longitude={address.longitude}
            openMapsLabel={t.church.openMaps}
          />

          <a
            href={address.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#1C1917] px-5 py-2 text-[0.8125rem] font-semibold text-white transition-colors hover:bg-[#332E2A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C1917] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE4]"
          >
            <span>{t.church.openMaps}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>

        <div className="flex flex-col justify-center">
          <h2 className="text-[1.625rem] font-extrabold tracking-[-0.02em] text-[#1C1917] sm:text-[1.875rem]">
            {t.church.secretaryTitle}
          </h2>
          <p className="mt-3 text-[0.9375rem] leading-relaxed text-[#44403C]">
            {secretaryDescription}
          </p>

          <div className="mt-6">
            <p className="text-[0.8125rem] font-medium text-[#57534E]">{secretaryHoursLabel}</p>
            <p className="mt-1 text-[1.25rem] font-extrabold tracking-[-0.02em] text-[#1C1917]">
              {secretary.phone || secretary.name}
            </p>
            <p className="mt-1 text-[0.8125rem] text-[#57534E]">
              Segunda a sexta, das 9h às 17h
            </p>
          </div>

          {secretary.waUrl ? (
            <a
              href={secretary.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#B45309] px-6 py-2.5 text-[0.875rem] font-semibold text-white transition-colors hover:bg-[#92400E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B45309] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5EFE4] sm:w-auto sm:self-start"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{t.church.secretaryCta}</span>
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
