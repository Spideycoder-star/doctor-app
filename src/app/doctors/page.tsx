"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { Stethoscope, Search, Clock, MapPin, Star, Users } from "lucide-react";

export default function SpecialtiesPage() {
  const router = useRouter();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/doctors")
      .then(r => r.json())
      .then(data => { setDoctors(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = doctors.filter(d =>
    !search || d.profile?.full_name?.toLowerCase().includes(search.toLowerCase()) || d.specialty?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">All Doctors</h2>
          <p className="text-slate-500 text-sm mt-1">Browse and book from verified specialists</p>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input type="text" placeholder="Search doctors or specialties..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9 pr-4 py-2 rounded-lg border border-slate-300 text-sm focus:ring-brand-500/20 focus:border-brand-500 outline-none w-full max-w-md" />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Stethoscope className="h-16 w-16 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No doctors found matching your search</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(doctor => (
            <div key={doctor.id} onClick={() => router.push(`/doctors/${doctor.id}`)} className="cursor-pointer">
              <Card className="p-5 hover:shadow-md hover:border-brand-300 transition-all h-full flex flex-col">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-700 flex-shrink-0">
                    {(doctor.profile?.full_name || "D")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900 text-lg truncate">{doctor.profile?.full_name}</h3>
                    <p className="text-brand-600 font-medium text-sm">{doctor.specialty?.name || "General"}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center text-sm text-slate-500">
                        <Star className="h-4 w-4 text-amber-400 fill-current mr-1" />
                        {doctor.avg_rating || "N/A"} ({doctor.total_reviews || 0})
                      </span>
                      <span className="flex items-center text-sm text-slate-500">
                        <Users className="h-4 w-4 mr-1" />
                        {doctor.total_patients_seen || 0} patients
                      </span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between flex-1">
                  <div className="flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-4 w-4" />
                    <span className="truncate max-w-[160px]">{doctor.clinic_name || "Clinic not set"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={doctor.is_available ? "success" : "secondary"}>
                      {doctor.is_available ? "Available" : "Offline"}
                    </Badge>
                    <Button size="sm">Book →</Button>
                  </div>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}