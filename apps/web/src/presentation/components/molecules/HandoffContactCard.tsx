import { ExternalLink, MessageCircle, Phone } from 'lucide-react';
import { useI18n } from '../../../i18n/useI18n';
import { Badge } from '../atoms/Badge';

export interface HandoffContactCardProps {
  name: string;
  phone: string;
  waUrl: string;
  description: string;
}

export function HandoffContactCard({
  name,
  phone,
  waUrl,
  description,
}: HandoffContactCardProps) {
  const { t } = useI18n();

  return (
    <div className="rounded-xl border border-[#CBE0D5] bg-[#E6F2EC] p-3.5 text-[#1A2420]">
      <div className="mb-2 flex items-center justify-between gap-2">
        <Badge tone="primary">{t.chat.handoffBadge}</Badge>
      </div>
      <h4 className="text-[0.9375rem] font-semibold text-[#1A2420]">{name}</h4>
      <p className="mt-1 text-[0.8125rem] leading-relaxed text-[#4A5952]">{description}</p>
      <p className="mt-2 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-[#1F6B4A]">
        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{phone}</span>
      </p>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex w-full min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#2F7D5B] px-4 py-2.5 text-[0.875rem] font-medium text-white transition-colors hover:bg-[#1F6B4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F7D5B] focus-visible:ring-offset-2"
      >
        <MessageCircle className="h-4 w-4" aria-hidden="true" />
        <span>{t.chat.handoffCta}</span>
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
}
