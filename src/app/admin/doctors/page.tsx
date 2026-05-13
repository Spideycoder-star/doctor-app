"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { Stethoscope, Search, Shield, CheckCircle, XCircle, Mail, Star } from "lucide-react";

export default function AdminDoctorsPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/admin/doctors")
      .then(r => r.json())
      .then(data => { setDoctors(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleVerify = async (id: string, current: boolean) => {
    await fetch(`/api/admin/doctors/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_verified: !current }),
    });
    setDoctors(prev => prev.map(d => d.id === id ? { ...d, is_verified: !current } : d));
  };

  const filtered = doctors.filter(d =>
    !search || d.profile?.full_name?.toLowerCase().includes(search.toLowerCase()) || d.specialty?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">Manage Doctors</h2>
          <p className="text-slate-500 text-sm mt-1">Verify, manage, and monitor doctor profiles</p>
        </div>
        <div className="relative">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="text" placeholder="Search doctors..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-brand-500/20 focus:border-brand-500 outline-none w-64" />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-28 w-full rounded-xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(doctor => (
            <Card key={doctor.id} className="p-4 flex items-center gap-4 hover:shadow-sm transition-shadow">
              <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center font-bold text-brand-700 flex-shrink-0">
                {(doctor.profile?.full_name || "D")[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-slate-900">{doctor.profile?.full_name}</p>
                <p className="text-sm text-slate-500">{doctor.specialty?.name} · {doctor.qualification}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-sm text-slate-500">{formatCurrency(doctor.consultation_fee)}</span>
                <Badge variant={doctor.is_verified ? "success" : "secondary"}>
                  {doctor.is_verified ? "Verified" : "Pending"}
                </Badge>
                <Button
                  variant="ghost" size="sm"
                  onClick={() => handleVerify(doctor.id, doctor.is_verified)}
                  title={doctor.is_verified ? "Unverify" : "Verify"}
                >
                  {doctor.is_verified ? <XCircle className="h-4 w-4 text-red-500" /> : <CheckCircle className="h-4 w-4 text-green-500" />}
                </Button>
              </div>
            </Card>
          ))}
          {filtered.length === 0 && (
            <Card className="p-8 text-center"><Stethoscope className="h-12 w-12 text-slate-300 mx-auto mb-2" /><p className="text-slate-500">No doctors found</p></Card>
          )}
        </div>
      )}
    </div>
  );
}