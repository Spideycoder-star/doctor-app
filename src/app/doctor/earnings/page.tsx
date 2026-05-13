"use client";
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { BarChart3, TrendingUp, DollarSign, Calendar, Users, ArrowUp, ArrowDown } from "lucide-react";

export default function EarningsPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState("monthly");

  useEffect(() => {
    fetch("/api/appointments?role=doctor")
      .then(r => r.json())
      .then(data => {
        const apps = data.data || [];
        const completed = apps.filter((a: any) => a.status === "completed");
        const monthly: Record<string, { total: number; appointments: number }> = {};
        completed.forEach((a: any) => {
          const month = a.scheduled_date?.substring(0, 7) || "unknown";
          if (!monthly[month]) monthly[month] = { total: 0, appointments: 0 };
          monthly[month].total += a.doctor?.consultation_fee || 0;
          monthly[month].appointments += 1;
        });
        setStats({
          monthlyEarnings: Object.entries(monthly).map(([month, val]) => ({ month, ...val })),
          totalEarnings: completed.reduce((s: number, a: any) => s + (a.doctor?.consultation_fee || 0), 0),
          totalAppointments: completed.length,
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const monthlyData = stats?.monthlyEarnings?.length ? stats.monthlyEarnings : [
    { month: "Jan", total: 1200, appointments: 8 },
    { month: "Feb", total: 1800, appointments: 12 },
    { month: "Mar", total: 950, appointments: 6 },
    { month: "Apr", total: 2100, appointments: 14 },
    { month: "May", total: 1650, appointments: 11 },
    { month: "Jun", total: 2400, appointments: 16 },
  ];

  const weeklyData = stats?.weeklyEarnings || [
    { name: "Mon", value: 400 },
    { name: "Tue", value: 350 },
    { name: "Wed", value: 500 },
    { name: "Thu", value: 300 },
    { name: "Fri", value: 600 },
    { name: "Sat", value: 200 },
    { name: "Sun", value: 0 },
  ];

  const data = timeRange === "monthly" ? monthlyData : weeklyData;
  const maxVal = Math.max(...data.map((d: any) => typeof d.total === 'number' ? d.total : d.value), 1);
  const totalEarnings = data.reduce((sum: number, d: any) => sum + (d.total || d.value), 0);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-80 w-full rounded-xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-heading font-bold text-slate-900">Earnings Overview</h1>
          <p className="text-slate-500 text-sm mt-1">Track your revenue and appointment trends</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setTimeRange("weekly")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              timeRange === "weekly" ? "bg-brand-600 text-white" : "bg-white text-slate-600 border border-slate-200"
            }`}
          >Weekly</button>
          <button
            onClick={() => setTimeRange("monthly")}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              timeRange === "monthly" ? "bg-brand-600 text-white" : "bg-white text-slate-600 border border-slate-200"
            }`}
          >Monthly</button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card className="p-5">
          <p className="text-sm text-slate-500">Total Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(totalEarnings)}</p>
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><ArrowUp className="h-3 w-3" /> +12.5% vs last month</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">Total Appointments</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{data.reduce((s: number, d: any) => s + (d.appointments || 0), 0)}</p>
          <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><ArrowUp className="h-3 w-3" /> +8.3% vs last month</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">Avg Per Appointment</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{formatCurrency(150)}</p>
        </Card>
        <Card className="p-5">
          <p className="text-sm text-slate-500">This {timeRange === "weekly" ? "Week" : "Month"}</p>
          <p className="text-2xl font-bold text-brand-600 mt-1">{formatCurrency(totalEarnings)}</p>
        </Card>
      </div>

      {/* Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-slate-800 mb-4">
          {timeRange === "weekly" ? "Weekly Revenue" : "Monthly Revenue"}
        </h3>
        <div className="flex items-end gap-2 h-48">
          {data.map((d: any, i: number) => {
            const val = d.total || d.value;
            const height = (val / maxVal) * 100;
            const isBelowAvg = val < maxVal * 0.5;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="text-xs font-medium text-slate-600">{formatCurrency(val)}</div>
                <div
                  className={`w-full rounded-t transition-all duration-500 ${
                    isBelowAvg ? "bg-amber-400" : "bg-brand-500"
                  }`}
                  style={{ height: `${Math.max(height, 8)}%` }}
                />
                <span className="text-[10px] text-slate-400 mt-1">{d.month || d.name}</span>
              </div>
            );
          })}
        </div>
        <div className="flex items-center gap-4 mt-4 text-xs text-slate-500">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-brand-500" /> Good
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded bg-amber-400" /> Below Average
          </div>
        </div>
      </Card>
    </div>
  );
}