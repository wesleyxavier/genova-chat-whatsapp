import { Megaphone } from 'lucide-react';
import type { ChurchAnnouncement } from '../../../domain/entities/church';

export interface NoticeCardProps {
  announcement: ChurchAnnouncement;
}

export function NoticeCard({ announcement }: NoticeCardProps) {
  return (
    <article className="rounded-xl border border-[#DDE3DF] bg-[#F6F7F6] p-4">
      <div className="flex items-center justify-between gap-3 mb-1.5">
        <h3 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-[#1A2420]">
          <Megaphone className="h-4 w-4 shrink-0 text-[#2F7D5B]" aria-hidden="true" />
          <span>{announcement.title}</span>
        </h3>
        <time className="shrink-0 text-[0.75rem] font-medium text-[#4A5952]">
          {announcement.date}
        </time>
      </div>
      <p className="text-[0.875rem] leading-relaxed text-[#4A5952]">{announcement.body}</p>
    </article>
  );
}
