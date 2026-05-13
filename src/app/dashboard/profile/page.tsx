"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import { Calendar, Clock, FileText, MapPin, Stethoscope, Users, CreditCard, Settings, Star } from "lucide-react";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ full_name: "", phone: "", address: "", city: "", state: "", zip_code: "" });

  useEffect(() => {
    // In real app, fetch from /api/profile
    // For demo, show placeholder
    setTimeout(() => {
      setProfile({ full_name: "John Doe", email: "john@example.com", phone: "+1-555-0100", address: "123 Main St", city: "New York", state: "NY", zip_code: "10001" });
      setForm({ full_name: "John Doe", phone: "+1-555-0100", address: "123 Main St", city: "New York", state: "NY", zip_code: "10001" });
      setLoading(false);
    }, 500);
  }, []);

  const handleSave = async () => {
    setLoading(true);
    // await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    setEditing(false);
    setLoading(false);
  };

  const inputClass = "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none";

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-heading font-bold text-slate-900 mb-6">My Profile</h1>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : profile ? (
        <Card className="overflow-hidden">
          {/* Top Banner */}
          <div className="bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl font-bold">
                {(profile.full_name || "U")[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold">{profile.full_name}</h2>
                <p className="text-brand-100">{profile.email}</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-slate-800">Personal Information</h3>
              <Button variant="outline" size="sm" onClick={() => setEditing(!editing)}>
                {editing ? "Cancel" : "✏️ Edit"}
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-500">Full Name</label>
                {editing ? (
                  <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className={inputClass} />
                ) : (
                  <p className="text-slate-900 font-medium p-2">{profile.full_name}</p>
                )}
              </div>
              <div>
                <label className="text-sm text-slate-500">Email</label>
                <p className="text-slate-900 font-medium p-2">{profile.email}</p>
              </div>
              <div>
                <label className="text-sm text-slate-500">Phone</label>
                {editing ? (
                  <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className={inputClass} />
                ) : (
                  <p className="text-slate-900 font-medium p-2">{profile.phone}</p>
                )}
              </div>
              <div>
                <label className="text-sm text-slate-500">City</label>
                {editing ? (
                  <input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className={inputClass} />
                ) : (
                  <p className="text-slate-900 font-medium p-2">{profile.city}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="text-sm text-slate-500">Address</label>
                {editing ? (
                  <input value={form.address} onChange={e => setForm({...form, address: e.target.value})} className={inputClass} />
                ) : (
                  <p className="text-slate-900 font-medium p-2">{profile.address}</p>
                )}
              </div>
            </div>

            {editing && (
              <div className="flex gap-3 mt-6">
                <Button onClick={handleSave} disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="border-t border-slate-100 p-6">
            <h3 className="text-lg font-semibold text-slate-800 mb-4">Account Stats</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-brand-600">12</p>
                <p className="text-xs text-slate-500">Appointments</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-green-600">10</p>
                <p className="text-xs text-slate-500">Completed</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-2xl font-bold text-amber-600">4.8</p>
                <p className="text-xs text-slate-500">Avg Rating</p>
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-12 text-center">
          <Users className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500">Profile not found. Please login again.</p>
        </Card>
      )}
    </div>
  );
}