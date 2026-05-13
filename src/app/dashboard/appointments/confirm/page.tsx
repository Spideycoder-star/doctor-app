"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { CheckCircle, Calendar, Clock, MapPin, Stethoscope, FileText, Printer, Share2 } from "lucide-react";

export default function BookingConfirmPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId");
  const [appointment, setAppointment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (bookingId) {
      fetch(`/api/appointments/${bookingId}`)
        .then(r => r.json())
        .then(data => { setAppointment(data.data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [bookingId]);

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20">
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-heading font-bold text-slate-800 mb-2">Booking Not Found</h2>
        <p className="text-slate-500 mb-6">We couldn't find your booking details.</p>
        <Button onClick={() => router.push("/dashboard/appointments")}>View My Appointments</Button>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      {/* Confetti effect */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-50 mb-4">
          <CheckCircle className="h-10 w-10 text-green-500" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-slate-900">Booking Confirmed! ✅</h1>
        <p className="text-slate-500 mt-2">Your appointment has been successfully booked.</p>
      </div>

      <Card className="p-6 mb-6">
        <div className="text-center mb-6">
          <p className="text-sm text-slate-500">Booking ID</p>
          <p className="text-lg font-bold text-brand-600 font-mono">#APT-{appointment.id?.slice(0, 8).toUpperCase()}</p>
        </div>

        <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-xl">
          <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-2xl font-bold text-brand-700 flex-shrink-0">
            {(appointment.doctor?.profile?.full_name || "D")[0]}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-bold text-lg">{appointment.doctor?.profile?.full_name}</h3>
            <p className="text-sm text-slate-500">{appointment.doctor?.specialty?.name}</p>
          </div>
          <Badge variant="success">Confirmed</Badge>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm mb-6">
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Date</p>
            <p className="font-semibold flex items-center gap-1 mt-1">
              <Calendar className="h-4 w-4" /> {formatDate(appointment.scheduled_date)}
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Time</p>
            <p className="font-semibold flex items-center gap-1 mt-1">
              <Clock className="h-4 w-4" /> {formatTime(appointment.scheduled_time)}
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Duration</p>
            <p className="font-semibold">{appointment.duration_minutes} min</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-xs text-slate-500">Mode</p>
            <p className="font-semibold">{appointment.mode === "video" ? "📹 Video" : "🏥 Clinic"}</p>
          </div>
          {appointment.doctor?.clinic_name && (
            <div className="p-3 bg-slate-50 rounded-lg col-span-2">
              <p className="text-xs text-slate-500">Clinic</p>
              <p className="font-semibold flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" /> {appointment.doctor.clinic_name}
                {appointment.doctor.clinic_address && ` — ${appointment.doctor.clinic_address}`}
              </p>
            </div>
          )}
        </div>

        {appointment.patient_notes && (
          <div className="bg-blue-50 p-3 rounded-lg mb-4">
            <p className="text-xs font-medium text-blue-800 mb-1">📝 Your Note</p>
            <p className="text-sm text-blue-700">{appointment.patient_notes}</p>
          </div>
        )}

        <div className="bg-brand-50 p-4 rounded-xl text-center">
          <p className="text-sm text-brand-700 font-medium">Consultation Fee</p>
          <p className="text-2xl font-bold text-brand-600">{formatCurrency(appointment.doctor?.consultation_fee || 0)}</p>
          <p className="text-xs text-brand-500 mt-1">Payable at the time of visit</p>
        </div>
      </Card>

      {/* Reminder notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
        <Clock className="h-5 w-5 text-amber-600 mt-0.5" />
        <div>
          <p className="text-sm font-medium text-amber-800">Reminder</p>
          <p className="text-sm text-amber-700">You'll receive an email confirmation shortly. You'll also get a reminder 1 hour before your appointment.</p>
        </div>
      </div>

      {/* Need to reschedule? */}
      {appointment.status === "pending" && (
        <p className="text-center text-sm text-slate-500 mb-6">
          Need to reschedule? Cancel anytime from your dashboard. Slots are held for 5 minutes.
        </p>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-3">
        <Button onClick={handlePrint} variant="outline" className="w-full">
          <Printer className="h-4 w-4 mr-2" /> Print / Save PDF
        </Button>
        <Button variant="outline" className="w-full" onClick={() => {
          if (navigator.share) {
            navigator.share({ title: 'MediBook Appointment', text: `My appointment with Dr. ${appointment.doctor?.profile?.full_name} on ${formatDate(appointment.scheduled_date)} at ${formatTime(appointment.scheduled_time)}` });
          }
        }}>
          <Share2 className="h-4 w-4 mr-2" /> Share
        </Button>
        <Button onClick={() => router.push("/dashboard/appointments")} className="w-full">
          ← View My Appointments
        </Button>
      </div>
    </div>
  );
}