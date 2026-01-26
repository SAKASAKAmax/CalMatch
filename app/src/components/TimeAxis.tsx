'use client';

import { formatTime, getHours } from '@/utils/dateUtils';

interface TimeAxisProps {
  hourHeight: number;
}

export default function TimeAxis({ hourHeight }: TimeAxisProps) {
  const hours = getHours();

  return (
    <div className="flex flex-col">
      {hours.map((hour) => (
        <div
          key={hour}
          className="relative border-b border-gray-100 text-right pr-2"
          style={{ height: `${hourHeight}px` }}
        >
          <span className="text-xs text-gray-500 absolute -top-2 right-2">
            {formatTime(hour)}
          </span>
        </div>
      ))}
    </div>
  );
}
