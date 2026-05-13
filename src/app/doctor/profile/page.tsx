"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Save, Stethoscope, User, Mail, Phone, GraduationCap, Hospital, Award, FileText } from "lucide-react";

export default function DoctorProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    medical_registration_number: "",
    qualification: "",
    experience_years: 0,
    bio: "",
    consultation_fee: 0,
    clinic_name: "",
    clinic_address: "",
    education: "",
    awards: "",
    specialty_id: "",
  });

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then(r => r.json()),
      fetch("/api/doctors").then(r => r.json()),
    ]).then(([profileRes, doctorsRes]) => {
      const doctors = doctorsRes.data || [];
      const doctor = doctors.find((d: any) => d.profile?.id === profileRes.data?.id);
      if (doctor) setForm(prev => ({ ...prev, ...doctor }));
      else if (profileRes.data) setForm(prev => ({ ...prev, ...profileRes.data }));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await fetch("/api/doctor/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-96 w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-heading font-bold text-slate-900 mb-2">Doctor Profile</h1>
      <p className="text-slate-500 text-sm mb-8">Complete your profile to start receiving appointments</p>

      <Card className="p-6 mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center text-2xl font-bold text-brand-700">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Dr. Profile</h3>
            <p className="text-sm text-slate-500">Complete all fields to get verified</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Medical Registration Number *</label>
            <Input
              placeholder="e.g., MED-2020-001"
              value={form.medical_registration_number}
              onChange={e => setForm({ ...form, medical_registration_number: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Qualification *</label>
              <Input placeholder="e.g., MD, FACC" value={form.qualification} onChange={e => setForm({ ...form, qualification: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Specialization *</label>
              <Select
                value={form.specialty_id}
                onChange={v => setForm({ ...form, specialty_id: v })}
                options={[
                  { value: "", label: "Select..." },
                  { value: "general-physician", label: "General Physician" },
                  { value: "cardiology", label: "Cardiology" },
                  { value: "dermatology", label: "Dermatology" },
                  { value: "neurology", label: "Neurology" },
                  { value: "orthopedics", label: "Orthopedics" },
                  { value: "pediatrics", label: "Pediatrics" },
                  { value: "gynecology", label: "Gynecology" },
                  { value: "dentistry", label: "Dentistry" },
                  { value: "psychiatry", label: "Psychiatry" },
                  { value: "ophthalmology", label: "Ophthalmology" },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Experience (years)</label>
              <Input type="number" placeholder="12" value={form.experience_years || ""} onChange={e => setForm({ ...form, experience_years: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700 mb-1 block">Consultation Fee ($)</label>
              <Input type="number" placeholder="150" value={form.consultation_fee || ""} onChange={e => setForm({ ...form, consultation_fee: Number(e.target.value) })} />
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Education</label>
            <Input placeholder="Harvard Medical School, MD" value={form.education} onChange={e => setForm({ ...form, education: e.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Awards & Achievements</label>
            <Input placeholder="American Heart Association Fellow, etc." value={form.awards} onChange={e => setForm({ ...form, awards: e.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Bio</label>
            <textarea
              rows={4}
              placeholder="Tell patients about yourself..."
              value={form.bio}
              onChange={e => setForm({ ...form, bio: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-brand-500/20 focus:border-brand-500 outline-none resize-none"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Clinic Name</label>
            <Input placeholder="MedCentral Hospital Cardiology" value={form.clinic_name} onChange={e => setForm({ ...form, clinic_name: e.target.value })} />
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700 mb-1 block">Clinic Address</label>
            <Input placeholder="123 Health Street, Suite 301, New York" value={form.clinic_address} onChange={e => setForm({ ...form, clinic_address: e.target.value })} />
          </div>
        </div>

        <div className="mt-6">
          <Button onClick={handleSave} disabled={saving} className="w-full sm:w-auto">
            <Save className="h-4 w-4 mr-2" /> {saving ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </Card>
    </div>
  );
}