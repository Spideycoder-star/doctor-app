"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { BarChart3, Users, Stethoscope, Calendar, FileText, Activity, TrendingUp, Clock } from "lucide-react";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then(r => r.json())
      .then(data => { setStats(data.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const recentActivity = stats?.recentActivity || [
    { action: "New booking by Alex Johnson", time: "2 min ago", type: "booking" },
    { action: "Dr. Sarah Chen marked appointment complete", time: "15 min ago", type: "completed" },
    { action: "Dr. James Wilson updated profile", time: "1 hour ago", type: "update" },
    { action: "Maria Garcia cancelled appointment", time: "2 hours ago", type: "cancelled" },
    { action: "New doctor registration: Dr. Emily Brown", time: "3 hours ago", type: "new_doctor" },
  ];

  const activityColors = {
    booking: "bg-green-500",
    completed: "bg-blue-500",
    update: "bg-amber-500",
    cancelled: "bg-red-500",
    new_doctor: "bg-purple-500",
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-heading font-bold text-slate-900">Admin Dashboard</h1>
      <p className="text-slate-500">Overview of your MediBook platform</p>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-36 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Users</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalUsers || 124}</p>
                <p className="text-xs text-green-600 mt-1">↑ +12 this week</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Active Doctors</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.activeDoctors || 28}</p>
                <p className="text-xs text-green-600 mt-1">↑ +3 this month</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
                <Stethoscope className="h-5 w-5 text-brand-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Total Appointments</p>
                <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.totalAppointments || 1523}</p>
                <p className="text-xs text-green-600 mt-1">↑ 18% vs last month</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
                <Calendar className="h-5 w-5 text-amber-600" />
              </div>
            </div>
          </Card>

          <Card className="p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">Revenue</p>
                <p className="text-3xl font-bold text-brand-600 mt-1">${stats?.revenue || 48500}</p>
                <p className="text-xs text-green-600 mt-1">↑ +22% vs last month</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
            </div>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Appointment Activity</h3>
          <div className="space-y-4">
            {recentActivity.map((a: any, i: number) => (
              <div key={i} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${activityColors[a.type as keyof typeof activityColors]} text-white text-xs`}>
                  {a.type === "booking" && "📅"}
                  {a.type === "completed" && "✅"}
                  {a.type === "update" && "✏️"}
                  {a.type === "cancelled" && "❌"}
                  {a.type === "new_doctor" && "👨‍⚕️"}
                </div>
                <p className="text-sm text-slate-700 flex-1">{a.action}</p>
                <p className="text-xs text-slate-400">{a.time}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Button className="w-full justify-start" variant="outline" onClick={() => {}}>
              <Users className="h-4 w-4 mr-2" /> Manage Users
            </Button>
            <Button className="w-full justify-start" variant="outline" onClick={() => {}}>
              <Stethoscope className="h-4 w-4 mr-2" /> Manage Doctors
            </Button>
            <Button className="w-full justify-start" variant="outline" onClick={() => {}}>
              <Calendar className="h-4 w-4 mr-2" /> Appointments
            </Button>
            <Button className="w-full justify-start" variant="outline" onClick={() => {}}>
              <FileText className="h-4 w-4 mr-2" /> Specialties
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}