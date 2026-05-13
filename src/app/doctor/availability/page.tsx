"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Calendar, Clock, Save, Sun, Moon, Coffee } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AvailabilityPage() {
  const [availabilities, setAvailabilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slotsVisible, setSlotsVisible] = useState<Record<number, boolean>>({});

  useEffect(() => {
    fetch("/api/availability")
      .then(r => r.json())
      .then(data => {
        setAvailabilities(data.data || []);
        const vis: Record<number, boolean> = {};
        (data.data || []).forEach((a: any) => { vis[a.day_of_week] = true; });
        setSlotsVisible(vis);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const updateAvailability = async (day: number, field: string, value: any) => {
    setAvailabilities(prev =>
      prev.map(a => a.day_of_week === day ? { ...a, [field]: value } : a)
    );
  };

  const saveAvailability = async () => {
    setSaving(true);
    await fetch("/api/availability", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ availabilities }),
    });
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64 rounded-lg" />
        {[1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-heading font-bold text-slate-900">Set Availability</h1>
          <p className="text-slate-500 text-sm mt-1">Define your working hours for each day</p>
        </div>
        <Button onClick={saveAvailability} disabled={saving}>
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save Schedule"}
        </Button>
      </div>

      <div className="space-y-4">
        {DAYS.map((day, i) => {
          const avail = availabilities.find(a => a.day_of_week === i);
          const isEnabled = slotsVisible[i] ?? !!avail;
          const startTime = avail?.start_time || "09:00";
          const endTime = avail?.end_time || "17:00";
          const breakStart = avail?.break_start || "12:00";
          const breakEnd = avail?.break_end || "13:00";
          const slotDuration = avail?.slot_duration || 30;
          const isWeekend = i === 0 || i === 6;

          return (
            <div key={i} className={cn(
              "rounded-xl border overflow-hidden transition-all",
              isEnabled ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50"
            )}>
              <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
                <div className="flex items-center gap-3">
                  {isWeekend ? <Coffee className="h-5 w-5 text-amber-500" /> : <Calendar className="h-5 w-5 text-brand-500" />}
                  <span className="font-semibold text-slate-800">{day}</span>
                  {isWeekend && <Badge variant="secondary">Weekend</Badge>}
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={e => {
                      setSlotsVisible(prev => ({ ...prev, [i]: e.target.checked }));
                      if (avail) updateAvailability(i, "is_active", e.target.checked);
                    }}
                    className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-sm text-slate-600">{isEnabled ? "Open" : "Closed"}</span>
                </label>
              </div>

              {isEnabled && (
                <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="text-xs text-slate-500 font-medium mb-1 block">Start Time</label>
                    <input
                      type="time"
                      defaultValue={startTime}
                      onChange={e => updateAvailability(i, "start_time", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium mb-1 block">End Time</label>
                    <input
                      type="time"
                      defaultValue={endTime}
                      onChange={e => updateAvailability(i, "end_time", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium mb-1 block">Slot Duration</label>
                    <select
                      defaultValue={slotDuration}
                      onChange={e => updateAvailability(i, "slot_duration", Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    >
                      {[15, 30, 45, 60].map(d => (
                        <option key={d} value={d}>{d} min</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium mb-1 block">Break Start</label>
                    <input
                      type="time"
                      defaultValue={breakStart}
                      onChange={e => updateAvailability(i, "break_start", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 font-medium mb-1 block">Break End</label>
                    <input
                      type="time"
                      defaultValue={breakEnd}
                      onChange={e => updateAvailability(i, "break_end", e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none"
                    />
                  </div>
                  <div className="flex items-end h-full pb-0.5">
                    <p className="text-xs text-slate-500">
                      {startTime} – {endTime} · {slotDuration} min slots
                      {breakStart && breakEnd && ` · Break ${breakStart} – ${breakEnd}`}
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}

      <div className="mt-6 flex justify-end">
        <Button onClick={saveAvailability} disabled={saving} size="lg">
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save All Changes"}
        </Button>
      </div>
    </div>
    </div>
  );
}