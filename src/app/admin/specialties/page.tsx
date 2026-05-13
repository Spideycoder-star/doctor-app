"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, Edit, Save, X } from "lucide-react";

export default function AdminSpecialtiesPage() {
  const [specialties, setSpecialties] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<string | null>(null);
  const [newSpecialty, setNewSpecialty] = useState({ name: "", slug: "", description: "", icon: "stethoscope", color: "#2563eb" });

  useEffect(() => {
    fetch("/api/admin/specialties")
      .then(r => r.json())
      .then(data => { setSpecialties(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleAdd = async () => {
    const res = await fetch("/api/admin/specialties", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newSpecialty),
    });
    if (res.ok) {
      const created = await res.json();
      setSpecialties(prev => [...prev, created.data]);
      setNewSpecialty({ name: "", slug: "", description: "", icon: "stethoscope", color: "#2563eb" });
    }
  };

  const handleSave = async (id: string) => {
    const spec = specialties.find(s => s.id === id);
    await fetch(`/api/admin/specialties/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: spec?.name, description: spec?.description, color: spec?.color }),
    });
    setEditing(null);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this specialty?")) return;
    await fetch(`/api/admin/specialties/${id}`, { method: "DELETE" });
    setSpecialties(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">Manage Specialties</h2>
          <p className="text-slate-500 text-sm mt-1">Add, edit, or remove medical specialties</p>
        </div>
      </div>

      {/* Add New */}
      <Card className="p-4 mb-6 bg-slate-50">
        <h3 className="text-sm font-semibold text-slate-700 mb-3">Add New Specialty</h3>
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-slate-500">Name</label>
            <Input placeholder="Cardiology" value={newSpecialty.name} onChange={e => setNewSpecialty({...newSpecialty, name: e.target.value, slug: e.target.value.toLowerCase().replace(/\s+/g, '-')})} />
          </div>
          <div className="flex-1 min-w-[200px]">
            <label className="text-xs text-slate-500">Description</label>
            <Input placeholder="Heart and cardiovascular health" value={newSpecialty.description} onChange={e => setNewSpecialty({...newSpecialty, description: e.target.value})} />
          </div>
          <div className="w-24">
            <label className="text-xs text-slate-500">Color</label>
            <input type="color" defaultValue="#2563eb" onChange={e => setNewSpecialty({...newSpecialty, color: e.target.value})} className="w-full h-9 rounded-lg border border-slate-300 p-1" />
          </div>
          <Button onClick={handleAdd}>Add</Button>
        </div>
      </Card>

      {/* List */}
      {loading ? (
        <div className="space-y-3">{[1,2,3,4].map(i => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
      ) : (
        <div className="space-y-3">
          {specialties.map(spec => (
            <Card key={spec.id} className="p-4 flex items-center gap-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold" style={{ backgroundColor: spec.color + '20', color: spec.color }}>
                {editing === spec.id ? (
                  <input value={spec.color} onChange={e => setSpecialties(prev => prev.map(s => s.id === spec.id ? { ...s, color: e.target.value } : s))} type="color" className="w-8 h-8 p-0 border-none cursor-pointer" />
                ) : (
                  spec.icon
                )}
              </div>
              {editing === spec.id ? (
                <Input value={spec.name} onChange={e => setSpecialties(prev => prev.map(s => s.id === spec.id ? { ...s, name: e.target.value } : s))} className="flex-1" />
              ) : (
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-900">{spec.name}</p>
                  <p className="text-sm text-slate-500">slug: {spec.slug}</p>
                </div>
              )}
              <Badge variant="secondary">{spec.is_active ? "Active" : "Inactive"}</Badge>
              <div className="flex gap-1">
                {editing === spec.id ? (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => handleSave(spec.id)}><Save className="h-4 w-4 text-green-500" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(null)}><X className="h-4 w-4 text-slate-500" /></Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={() => setEditing(spec.id)}><Edit className="h-4 w-4 text-blue-500" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(spec.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
                  </>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}