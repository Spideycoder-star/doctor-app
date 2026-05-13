'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface TimeSlotPickerProps {
  slots: { time: string; is_available: boolean; is_held: boolean }[];
  selectedTime: string;
  onSelect: (time: string) => void;
  slotDuration: number;
}

export function TimeSlotPicker({ slots, selectedTime, onSelect, slotDuration }: TimeSlotPickerProps) {
  const [hoveredSlot, setHoveredSlot] = React.useState<string | null>(null);
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  const parseTime = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  const formatTime12 = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const ampm = h >= 12 ? 'PM' : 'AM';
    const hh = h % 12 || 12;
    return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
  };

  const getMinutesLeft = (t: string) => {
    const slotMin = parseTime(t);
    const remaining = slotMin - currentMinutes;
    if (remaining <= 0) return '0:00';
    return `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
        {slots.map((slot) => {
          const isPast = parseTime(slot.time) < currentMinutes;

          if (slot.is_held) {
            return (
              <div
                key={slot.time}
                onMouseEnter={() => setHoveredSlot(slot.time)}
                onMouseLeave={() => setHoveredSlot(null)}
                className={cn(
                  'relative rounded-xl p-3 text-center cursor-wait transition-all',
                  'bg-amber-50 border-2 border-amber-300 animate-pulse'
                )}
              >
                <span className="text-xs font-bold text-amber-700">⏳ HOLDING</span>
                <p className="text-lg font-mono font-bold text-amber-800 mt-1">{formatTime12(slot.time)}</p>
                <p className="text-xs text-amber-600 mt-1">
                  {hoveredSlot === slot.time ? `${getMinutesLeft(slot.time)} left` : 'Someone is booking...'}
                </p>
                <div className="absolute -top-2 -right-2 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                  5min
                </div>
              </div>
            );
          }

          if (!slot.is_available) {
            return (
              <div
                key={slot.time}
                className={cn(
                  'relative rounded-xl p-3 text-center transition-all',
                  'bg-slate-50 border-2 border-slate-200 opacity-60',
                  isPast && 'opacity-40'
                )}
              >
                <span className="text-xs font-medium text-slate-500">✗ TAKEN</span>
                <p className="text-lg font-mono font-medium text-slate-400 mt-1 line-through">{formatTime12(slot.time)}</p>
              </div>
            );
          }

          return (
            <button
              key={slot.time}
              onClick={() => onSelect(slot.time)}
              disabled={isPast}
              className={cn(
                'relative rounded-xl p-3 text-center transition-all duration-200',
                'border-2 border-brand-300 bg-white hover:bg-brand-50 hover:border-brand-500 hover:shadow-md hover:scale-[1.02]',
                selectedTime === slot.time && 'bg-brand-600 border-brand-600 text-white shadow-md scale-[1.03]',
                isPast && 'opacity-40 cursor-not-allowed bg-slate-50 border-slate-200'
              )}
            >
              {selectedTime === slot.time ? (
                <span className="text-xs font-bold opacity-80">✓ Selected</span>
              ) : (
                <span className="text-xs font-semibold text-brand-600">Available</span>
              )}
              <p className={cn(
                'text-lg font-mono font-bold mt-1',
                selectedTime === slot.time ? 'text-white' : isPast ? 'text-slate-400' : 'text-slate-800'
              )}>
                {formatTime12(slot.time)}
              </p>
              <p className={cn(
                'text-[10px] mt-0.5',
                selectedTime === slot.time ? 'text-brand-100' : isPast ? 'text-slate-400' : 'text-slate-500'
              )}>
                {slotDuration} min
              </p>
              {isPast && (
                <span className="absolute top-1 right-1 text-[10px] text-slate-400">Past</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}