import { CalendarClock } from 'lucide-react';
import type { ChurchSchedule } from '../../../domain/entities/church';

export interface ScheduleRowProps {
  schedule: ChurchSchedule;
}

export function ScheduleRow({ schedule }: ScheduleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-[#DDE3DF] bg-[#F6F7F6] px-4 py-3">
      <div className="flex items-start gap-3 min-w-0">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E6F2EC] text-[#2F7D5B]">
          <CalendarClock className="h-4 w-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-[0.9375rem] font-semibold text-[#1A2420]">{schedule.title}</p>
          <p className="text-[0.8125rem] text-[#4A5952]">{schedule.day}</p>
        </div>
      </div>
      <span className="shrink-0 rounded-full bg-white border border-[#DDE3DF] px-3 py-1 text-[0.8125rem] font-semibold text-[#1F6B4A]">
        {schedule.time}
      </span>
    </div>
  );
}
