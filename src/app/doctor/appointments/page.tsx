"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";
import { Calendar, Clock, AlertCircle, ChevronLeft, ChevronRight, Stethoscope, MapPin } from "lucide-react";

export default function DoctorAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    fetch("/api/appointments?role=doctor")
      .then(r => r.json())
      .then(data => { setAppointments(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = appointments.filter(a => filter === "all" || a.status === filter);
  const totalPages = Math.ceil(filtered.length / perPage);
  const paginated = filtered.slice((currentPage - 1) * perPage, currentPage * perPage);

  const statusColor = (s: string) => ({
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-green-100 text-green-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    no_show: "bg-purple-100 text-purple-800",
  })[s] || "bg-slate-100 text-slate-800";

  if (loading) return <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}</div>;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">All Appointments</h2>
          <p className="text-slate-500 text-sm mt-1">Manage your patient appointments</p>
        </div>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {["all", "pending", "confirmed", "in_progress", "completed", "cancelled", "no_show"].map(f => (
          <button key={f} onClick={() => { setFilter(f); setCurrentPage(1); }} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
            filter === f ? "bg-brand-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:border-brand-300"
          }`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
            {f !== "all" && <span className="ml-1 opacity-60">({appointments.filter(a => a.status === f).length})</span>}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {paginated.map((app: any) => (
          <div key={app.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-white border border-slate-200 rounded-xl hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="h-4 w-4 text-brand-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{app.patient?.full_name || "Unknown Patient"}</p>
                <p className="text-sm text-slate-500">{app.patient_notes || "No notes"} · {app.mode === "video" ? "📹 Video" : "🏥 Clinic"}</p>
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <Badge className={statusColor(app.status)}>
                {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </Badge>
              <p className="text-xs text-slate-400 mt-1">{formatDate(app.scheduled_date)} {formatTime(app.scheduled_time)}</p>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No appointments found</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded-lg border border-slate-200 disabled:opacity-30">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="text-sm text-slate-600">Page {currentPage} of {totalPages}</span>
          <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded-lg border border-slate-200 disabled:opacity-30">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}