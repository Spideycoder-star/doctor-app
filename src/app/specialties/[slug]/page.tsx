"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { Stethoscope, MapPin, Star, Users, Shield, Clock, Calendar, ArrowLeft } from "lucide-react";

export default function SpecialtyPage() {
  const router = useRouter();
  const params = useParams();
  const [specialty, setSpecialty] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/specialties").then(r => r.json()),
      fetch("/api/doctors").then(r => r.json()),
    ]).then(([specRes, docRes]) => {
      const slug = params.slug as string;
      const spec = (specRes.data || []).find((s: any) => s.slug === slug);
      setSpecialty(spec || null);
      setDoctors((docRes.data || []).filter((d: any) => d.specialty?.slug === slug));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [params.slug]);

  if (loading) return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-4">
      <Skeleton className="h-48 w-full rounded-2xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1,2,3].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
      </div>
    </div>
  );

  if (!specialty) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500 text-xl">Specialty not found</p>
        <Button onClick={() => router.push("/doctors")} className="mt-4">Back to Doctors</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-brand-600 mb-6 transition-colors">
        <ArrowLeft className="h-5 w-5" /> Back
      </button>

      {/* Specialty Header */}
      <Card className="p-8 mb-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-3xl" style={{ backgroundColor: specialty.color + '15', color: specialty.color }}>
            {specialty.icon}
          </div>
          <div>
            <h1 className="text-3xl font-heading font-bold text-slate-900">{specialty.name}</h1>
            <p className="text-slate-500 mt-1 text-lg">{specialty.description}</p>
          </div>
        </div>
      </Card>

      {/* Description */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="p-5 text-center">
          <Shield className="h-6 w-6 text-brand-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">Verified Specialists</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{doctors.length}</p>
        </Card>
        <Card className="p-5 text-center">
          <Clock className="h-6 w-6 text-green-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">Real-time Availability</p>
          <p className="text-xl font-bold text-slate-900 mt-1">Instant</p>
        </Card>
        <Card className="p-5 text-center">
          <Calendar className="h-6 w-6 text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-medium text-slate-700">Book Instantly</p>
          <p className="text-xl font-bold text-slate-900 mt-1">5-min Hold</p>
        </Card>
      </div>

      {/* Doctors */}
      <h2 className="text-2xl font-heading font-bold text-slate-900 mb-6">Available {specialty.name} Specialists</h2>
      {doctors.length === 0 ? (
        <Card className="p-12 text-center">
          <Stethoscope className="h-16 w-16 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-lg">No specialists found in this category yet</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map(doctor => (
            <div key={doctor.id} onClick={() => router.push(`/doctors/${doctor.id}`)} className="cursor-pointer">
              <Card className="p-5 hover:shadow-md hover:-translate-y-0.5 hover:border-brand-300 transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-700 flex-shrink-0">
                    {(doctor.profile?.full_name || "D")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-slate-900">{doctor.profile?.full_name}</h3>
                    <div className="flex items-center gap-2 mt-1 text-sm text-slate-500">
                      <Star className="h-4 w-4 text-amber-400 fill-current" />
                      <span>{doctor.avg_rating || "N/A"} ({doctor.total_reviews || 0})</span>
                      <span>·</span>
                      <span>{doctor.total_patients_seen || 0} patients</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-sm text-slate-500">
                    <MapPin className="h-4 w-4" />
                    <span className="truncate max-w-[140px]">{doctor.clinic_name || "Clinic not set"}</span>
                  </div>
                  <Badge variant={doctor.is_available ? "success" : "secondary"}>
                    {doctor.is_available ? "Available" : "Offline"}
                  </Badge>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-bold text-brand-600">{formatCurrency(doctor.consultation_fee)}</span>
                  <Button size="sm">Book Now →</Button>
                </div>
              </Card>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}