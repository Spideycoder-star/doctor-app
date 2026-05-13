import { cn } from '@/lib/utils';
import { formatDate, formatTime, getStatusColor } from '@/lib/utils';
import { Calendar, Clock, MapPin, User, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface AppointmentCardProps {
  appointment: any;
  onView?: (id: string) => void;
  onCancel?: (id: string) => void;
  onReschedule?: (id: string) => void;
  compact?: boolean;
}

export function AppointmentCard({ appointment, onView, onCancel, onReschedule, compact }: AppointmentCardProps) {
  const statusColor = getStatusColor(appointment.status);
  const isUpcoming = ['pending', 'confirmed', 'in_progress'].includes(appointment.status);

  if (compact) {
    return (
      <div className={cn('flex items-center justify-between p-4 rounded-xl border',
        isUpcoming ? 'bg-white border-slate-200' : 'bg-slate-50 border-slate-100'
      )}>
        <div className="flex items-center gap-4">
          <div className={cn('w-10 h-10 rounded-full flex items-center justify-center',
            isUpcoming ? 'bg-brand-100 text-brand-600' : 'bg-slate-200 text-slate-500'
          )}>
            <Calendar className="h-4 w-4" />
          </div>
          <div>
            <p className="font-medium text-slate-900">{appointment.doctor?.profile?.full_name || 'Dr.'}</p>
            <p className="text-sm text-slate-500">
              {formatDate(appointment.scheduled_date)} at {formatTime(appointment.scheduled_time)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={isUpcoming ? 'success' : appointment.status === 'cancelled' ? 'destructive' : 'secondary'}>
            {appointment.status === "in_progress" ? "In Progress" : appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
          </Badge>
          {onView && <Button variant="ghost" size="sm" onClick={() => onView(appointment.id)}>View</Button>}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('rounded-xl border p-5 transition-all',
      isUpcoming ? 'bg-white border-slate-200 hover:shadow-md' : 'bg-slate-50 border-slate-100'
    )}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className={cn('w-12 h-12 rounded-full flex items-center justify-center',
            isUpcoming ? 'bg-brand-100 text-brand-600' : 'bg-slate-200 text-slate-500'
          )}>
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">{appointment.doctor?.profile?.full_name || 'Dr.'}</h3>
            <p className="text-sm text-slate-500">{appointment.doctor?.specialty?.name || 'General'}</p>
          </div>
        </div>
        <Badge variant={isUpcoming ? 'success' : appointment.status === 'cancelled' ? 'destructive' : 'secondary'}>
          {appointment.status === "in_progress" ? "In Progress" : appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <Calendar className="h-4 w-4" />
          <span>{formatDate(appointment.scheduled_date)}</span>
        </div>
        <div className="flex items-center gap-2 text-slate-600">
          <Clock className="h-4 w-4" />
          <span>{formatTime(appointment.scheduled_time)} ({appointment.duration_minutes} min)</span>
        </div>
        {appointment.mode === 'video' && (
          <div className="flex items-center gap-2 text-blue-600">
            <AlertTriangle className="h-4 w-4" />
            <span>Video Consultation</span>
          </div>
        )}
        {appointment.mode === 'clinic' && appointment.doctor?.clinic_name && (
          <div className="flex items-center gap-2 text-slate-600">
            <MapPin className="h-4 w-4" />
            <span>{appointment.doctor.clinic_name}</span>
          </div>
        )}
      </div>

      {appointment.patient_notes && (
        <p className="mt-3 text-sm text-slate-500 bg-slate-50 p-3 rounded-lg">
          📝 {appointment.patient_notes}
        </p>
      )}

      {isUpcoming && (
        <div className="mt-4 flex gap-2">
          {onCancel && appointment.status === 'pending' && (
            <Button variant="destructive" size="sm" onClick={() => onCancel(appointment.id)}>
              Cancel
            </Button>
          )}
          {onReschedule && appointment.status === 'confirmed' && (
            <Button variant="outline" size="sm" onClick={() => onReschedule(appointment.id)}>
              Reschedule
            </Button>
          )}
          {onView && <Button variant="outline" size="sm" onClick={() => onView(appointment.id)}>View Details</Button>}
        </div>
      )}
    </div>
  );
}