"use client";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, formatTime, formatCurrency } from "@/lib/utils";
import { FileText, Stethoscope, Clock, AlertCircle, Calendar } from "lucide-react";

export default function RecordsPage() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/medical-records")
      .then(r => r.json())
      .then(data => { setRecords(data.data || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-2xl font-heading font-bold text-slate-900">Medical Records</h2>
          <p className="text-slate-500 text-sm mt-1">Your consultation history and prescriptions</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-48 w-full rounded-xl" />)}
        </div>
      ) : records.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-16 w-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-700 mb-2">No Records Found</h3>
          <p className="text-slate-500 mb-4">Your medical records will appear here after consultations.</p>
          <Button onClick={() => window.location.href = "/dashboard/book"}>Book an Appointment</Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {records.map((record: any) => (
            <Card key={record.id} className="p-5 hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center">
                  <FileText className="h-4 w-4 text-brand-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-900">Dr. {record.doctor?.full_name || record.doctor?.profile?.full_name}</h3>
                  <p className="text-sm text-slate-500">Medical Record</p>
                </div>
                <Badge>{formatDate(record.appointment?.scheduled_date || "")}</Badge>
              </div>

              {record.diagnosis && (
                <div className="mb-3">
                  <p className="text-xs text-slate-500 uppercase font-medium tracking-wide">Diagnosis</p>
                  <p className="text-sm text-slate-700 bg-slate-50 p-2 rounded mt-1">{record.diagnosis}</p>
                </div>
              )}

              {record.symptoms && (
                <div className="mb-3">
                  <p className="text-xs text-slate-500 uppercase font-medium tracking-wide">Symptoms</p>
                  <p className="text-sm text-slate-600">{record.symptoms}</p>
                </div>
              )}

              {record.follow_up_date && (
                <div className="mt-3 flex items-center gap-2 text-sm text-blue-600 bg-blue-50 p-2 rounded-lg">
                  <Calendar className="h-4 w-4" />
                  Follow-up: {formatDate(record.follow_up_date)}
                </div>
              )}

              {record.prescription && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500 uppercase font-medium tracking-wide mb-2">Prescription</p>
                  <div className="flex flex-wrap gap-2">
                    {record.prescription?.items?.map((item: any, i: number) => (
                      <span key={i} className="inline-flex items-center gap-1 bg-green-50 text-green-700 px-2 py-1 rounded text-xs">
                        💊 {item.medication_name} — {item.dosage}, {item.frequency}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}