"use client";
import { useState, useEffect } from "react";
import { Calendar, Clock, CheckCircle, AlertCircle, Plus, Stethoscope, FileText, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function PatientDashboardPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/appointments")
      .then(r => r.json())
      .then(data => { setAppointments(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const upcoming = (appointments || []).filter(a => ["pending", "confirmed", "in_progress"].includes(a.status));
  const today = upcoming.filter(a => new Date(a.scheduled_date).toDateString() === new Date().toDateString());

  const statusColor = (s: string) => ({
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-green-100 text-green-800",
    in_progress: "bg-blue-100 text-blue-800",
    completed: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    no_show: "bg-purple-100 text-purple-800",
  })[s] || "bg-slate-100 text-slate-800";

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-600 to-brand-700 rounded-2xl p-8 text-white">
        <h2 className="text-2xl font-heading font-bold">Welcome to MediBook</h2>
        <p className="text-brand-100 mt-1">Manage your appointments with ease</p>
        <div className="flex gap-4 mt-6">
          <Button variant="secondary" size="sm" onClick={() => router.push("/dashboard/book")}>
            <Plus className="h-4 w-4 mr-1" /> Book Appointment
          </Button>
          <Button variant="outline" size="sm" className="bg-white/10 border-white/30 text-white hover:bg-white/20">
            <Calendar className="h-4 w-4 mr-1" /> View Calendar
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Today's Appointments", value: today.length, icon: Clock, color: "text-brand-600" },
          { label: "Upcoming", value: upcoming.length, icon: Calendar, color: "text-blue-600" },
          { label: "Completed", value: (appointments || []).filter(a => a.status === "completed").length, icon: CheckCircle, color: "text-green-600" },
          { label: "Cancelled", value: (appointments || []).filter(a => a.status === "cancelled").length, icon: AlertCircle, color: "text-red-600" },
        ].map((stat, i) => (
          <Card key={i} className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900 mt-1">{stat.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center ${stat.color}`}>
                <stat.icon className="h-5 w-5" />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Upcoming Appointments */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Upcoming Appointments</h3>
          <Button variant="outline" size="sm" onClick={() => router.push("/dashboard/appointments")}>View All →</Button>
        </div>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : upcoming.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No upcoming appointments</p>
            <Button onClick={() => router.push("/dashboard/book")} className="mt-3">Book Your First Appointment</Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map((app: any) => (
              <Card key={app.id} className="p-4 hover:shadow-md transition-shadow cursor-pointer" onClick={() => router.push(`/dashboard/appointments/${app.id}`)}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                    <Stethoscope className="h-5 w-5 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900">{app.doctor?.profile?.full_name || "Dr."}</p>
                    <p className="text-sm text-slate-500">{app.doctor?.specialty?.name || "General Medicine"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-900">{formatDate(app.scheduled_date)}</p>
                    <p className="text-sm text-slate-500">{formatTime(app.scheduled_time)}</p>
                  </div>
                  <Badge className={statusColor(app.status)}>{app.status.charAt(0).toUpperCase() + app.status.slice(1)}</Badge>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Book Appointment", icon: Plus, href: "/dashboard/book", color: "bg-brand-500" },
            { label: "My Records", icon: FileText, href: "/dashboard/records", color: "bg-blue-500" },
            { label: "My Profile", icon: Stethoscope, href: "/dashboard/profile", color: "bg-green-500" },
            { label: "Settings", icon: MapPin, href: "/dashboard/settings", color: "bg-amber-500" },
          ].map((action, i) => (
            <button key={i} onClick={() => router.push(action.href)} className={`${action.color} rounded-xl p-5 text-white hover:opacity-90 transition-opacity text-center`}>
              <action.icon className="h-6 w-6 mx-auto mb-2" />
              <span className="text-sm font-medium">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}