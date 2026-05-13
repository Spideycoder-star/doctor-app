"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, getStatusColor } from "@/lib/utils";
import { Calendar, Clock, Search, Filter, Stethoscope, MapPin, FileText, TrendingUp, Activity } from "lucide-react";

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetch("/api/admin/appointments")
      .then(r => r.json())
      .then(data => { setAppointments(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = appointments.filter(a => {
    const matchSearch = !search || a.patient?.full_name?.toLowerCase().includes(search.toLowerCase()) || a.doctor?.profile?.full_name?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || a.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">All Appointments</h2>
          <p className="text-slate-500 text-sm mt-1">Manage and monitor all bookings</p>
        </div>
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search appointments..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-brand-500/20 focus:border-brand-500 outline-none w-64" />
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {["all", "pending", "confirmed", "in_progress", "completed", "cancelled", "no_show"].map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
            filter === f ? "bg-brand-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:border-brand-300"
          }`}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <Card className="p-12 text-center"><Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" /><p className="text-slate-500">No appointments found</p></Card>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase">Patient</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase">Doctor</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase">Date & Time</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase">Status</th>
                    <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase">Fee</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((app: any) => {
                    const st = getStatusColor(app.status);
                    return (
                      <tr key={app.id} className="border-t border-slate-100 hover:bg-slate-50">
                        <td className="p-3 text-sm">{app.patient?.full_name || "Unknown"}</td>
                        <td className="p-3 text-sm">Dr. {app.doctor?.profile?.full_name || "N/A"}</td>
                        <td className="p-3 text-sm whitespace-nowrap">{formatDate(app.scheduled_date)} {formatTime(app.scheduled_time)}</td>
                        <td className="p-3"><Badge variant={app.status === "confirmed" ? "success" : app.status === "cancelled" ? "destructive" : app.status === "in_progress" ? "info" : "secondary"}>{app.status === "in_progress" ? "In Progress" : app.status.charAt(0).toUpperCase() + app.status.slice(1)}</Badge></td>
                        <td className="p-3 text-sm font-medium">${app.doctor?.consultation_fee || 0}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}