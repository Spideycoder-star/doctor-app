"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, getStatusColor, formatCurrency } from "@/lib/utils";
import { Calendar, Clock, AlertCircle, Filter, ChevronDown, ChevronUp, MapPin, Stethoscope } from "lucide-react";

export default function AppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/appointments")
      .then(r => r.json())
      .then(data => { setAppointments(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const statusColor = (s: string) => ({
    pending: "bg-amber-100 text-amber-800 border-amber-200",
    confirmed: "bg-green-100 text-green-800 border-green-200",
    in_progress: "bg-blue-100 text-blue-800 border-blue-200",
    completed: "bg-emerald-100 text-emerald-800 border-emerald-200",
    cancelled: "bg-red-100 text-red-800 border-red-200",
    no_show: "bg-purple-100 text-purple-800 border-purple-200",
  })[s] || "bg-slate-100 text-slate-800 border-slate-200";

  const filtered = appointments.filter(a => filter === "all" || a.status === filter);

  const handleCancel = async (id: string) => {
    if (!confirm("Cancel this appointment?")) return;
    try {
      const res = await fetch(`/api/appointments/${id}/cancel`, { method: "POST" });
      if (!res.ok) throw new Error("Failed to cancel");
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: "cancelled" } : a));
    } catch (e) {
      alert("Could not cancel appointment");
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">My Appointments</h2>
          <p className="text-slate-500 text-sm mt-1">View and manage your appointments</p>
        </div>
        <Button onClick={() => router.push("/dashboard/book")}>
          <Calendar className="h-4 w-4 mr-2" /> New Booking
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {["all", "pending", "confirmed", "in_progress", "completed", "cancelled"].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
            filter === f ? "bg-brand-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:border-brand-300"
          }`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f !== "all" && <span className="ml-1 opacity-60">({appointments.filter(a => a.status === f).length})</span>}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Calendar className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-700 mb-2">No appointments found</h3>
          <p className="text-slate-500 mb-4">{filter === "all" ? "You don't have any appointments yet" : `No ${filter} appointments`}</p>
          <Button onClick={() => router.push("/dashboard/book")}>Book an Appointment</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((app: any) => (
            <Card key={app.id} className="p-5 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <Stethoscope className="h-5 w-5 text-brand-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{app.doctor?.profile?.full_name || "Dr."}</h3>
                    <p className="text-sm text-slate-500">{app.doctor?.specialty?.name || "General"} · {formatCurrency(app.doctor?.consultation_fee || 0)}</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <Badge className={statusColor(app.status)}>
                    {app.status === "in_progress" ? "In Progress" : app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </Badge>
                  <div className="text-sm text-slate-500 text-center">
                    {formatDate(app.scheduled_date)}
                    <br />
                    {formatTime(app.scheduled_time)} ({app.duration_minutes} min)
                    {app.mode === "video" && <span className="ml-1 text-blue-500">📹</span>}
                  </div>
                </div>
              </div>

              {app.patient_notes && (
                <p className="mt-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">📝 {app.patient_notes}</p>
              )}

              <div className="mt-4 flex gap-2">
                {app.status === "pending" && (
                  <Button variant="destructive" size="sm" onClick={() => handleCancel(app.id)}>Cancel</Button>
                )}
                {app.status === "confirmed" && (
                  <Button variant="outline" size="sm">Add to Calendar</Button>
                )}
                {["in_progress", "completed"].includes(app.status) && (
                  <Button variant="outline" size="sm" onClick={() => router.push(`/dashboard/appointments/${app.id}`)}>View Details</Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}