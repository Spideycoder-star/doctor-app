'use client';

import * as React from 'react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatDate, formatTime, formatCurrency } from '@/lib/utils';
import { Calendar, Clock, MapPin, Stethoscope, Heart, Shield, Star, CheckCircle, User, Users, Phone, AlertCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface DoctorDetailProps {
  doctor: any;
  onBook: (id: string) => void;
  availabilities: any[];
}

export function DoctorDetail({ doctor, onBook, availabilities }: DoctorDetailProps) {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [bookingMode, setBookingMode] = useState<'clinic' | 'video'>('clinic');
  const [bookingNote, setBookingNote] = useState('');
  const [loading, setLoading] = useState(false);

  const today = new Date();
  const next7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(d.getDate() + i);
    return d;
  });

  const dayAvail = availabilities.find(a => a.day_of_week === selectedDate?.getDay());

  const handleBook = async () => {
    if (!doctor?.id || !selectedDate || !selectedTime) return;
    setLoading(true);
    await onBook(doctor.id);
    setLoading(false);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
      {/* Top Section */}
      <div className="p-6">
        <div className="flex flex-col sm:flex-row gap-6">
          <div className="w-24 h-24 rounded-full bg-brand-100 flex items-center justify-center text-3xl font-bold text-brand-700 flex-shrink-0">
            {(doctor?.profile?.full_name || 'D')[0]}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-heading font-bold text-slate-900">{doctor?.profile?.full_name}</h2>
              <Badge variant={doctor?.is_available ? 'success' : 'secondary'}>
                {doctor?.is_available ? 'Available' : 'Offline'}
              </Badge>
            </div>
            <p className="text-brand-600 font-medium mt-1">{doctor?.specialty?.name || 'General Physician'}</p>
            <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-slate-500">
              <span className="flex items-center gap-1">
                <Star className="h-4 w-4 text-amber-400 fill-current" />
                {doctor?.avg_rating || 'N/A'} ({doctor?.total_reviews || 0} reviews)
              </span>
              <span className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                {doctor?.total_patients_seen || 0} patients
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {doctor?.experience_years || 0} years exp
              </span>
            </div>
            <p className="mt-2 text-sm text-slate-600">{doctor?.qualification}</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-brand-600">{formatCurrency(doctor?.consultation_fee || 0)}</p>
            <p className="text-xs text-slate-500">Consultation Fee</p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200" />

      {doctor?.bio && (
        <div className="px-6 py-4">
          <h3 className="font-semibold text-slate-800 mb-2">About</h3>
          <p className="text-sm text-slate-600">{doctor.bio}</p>
        </div>
      )}

      {doctor?.clinic_name && (
        <div className="px-6 py-4 bg-slate-50">
          <div className="flex items-center gap-2 text-sm text-slate-600">
            <MapPin className="h-4 w-4 text-brand-500" />
            <span className="font-medium">{doctor.clinic_name}</span>
            {doctor.clinic_address && <span>— {doctor.clinic_address}</span>}
          </div>
        </div>
      )}

      {/* Booking Section */}
      <div className="p-6 border-t border-slate-200">
        <h3 className="font-semibold text-slate-800 mb-4">Book Appointment</h3>

        <div className="flex gap-3 mb-4">
          <button
            onClick={() => { setBookingMode('clinic'); setSelectedTime(''); }}
            className={cn(
              'flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all',
              bookingMode === 'clinic'
                ? 'bg-brand-600 text-white border-brand-600'
                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            )}
          >
            🏥 Clinic Visit
          </button>
          <button
            onClick={() => { setBookingMode('video'); setSelectedTime(''); }}
            className={cn(
              'flex-1 py-2.5 rounded-lg border text-sm font-medium transition-all',
              bookingMode === 'video'
                ? 'bg-brand-600 text-white border-brand-600'
                : 'border-slate-300 text-slate-600 hover:bg-slate-50'
            )}
          >
            📹 Video Consultation
          </button>
        </div>

        {/* Date Picker */}
        <div className="mb-4">
          <p className="text-sm font-medium text-slate-700 mb-2">Select Date</p>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {next7Days.map((date, i) => {
              const dayAvailCount = availabilities.filter(a => a.day_of_week === date.getDay() && a.is_active).length;
              const isSelected = selectedDate?.toDateString() === date.toDateString();
              const isToday = date.toDateString() === today.toDateString();
              const hasSlots = dayAvailCount > 0;

              return (
                <button
                  key={i}
                  onClick={() => { setSelectedDate(date); setSelectedTime(''); }}
                  disabled={!hasSlots}
                  className={cn(
                    'flex flex-col items-center min-w-[60px] py-2 px-3 rounded-lg transition-all',
                    isSelected ? 'bg-brand-600 text-white shadow-md' : isToday ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200',
                    !hasSlots && 'opacity-40 cursor-not-allowed',
                    isSelected && !hasSlots && 'bg-slate-200 text-slate-500'
                  )}
                >
                  <span className="text-[10px] uppercase font-medium">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                  <span className={cn('text-lg font-bold', isToday && 'relative')}>
                    {date.getDate()}
                    {isToday && <span className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-brand-600" />}
                  </span>
                  {!hasSlots && <span className="text-[9px] mt-0.5">Full</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Slots */}
        {selectedDate && dayAvail && (
          <div className="mb-4">
            <p className="text-sm font-medium text-slate-700 mb-2">
              Available Slots — {selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </p>
            <SlotPicker
              date={selectedDate}
              doctorId={doctor.id}
              duration={dayAvail.slot_duration}
              startTime={dayAvail.start_time}
              endTime={dayAvail.end_time}
              breakStart={dayAvail.break_start}
              breakEnd={dayAvail.break_end}
              selectedTime={selectedTime}
              onSelect={setSelectedTime}
            />
          </div>
        )}

        {/* Notes */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">Reason for Visit (optional)</label>
          <textarea
            rows={2}
            value={bookingNote}
            onChange={(e) => setBookingNote(e.target.value)}
            placeholder="Describe your symptoms or reason for visit..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none resize-none"
          />
        </div>

        <Button className="w-full" size="lg" onClick={handleBook} disabled={!selectedDate || !selectedTime || loading}>
          {loading ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              Booking... (5 min hold)
            </>
          ) : (
            '🔒 Book Appointment — 5 Min Hold'
          )}
        </Button>
        <p className="text-center text-xs text-slate-400 mt-2">
          ⏳ Slot will be held for 5 minutes. Complete booking before timer expires.
        </p>
      </div>
    </div>
  );
}

/* Embedded Slot Picker */
function SlotPicker({ date, doctorId, duration, startTime, endTime, breakStart, breakEnd, selectedTime, onSelect }: {
  date: Date; doctorId: string; duration: number; startTime: string; endTime: string;
  breakStart: string | null; breakEnd: string | null; selectedTime: string; onSelect: (time: string) => void;
}) {
  const [slots, setSlots] = useState<{ time: string; is_available: boolean; is_held: boolean }[]>([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchSlots = async () => {
      const { getSupabaseClient } = await import('@/lib/supabase/client');
      const supabase = getSupabaseClient();
      const dateStr = date.toISOString().split('T')[0];
      const { data: existingAppointments } = await supabase
        .from('appointments')
        .select('scheduled_time, status, is_locked, lock_expires_at')
        .eq('doctor_id', doctorId)
        .eq('scheduled_date', dateStr);

      const bookedTimes = new Set(
        (existingAppointments || [])
          .filter((a: any) => !['cancelled', 'no_show'].includes(a.status) && !(a.is_locked && new Date(a.lock_expires_at) < new Date()))
          .map((a: any) => a.scheduled_time)
      );

      const genSlots: { time: string; is_available: boolean; is_held: boolean }[] = [];
      let cur = timeToMin(startTime);
      const endT = timeToMin(endTime);

      while (cur + duration <= endT) {
        const t = `${String(Math.floor(cur / 60)).padStart(2, '0')}:${String(cur % 60).padStart(2, '0')}`;
        const isBreak = breakStart && breakEnd && cur >= timeToMin(breakStart) && cur < timeToMin(breakEnd);
        const isBooked = bookedTimes.has(t);
        if (!isBreak) genSlots.push({ time: t, is_available: !isBooked, is_held: isBooked });
        cur += duration;
      }

      setSlots(genSlots);
      setLoading(false);
    };
    fetchSlots();
  }, [date, doctorId, startTime, endTime, duration]);

  if (loading) return <div className="text-sm text-slate-500">Loading slots...</div>;

  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
      {slots.map((slot) => {
        const slotMin = timeToMin(slot.time);
        const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
        const isPast = slotMin < nowMin;

        if (slot.is_held) {
          return (
            <div key={slot.time} className="p-2 rounded-lg text-center bg-amber-50 border border-amber-200 text-xs text-amber-700 animate-pulse cursor-wait">
              ⏳ {fmtTime(slot.time)}
            </div>
          );
        }

        return (
          <button
            key={slot.time}
            onClick={() => onSelect(slot.time)}
            disabled={!slot.is_available || isPast}
            className={cn(
              'p-2 rounded-lg text-xs text-center transition-all',
              selectedTime === slot.time ? 'bg-brand-600 text-white shadow-md' : slot.is_available && !isPast
                ? 'bg-white border border-brand-300 hover:bg-brand-50 hover:border-brand-500'
                : 'bg-slate-50 border border-slate-200 text-slate-400 opacity-50'
            )}
          >
            {selectedTime === slot.time ? '✓ Selected' : fmtTime(slot.time)}
          </button>
        );
      })}
    </div>
  );
}

const timeToMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const fmtTime = (t: string) => { const [h, m] = t.split(':').map(Number); const ampm = h >= 12 ? 'PM' : 'AM'; return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ampm}`; };