"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { Users, Calendar, Clock, Stethoscope, Search, Filter } from "lucide-react";

export default function PatientsPage() {
  const [patients, setPatients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/appointments?role=doctor")
      .then(r => r.json())
      .then(data => {
        const apps = data.data || [];
        const uniquePatients = Array.from(new Map(apps.map((a: any) => [a.patient?.id, a.patient])).values()).filter(Boolean);
        setPatients(uniquePatients);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = patients.filter(p =>
    !search || p.full_name?.toLowerCase().includes(search.toLowerCase()) || p.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">My Patients</h2>
          <p className="text-slate-500 text-sm mt-1">Patients you've seen</p>
        </div>
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text" placeholder="Search patients..."
            value={search} onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none w-64"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1,2,3,4,5].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Users className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">No patients found</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((patient: any) => (
            <Card key={patient.id} className="p-4 flex items-center gap-4 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-700 flex-shrink-0">
                {(patient.full_name || "?")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900">{patient.full_name}</p>
                <p className="text-sm text-slate-500">{patient.email}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <Badge>Patient</Badge>
                <p className="text-xs text-slate-400 mt-1">{patient.phone || "No phone"}</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}