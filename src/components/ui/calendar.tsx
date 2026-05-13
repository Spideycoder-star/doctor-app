'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface CalendarProps {
  value?: Date;
  onChange?: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  highlightDates?: Date[];
  disabled?: boolean;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export function Calendar({ value, onChange, minDate, maxDate, highlightDates = [], disabled }: CalendarProps) {
  const [currentDate, setCurrentDate] = React.useState(value || new Date());
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const getHighlights = (day: number) => {
    const d = new Date(year, month, day);
    d.setHours(0, 0, 0, 0);
    if (highlightDates.some(hd => hd.toDateString() === d.toDateString())) return true;
    return false;
  };

  const isDisabled = (day: number) => {
    if (disabled) return true;
    const d = new Date(year, month, day);
    d.setHours(0, 0, 0, 0);
    if (minDate && d < minDate) return true;
    if (maxDate && d > maxDate) return true;
    return false;
  };

  const isSelected = (day: number) => {
    if (!value) return false;
    const d = new Date(year, month, day);
    return d.toDateString() === value.toDateString();
  };

  const isToday = (day: number) => {
    const d = new Date(year, month, day);
    d.setHours(0, 0, 0, 0);
    return d.toDateString() === today.toDateString();
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
          disabled={disabled}
          className="p-2 hover:bg-slate-100 rounded-lg disabled:opacity-30"
        >
          ◀
        </button>
        <span className="font-semibold text-slate-800">{MONTHS[month]} {year}</span>
        <button
          onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
          disabled={disabled}
          className="p-2 hover:bg-slate-100 rounded-lg disabled:opacity-30"
        >
          ▶
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map(day => (
          <div key={day} className="text-center text-xs font-medium text-slate-400 py-1">{day}</div>
        ))}
        {Array.from({ length: firstDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const day = i + 1;
          const _isSelected = isSelected(day);
          const _isToday = isToday(day);
          const _isDisabled = isDisabled(day);
          const _hasHighlight = getHighlights(day);

          return (
            <button
              key={day}
              onClick={() => !_isDisabled && onChange?.(new Date(year, month, day))}
              disabled={_isDisabled}
              className={cn(
                'h-10 w-10 rounded-full text-sm flex items-center justify-center transition-all',
                _isSelected
                  ? 'bg-brand-600 text-white shadow-md scale-105'
                  : _isToday
                    ? 'bg-brand-100 text-brand-700 font-semibold'
                    : _hasHighlight
                      ? 'bg-health-100 text-health-700'
                      : 'text-slate-700 hover:bg-slate-100',
                _isDisabled && 'opacity-30 cursor-not-allowed',
                _hasHighlight && !_isSelected && 'ring-2 ring-health-300'
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}