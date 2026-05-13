"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { Calendar, Clock, AlertCircle, Stethoscope, FileText, Send, MapPin, CheckCircle } from "lucide-react";

export default function ConsultationPage() {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<any>(null);
  const [symptoms, setSymptoms] = useState("");
  const [diagnosis, setDiagnosis] = useState("");
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/appointments?role=doctor&status=pending,confirmed,in_progress")
      .then(r => r.json())
      .then(data => { setAppointments(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const handleSubmit = async () => {
    if (!selectedApp) return;
    setSubmitting(true);
    try {
      // Create medical record
      await fetch("/api/medical-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appointment_id: selectedApp.id,
          symptoms,
          diagnosis,
          clinical_notes: clinicalNotes,
        }),
      });
      // Mark as completed
      await fetch(`/api/appointments/${selectedApp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
      setSelectedApp(null);
      setSymptoms("");
      setDiagnosis("");
      setClinicalNotes("");
      window.location.reload();
    } catch (e) {
      alert("Error saving consultation");
    }
    setSubmitting(false);
  };

  const pendingList = appointments.filter(a => ["pending", "confirmed", "in_progress"].includes(a.status));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Queue */}
      <div className="lg:col-span-1">
        <h3 className="text-lg font-semibold text-slate-900 mb-4">📋 Appointment Queue</h3>
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-20 w-full rounded-xl" />)}
          </div>
        ) : pendingList.length === 0 ? (
          <Card className="p-8 text-center">
            <Calendar className="h-12 w-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500">No pending appointments</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {pendingList.map((app: any) => (
              <div
                key={app.id}
                onClick={() => setSelectedApp(app)}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  selectedApp?.id === app.id ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-brand-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center">
                    <Stethoscope className="h-4 w-4 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-900">{app.patient?.full_name || "Unknown"}</p>
                    <p className="text-xs text-slate-500">{formatTime(app.scheduled_time)} · {app.mode === "video" ? "📹 Video" : "🏥 Clinic"}</p>
                  </div>
                  <Badge>{app.status === "in_progress" ? "In Progress" : "Waiting"}</Badge>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Consultation Form */}
      <div className="lg:col-span-2">
        {selectedApp ? (
          <div>
            <div className="flex items-center justify-between mb-6">
              <Button variant="outline" size="sm" onClick={() => setSelectedApp(null)}>← Back to Queue</Button>
              <Badge variant={selectedApp.mode === "video" ? "info" : "default"}>
                {selectedApp.mode === "video" ? "📹 Video Consultation" : "🏥 Clinic Visit"}
              </Badge>
            </div>

            <Card className="p-6 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center text-xl font-bold text-brand-700">
                  {(selectedApp.patient?.full_name || "?")[0]}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{selectedApp.patient?.full_name}</h3>
                  <p className="text-sm text-slate-500">{selectedApp.patient_notes || "No notes from patient"}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-xs text-slate-500">Appointment</span>
                  <p className="font-medium">{formatDate(selectedApp.scheduled_date)} at {formatTime(selectedApp.scheduled_time)}</p>
                </div>
                <div className="p-2 bg-slate-50 rounded-lg">
                  <span className="text-xs text-slate-500">Mode</span>
                  <p className="font-medium">{selectedApp.mode === "video" ? "📹 Video" : "🏥 Clinic"}</p>
                </div>
              </div>
            </Card>

            {selectedApp.status !== "completed" && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Chief Complaint / Symptoms</label>
                  <textarea
                    rows={3}
                    value={symptoms}
                    onChange={e => setSymptoms(e.target.value)}
                    placeholder="Enter patient symptoms..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Diagnosis</label>
                  <textarea
                    rows={2}
                    value={diagnosis}
                    onChange={e => setDiagnosis(e.target.value)}
                    placeholder="Enter diagnosis..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-slate-700 mb-1 block">Clinical Notes</label>
                  <textarea
                    rows={2}
                    value={clinicalNotes}
                    onChange={e => setClinicalNotes(e.target.value)}
                    placeholder="Additional notes..."
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none resize-none"
                  />
                </div>
                <Button className="w-full" size="lg" onClick={handleSubmit} loading={submitting}>
                  <CheckCircle className="h-4 w-4 mr-2" /> Complete Consultation & Save Notes
                </Button>
              </div>
            )}

            {selectedApp.status === "completed" && (
              <Card className="p-6 bg-green-50 border-green-200">
                <div className="flex items-center gap-3">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div>
                    <h3 className="font-bold text-green-800">Consultation Completed</h3>
                    <p className="text-sm text-green-700">This appointment has been marked as completed.</p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Stethoscope className="h-16 w-16 text-slate-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-700 mb-2">Select an Appointment</h3>
            <p className="text-slate-500">Click on an appointment from the queue to start consultation</p>
          </Card>
        )}
      </div>
    </div>
  );
}