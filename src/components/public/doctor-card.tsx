import { cn } from '@/lib/utils';
import { Clock, MapPin, Users, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency } from '@/lib/utils';

interface DoctorCardProps {
  doctor: any;
  onBook?: (id: string) => void;
  onView?: (id: string) => void;
}

export function DoctorCard({ doctor, onBook, onView }: DoctorCardProps) {
  return (
    <div className={cn(
      'bg-white border border-slate-200 rounded-xl p-5 transition-all duration-200',
      'hover:shadow-lg hover:-translate-y-1 hover:border-brand-300 cursor-pointer group'
    )}>
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-full bg-brand-100 flex items-center justify-center text-2xl font-bold text-brand-700 flex-shrink-0">
          {(doctor?.profile?.full_name || 'D')[0]}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-slate-900 text-lg">{doctor?.profile?.full_name}</h3>
          <p className="text-sm text-slate-500">{doctor?.specialty?.name || 'General Physician'}</p>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1 text-sm">
              <Star className="h-4 w-4 text-amber-400 fill-current" />
              <span className="font-medium">{doctor?.avg_rating || 'N/A'}</span>
              <span className="text-slate-400">({doctor?.total_reviews || 0})</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <Users className="h-4 w-4" />
              <span>{doctor?.total_patients_seen || 0} patients</span>
            </div>
            <div className="flex items-center gap-1 text-sm text-slate-500">
              <Clock className="h-4 w-4" />
              <span>{doctor?.experience_years || 0} yrs exp</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-1 text-sm text-slate-500">
          <MapPin className="h-4 w-4" />
          <span className="truncate max-w-[200px]">{doctor?.clinic_name || 'Clinic not set'}</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={doctor?.is_available ? 'success' : 'secondary'}>
            {doctor?.is_available ? 'Available' : 'Offline'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); onView?.(doctor?.id); }}
          >
            View Profile
          </Button>
          <Button
            size="sm"
            onClick={(e) => { e.stopPropagation(); onBook?.(doctor?.id); }}
          >
            Book Now
          </Button>
        </div>
      </div>
    </div>
  );
}