"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, formatCurrency, getStatusColor } from "@/lib/utils";
import { Calendar, Clock, MapPin, Stethoscope, FileText, AlertCircle, Phone, MessageCircle, ChevronLeft } from "lucide-react";

export default function AppointmentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const [app, setApp] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/appointments/${params.id}`)
      .then(r => r.json())
      .then(data => { setApp(data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params.id]);

  const statusStyles = {
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    confirmed: "bg-green-100 text-green-800 border-green-200",
    in_progress: "bg-blue-100 text-blue-800 border-blue-200",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    no_show: "bg-purple-100 text-purple-800 border-purple-200",
  };

  if (loading) return <div className="max-w-2xl mx-auto px-4 py-20"><Skeleton className="h-96 w-full rounded-2xl" /></div>;
  if (!app) return <div className="text-center py-20"><p>Appointment not found</p></div>;

  const st = getStatusColor(app.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-brand-600 mb-6">
        <ChevronLeft className="h-5 w-5" /> Back
      </button>

      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-heading font-bold">Appointment Details</h1>
        <Badge className={`${st.bg} ${st.text} border ${st.border}`}>
          {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
        </Badge>
      </div>

      <Card className="p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-2xl font-bold text-brand-700">
            {(app.doctor?.profile?.full_name || "D")[0]}
          </div>
          <div>
            <h3 className="font-semibold text-lg">{app.doctor?.profile?.full_name}</h3>
            <p className="text-slate-500 text-sm">{app.doctor?.specialty?.name}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-slate-500 text-xs">Date</p>
            <p className="font-medium flex items-center gap-2 mt-1">
              <Calendar className="h-4 w-4" /> {formatDate(app.scheduled_date)}
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-slate-500 text-xs">Time</p>
            <p className="font-medium flex items-center gap-2 mt-1">
              <Clock className="h-4 w-4" /> {formatTime(app.scheduled_time)} ({app.duration_minutes} min)
            </p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-slate-500 text-xs">Mode</p>
            <p className="font-medium flex items-center gap-2 mt-1">
              {app.mode === "video" ? "📹" : "🏥"} {app.mode === "video" ? "Video Consultation" : "Clinic Visit"}
            </p>
          </div>
          {app.doctor?.clinic_name && (
            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-slate-500 text-xs">Clinic</p>
              <p className="font-medium flex items-center gap-2 mt-1">
                <MapPin className="h-4 w-4" /> {app.doctor.clinic_name}
              </p>
            </div>
          )}
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-slate-500 text-xs">Fee</p>
            <p className="font-bold text-brand-600 mt-1">{formatCurrency(app.doctor?.consultation_fee || 0)}</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-lg">
            <p className="text-slate-500 text-xs">Booking ID</p>
            <p className="font-mono text-sm font-medium mt-1">#{app.id?.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>

        {app.patient_notes && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
            <p className="font-medium mb-1">📝 Your Note:</p>
            <p>{app.patient_notes}</p>
          </div>
        )}

        {app.doctor_notes && (
          <div className="mt-4 p-3 bg-amber-50 rounded-lg text-sm text-amber-800">
            <p className="font-medium mb-1">📋 Doctor's Note:</p>
            <p>{app.doctor_notes}</p>
          </div>
        )}
      </Card>

      {/* Actions */}
      <div className="flex gap-3">
        {["pending", "confirmed"].includes(app.status) && (
          <Button variant="destructive" onClick={async () => {
            if (!confirm("Cancel this appointment?")) return;
            await fetch(`/api/appointments/${app.id}/cancel`, { method: "POST" });
            router.push("/dashboard/appointments");
          }}>Cancel Appointment</Button>
        )}
        {app.mode === "video" && app.status === "confirmed" && (
          <Button>📹 Join Video Call</Button>
        )}
        {["completed", "in_progress"].includes(app.status) && (
          <Button variant="outline" onClick={() => window.print()}>
            🧾 View Receipt
          </Button>
        )}
      </div>
    </div>
  );
}