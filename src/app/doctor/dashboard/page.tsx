"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";
import { Calendar, Clock, Users, Stethoscope, MapPin, Plus, AlertCircle, CheckCircle, XCircle } from "lucide-react";

export default function DoctorDashboardPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/appointments?role=doctor")
      .then(r => r.json())
      .then(data => { setAppointments(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const today = new Date().toISOString().split("T")[0];
  const todayAppts = (appointments || []).filter(a => a.scheduled_date === today && ["pending", "confirmed"].includes(a.status));
  const upcoming = (appointments || []).filter(a => ["pending", "confirmed"].includes(a.status) && a.scheduled_date !== today);
  const completed = (appointments || []).filter(a => a.status === "completed");
  const earnings = completed.reduce((sum, a) => sum + (a.doctor?.consultation_fee || 0), 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-700 rounded-2xl p-6 text-white">
        <h2 className="text-2xl font-heading font-bold">Good Morning, Doctor 👋</h2>
        <p className="text-brand-100 mt-1">Here's your schedule overview</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-5">
          <p className="text-sm text-slate-500">Today's Appointments</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{todayAppts.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">Total Patients</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{appointments.length}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">Earnings (Completed)</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">${earnings}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">Completed Sessions</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{completed.length}</p>
        </Card>
      </div>

      {/* Today's Queue */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">📋 Today's Queue</h3>
          <Button variant="outline" size="sm" onClick={() => router.push("/doctor/appointments")}>View All →</Button>
        </div>
        {todayAppts.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No appointments today</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {todayAppts.map((app: any) => (
              <NextAppointmentCard key={app.id} appointment={app} />
            ))}
          </div>
        )}
      </div>

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-slate-900 mb-4">📅 Upcoming Appointments</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {upcoming.slice(0, 4).map((app: any) => (
              <Card key={app.id} className="p-4 flex items-center gap-3 hover:shadow-md transition-shadow" onClick={() => router.push(`/doctor/appointments`)}>
                <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center flex-shrink-0">
                  <Stethoscope className="h-4 w-4 text-brand-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900">{app.patient?.full_name}</p>
                  <p className="text-sm text-slate-500">{app.patient_notes || "No notes"}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium">{formatTime(app.scheduled_time)}</p>
                  <p className="text-xs text-slate-500">{formatDate(app.scheduled_date)}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NextAppointmentCard({ appointment: app }: { appointment: any }) {
  const handleAction = async (action: string) => {
    if (action === "accept") {
      await fetch(`/api/appointments/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "confirmed" }),
      });
    } else if (action === "start") {
      await fetch(`/api/appointments/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "in_progress" }),
      });
    } else if (action === "complete") {
      await fetch(`/api/appointments/${app.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
    } else if (action === "cancel") {
      await fetch(`/api/appointments/${app.id}/cancel`, { method: "POST" });
    }
    window.location.reload();
  };

  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
          <Users className="h-4 w-4 text-brand-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-900">{app.patient?.full_name || "Unknown Patient"}</p>
          <p className="text-sm text-slate-500">{app.patient_notes || "No notes provided"}</p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-sm font-bold">{formatTime(app.scheduled_time)}</p>
          <p className="text-xs text-slate-500">{app.mode === "video" ? "📹 Video" : "🏥 Clinic"}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-3 flex gap-2">
        {["pending"].includes(app.status) && (
          <>
            <Button size="sm" variant="destructive" onClick={() => handleAction("cancel")}>
              <XCircle className="h-3 w-3 mr-1" /> Decline
            </Button>
            <Button size="sm" onClick={() => handleAction("accept")}>
              <CheckCircle className="h-3 w-3 mr-1" /> Accept
            </Button>
          </>
        )}
        {["confirmed"].includes(app.status) && (
          <Button size="sm" onClick={() => handleAction("start")} className="w-full">
            ▶ Start Consultation
          </Button>
        )}
        {["in_progress"].includes(app.status) && (
          <Button size="sm" onClick={() => handleAction("complete")} variant="secondary" className="w-full">
            ✓ Mark Complete
          </Button>
        )}
      </div>
    </Card>
  );
}