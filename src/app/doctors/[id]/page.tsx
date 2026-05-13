"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { MapPin, Clock, Users, Star, Calendar, Phone, MessageCircle, ChevronLeft } from "lucide-react";
import { DoctorDetail } from "@/components/public/doctor-detail";

export default function DoctorPage() {
  const router = useRouter();
  const params = useParams();
  const [doctor, setDoctor] = useState<any>(null);
  const [availabilities, setAvailabilities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
    fetch(`/api/doctors/${params.id}`)
      .then(r => r.json())
      .then(data => { setDoctor(data.data); setAvailabilities(data.availabilities || []); setLoading(false); })
      .catch(() => setLoading(false));
    fetch(`/api/reviews?doctorId=${params.id}`)
      .then(r => r.json())
      .then(data => setReviews(data.data || []))
      .catch(() => {});
  }, [params.id]);

const handleBook = (doctorId: string) => {
     router.push(`/dashboard/book?doctor=${doctorId}`);
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Skeleton className="h-64 w-full rounded-2xl mb-6" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Clock className="h-16 w-16 text-slate-300 mx-auto mb-4" />
        <h2 className="text-2xl font-heading font-bold text-slate-700">Doctor not found</h2>
        <Button onClick={() => router.push("/doctors")} variant="outline" className="mt-4">Back to Doctors</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-slate-500 hover:text-brand-600 mb-6 transition-colors">
        <ChevronLeft className="h-5 w-5" /> Back to Doctors
      </button>

      {/* Doctor Detail */}
      <DoctorDetail doctor={doctor} onBook={handleBook} availabilities={availabilities} />

      {/* Reviews */}
      <div className="mt-10">
        <h3 className="text-xl font-heading font-bold text-slate-900 mb-6">
          Reviews ({reviews.length})
        </h3>
        {reviews.length === 0 ? (
          <p className="text-slate-500 text-center py-8">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review: any) => (
              <Card key={review.id} className="p-5">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-9 h-9 rounded-full bg-brand-100 flex items-center justify-center text-sm font-bold text-brand-700">
                    {(review.patient?.full_name || "P")[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 text-sm">{review.patient?.full_name || "Anonymous"}</p>
                    <p className="text-xs text-slate-500">{formatDate(review.created_at)}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-2">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star key={i} className={`h-4 w-4 ${i <= review.rating ? "text-amber-400 fill-current" : "text-slate-300"}`} />
                  ))}
                </div>
                {review.comment && <p className="text-sm text-slate-600">{review.comment}</p>}
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}