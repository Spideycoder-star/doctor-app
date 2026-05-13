"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { Calendar, Clock, MapPin, Star, ChevronLeft, ChevronRight, AlertCircle, Stethoscope } from "lucide-react";

export default function BookPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [step, setStep] = useState(1);
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState(searchParams.get("specialty") || "");
  const [selectedDoctor, setSelectedDoctor] = useState(searchParams.get("doctor") || "");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState("");
  const [mode, setMode] = useState<"clinic" | "video">("clinic");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [avail, setAvail] = useState<any>(null);

  useEffect(() => {
    fetch("/api/specialties").then(r => r.json()).then(d => setSpecialties(d.data || [])).catch(() => {});
    fetch("/api/doctors").then(r => r.json()).then(d => setDoctors(d.data || [])).catch(() => {});
  }, []);

  const filteredDoctors = selectedSpecialty
    ? doctors.filter(d => d.specialty_id === selectedSpecialty)
    : doctors;

  const selectedDoctorData = doctors.find(d => d.id === selectedDoctor);
  const selectedAvail = selectedDoctorData?.availabilities?.find((a: any) => {
    const d = new Date(selectedDate);
    return a.day_of_week === d.getDay();
  });

  const generateTimeSlots = () => {
    if (!selectedAvail || !selectedDate) return [];
    const slots: string[] = [];
    let [sh, sm] = selectedAvail.start_time.split(":").map(Number);
    let [eh, em] = selectedAvail.end_time.split(":").map(Number);
    let cur = sh * 60 + sm;
    const end = eh * 60 + em;
    const dur = selectedAvail.slot_duration || 30;

    while (cur + dur <= end) {
      const bh = selectedAvail.break_start ? Number(selectedAvail.break_start.split(":")[0]) * 60 + Number(selectedAvail.break_start.split(":")[1]) : -1;
      const be = selectedAvail.break_end ? Number(selectedAvail.break_end.split(":")[0]) * 60 + Number(selectedAvail.break_end.split(":")[1]) : -1;
      if (!(cur >= bh && cur < be)) {
        slots.push(`${String(Math.floor(cur / 60)).padStart(2, "0")}:${String(cur % 60).padStart(2, "0")}`);
      }
      cur += dur;
    }
    return slots;
  };

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedTime) return;
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          doctor_id: selectedDoctor,
          date: selectedDate,
          time: selectedTime,
          mode,
          notes,
        }),
      });
      if (!res.ok) throw new Error("Booking failed");
      const data = await res.json();
      router.push(`/dashboard/appointments/confirm?bookingId=${data.data.id}`);
    } catch (err: any) {
      alert(err.message || "Failed to book");
    }
    setLoading(false);
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const maxDate = new Date();
  maxDate.setDate(maxDate.getDate() + 30);
  const dates = Array.from({ length: 8 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return d;
  });

  const todaySlots = generateTimeSlots();

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-heading font-bold text-center mb-2">Book Appointment</h1>
      <p className="text-center text-slate-500 mb-8">4 simple steps — takes less than a minute</p>

      {/* Steps */}
      <div className="flex items-center justify-center mb-8 gap-2">
        {[1, 2, 3, 4].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= s ? "bg-brand-600 text-white" : "bg-slate-200 text-slate-500"
            }`}>{s}</div>
            {s < 4 && <div className={`h-px w-8 ${step > s ? "bg-brand-600" : "bg-slate-200"}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Specialty */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800">What specialty do you need?</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {specialties.map(s => (
              <button
                key={s.id}
                onClick={() => { setSelectedSpecialty(s.id); setSelectedDoctor(""); setStep(2); }}
                className={`p-4 rounded-xl border text-center transition-all hover:shadow-md ${
                  selectedSpecialty === s.id ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-brand-300"
                }`}
              >
                <span className="text-2xl mb-2">{s.icon}</span>
                <p className="text-sm font-medium">{s.name}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2: Doctor */}
      {step === 2 && (
        <div className="space-y-4">
          <Button variant="outline" size="sm" onClick={() => { setSelectedDoctor(""); setStep(1); }}>← Back</Button>
          <h3 className="text-lg font-semibold text-slate-800">Choose a doctor</h3>
          {filteredDoctors.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-slate-500">No doctors in this specialty</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredDoctors.map(d => (
                <div
                  key={d.id}
                  onClick={() => { setSelectedDoctor(d.id); if (d.is_available) setStep(3); }}
                  className={`flex items-center gap-4 p-4 rounded-xl border cursor-pointer transition-all ${
                    selectedDoctor === d.id ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-brand-300"
                  } ${!d.is_available && "opacity-50 cursor-not-allowed"}`}
                >
                  <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-700 flex-shrink-0">
                    {(d.profile?.full_name || "D")[0]}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{d.profile?.full_name}</p>
                    <p className="text-sm text-slate-500">{d.qualification}</p>
                  </div>
                  <div className="text-right">
                    <Badge variant={d.is_available ? "success" : "secondary"}>{d.is_available ? "Available" : "Offline"}</Badge>
                    <p className="text-sm font-bold text-brand-600 mt-1">{formatCurrency(d.consultation_fee)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Step 3: Date & Time */}
      {step === 3 && (
        <div className="space-y-4">
          <Button variant="outline" size="sm" onClick={() => { setStep(2); }}>← Back</Button>
          <h3 className="text-lg font-semibold text-slate-800">Choose a date</h3>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map((d, i) => {
              const dayAvail = selectedDoctorData?.availabilities?.find((a: any) => a.day_of_week === d.getDay() && a.is_active);
              const hasSlots = !!dayAvail;
              const isToday = d.toDateString() === new Date().toDateString();
              const sel = selectedDate === d.toISOString().split("T")[0];
              return (
                <button
                  key={i}
                  onClick={() => { if (hasSlots) { setSelectedDate(d.toISOString().split("T")[0]); setSelectedTime(""); } }}
                  disabled={!hasSlots}
                  className={`flex flex-col items-center min-w-[60px] py-2 px-3 rounded-lg transition-all ${
                    sel ? "bg-brand-600 text-white shadow-md" : isToday ? "bg-brand-50 text-brand-700 border border-brand-200" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                  } ${!hasSlots && "opacity-40 cursor-not-allowed"}`}
                >
                  <span className="text-[10px] uppercase font-medium">{d.toLocaleDateString("en-US", { weekday: "short" })}</span>
                  <span className="text-lg font-bold">{d.getDate()}</span>
                  {!hasSlots && <span className="text-[9px] text-red-500">Full</span>}
                </button>
              );
            })}
          </div>

          {selectedDate && todaySlots.length > 0 && (
            <>
              <h3 className="text-lg font-semibold text-slate-800 mt-4">Choose a time</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2">
                {todaySlots.map(t => {
                  const slotMin = Number(t.split(":")[0]) * 60 + Number(t.split(":")[1]);
                  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
                  const isPast = slotMin < nowMin && selectedDate === new Date().toISOString().split("T")[0];
                  return (
                    <button
                      key={t}
                      onClick={() => !isPast && setSelectedTime(t)}
                      disabled={isPast}
                      className={`p-2 rounded-lg text-xs text-center transition-all ${
                        selectedTime === t ? "bg-brand-600 text-white shadow-md" : isPast ? "bg-slate-50 border border-slate-200 text-slate-400 opacity-50" : "bg-white border border-brand-300 hover:bg-brand-50"
                      }`}
                    >
                      {Number(t.split(":")[0]) >= 12 ? "PM" : "AM"} {t}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {selectedDate && todaySlots.length === 0 && (
            <Card className="p-6 text-center">
              <Clock className="h-12 w-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500">No available slots for this date</p>
            </Card>
          )}
        </div>
      )}

      {/* Step 4: Confirm */}
      {step === 4 && selectedDoctorData && (
        <div className="space-y-4">
          <Button variant="outline" size="sm" onClick={() => setStep(3)}>← Back</Button>
          <Card className="p-6">
            <h3 className="text-xl font-heading font-bold text-slate-900 mb-6">Confirm Booking</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <Stethoscope className="h-5 w-5 text-brand-600" />
                <div>
                  <p className="font-medium">{selectedDoctorData.profile?.full_name}</p>
                  <p className="text-sm text-slate-500">{selectedDoctorData.specialty?.name}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-slate-500 text-xs">Date</p>
                  <p className="font-medium">{formatDate(selectedDate)}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-slate-500 text-xs">Time</p>
                  <p className="font-medium">{formatTime(selectedTime)}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg col-span-2">
                  <p className="text-slate-500 text-xs">Mode</p>
                  <p className="font-medium">{mode === "clinic" ? "🏥 Clinic Visit" : "📹 Video Consultation"}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg col-span-2">
                  <p className="text-slate-500 text-xs">Consultation Fee</p>
                  <p className="font-bold text-brand-600">{formatCurrency(selectedDoctorData.consultation_fee)}</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-slate-700">Reason for Visit</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Describe your symptoms..."
                  className="w-full mt-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none resize-none"
                />
              </div>
            </div>
          </Card>
          <Button className="w-full" size="lg" onClick={handleBook} loading={loading}>
            {loading ? "Booking... (5 min hold)" : "🔒 Confirm Booking — 5 Min Slot Lock"}
          </Button>
        </div>
      )}

      {step < 4 && step > 1 && (
        <div className="flex justify-between mt-6">
          <Button variant="outline" onClick={() => setStep(step - 1)}>← Back</Button>
          {step === 3 && selectedDate && selectedTime && (
            <Button onClick={() => setStep(4)}>Confirm Booking →</Button>
          )}
        </div>
      )}
    </div>
  );
}