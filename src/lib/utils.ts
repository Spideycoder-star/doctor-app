import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function formatTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
}

export function formatDateTime(date: string, time: string): string {
  return `${formatDate(date)} at ${formatTime(time)}`;
}

export function getInitials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export function getStatusColor(status: string) {
  const map: Record<string, { bg: string; text: string; border: string }> = {
    pending: { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
    confirmed: { bg: '#d1fae5', text: '#065f46', border: '#6ee7b7' },
    in_progress: { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd' },
    completed: { bg: '#f0fdf4', text: '#166534', border: '#86efac' },
    cancelled: { bg: '#fef2f2', text: '#991b1b', border: '#fca5a5' },
    no_show: { bg: '#f5f3ff', text: '#5b21b6', border: '#ddd6fe' },
  };
  return map[status] || map.pending;
}

export function getDayName(d: number): string {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d];
}

export function getDayAbbr(d: number): string {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d];
}

export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(m: number): string {
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

export function generateTimeSlots(start: string, end: string, dur: number): string[] {
  const slots: string[] = [];
  let cur = timeToMinutes(start);
  const e = timeToMinutes(end);
  while (cur + dur <= e) {
    slots.push(minutesToTime(cur));
    cur += dur;
  }
  return slots;
}

export function isPastDateTime(date: string, time: string): boolean {
  return new Date(`${date}T${time}`) < new Date();
}

export function debounce<T extends (...a: any[]) => any>(fn: T, ms: number) {
  let t: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (t) clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}