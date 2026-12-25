import { Globe, HeartHandshake, PlaySquare } from 'lucide-react';
import type { ChurchSocialLinks } from '../../../domain/entities/church';
import { useI18n } from '../../../i18n/useI18n';

export interface MinistriesSectionProps {
  socialLinks?: ChurchSocialLinks;
}

export function MinistriesSection({ socialLinks }: MinistriesSectionProps) {
  const { locale } = useI18n();

  const ministriesTitle =
    locale === 'en-US'
      ? 'Ministries and community media'
      : locale === 'es-ES'
        ? 'Ministerios y medios de la comunidad'
        : 'Ministérios e mídias da comunidade';

  const youtubeHref = socialLinks?.youtubeUrl || socialLinks?.instagramUrl || '#';
  const instagramHref = socialLinks?.instagramUrl || '#';

  const ministries = [
    {
      title: 'Conselho Missionário',
      description:
        locale === 'en-US'
          ? 'Support and prayer for local and global mission projects.'
          : locale === 'es-ES'
            ? 'Apoyo y oración por proyectos misioneros locales y globales.'
            : 'Apoio e oração por projetos missionários locais e globais.',
      icon: Globe,
      iconBg: 'bg-[#E6F1F5] text-[#0E5D72] border-[#C9E0E8]',
    },
    {
      title: 'S.A.F. Alvorada',
      description:
        locale === 'en-US'
          ? "Women's auxiliary society dedicated to service and fellowship."
          : locale === 'es-ES'
            ? 'Sociedad auxiliar femenina dedicada al servicio y la comunión.'
            : 'Sociedade Auxiliadora Feminina dedicada ao serviço e comunhão.',
      icon: HeartHandshake,
      iconBg: 'bg-[#E6F2EC] text-[#1F6B4A] border-[#C6DFD2]',
    },
    {
      title: 'IPB Digital',
      description:
        locale === 'en-US'
          ? 'Watch live services and messages on our official channels.'
          : locale === 'es-ES'
            ? 'Sigue cultos en vivo y mensajes en nuestros canales oficiales.'
            : 'Acompanhe cultos ao vivo e mensagens em nossos canais oficiais.',
      icon: PlaySquare,
      iconBg: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
      href: youtubeHref,
    },
  ];

  return (
    <section id="ministerios" className="scroll-mt-16 bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-[1.625rem] font-extrabold tracking-[-0.02em] text-[#1C1917] sm:text-[1.875rem]">
            {ministriesTitle}
          </h2>
          {instagramHref !== '#' ? (
            <a
              href={instagramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[0.8125rem] font-semibold text-[#B45309] hover:underline underline-offset-4"
            >
              @ipbalvorada.mga
            </a>
          ) : null}
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {ministries.map((item) => {
            const Icon = item.icon;
            const content = (
              <>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-full border ${item.iconBg}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-[1rem] font-bold text-[#1C1917]">{item.title}</h3>
                <p className="mt-1.5 text-[0.875rem] leading-relaxed text-[#57534E]">
                  {item.description}
                </p>
              </>
            );

            if (item.href && item.href !== '#') {
              return (
                <a
                  key={item.title}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-2xl p-1 transition-colors hover:bg-[#FAF8F4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#006B61]"
                >
                  {content}
                </a>
              );
            }

            return (
              <div key={item.title} className="p-1">
                {content}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
