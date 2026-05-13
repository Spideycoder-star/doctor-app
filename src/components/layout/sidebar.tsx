'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Menu, X, Stethoscope, Calendar, ClipboardList, Settings, Users, BarChart3, FileText, Clock, CheckCircle } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  profile: any;
  role: string;
}

const patientLinks = [
  { icon: Calendar, label: 'My Appointments', href: '/dashboard/appointments' },
  { icon: ClipboardList, label: 'Book Appointment', href: '/dashboard/book' },
  { icon: FileText, label: 'Medical Records', href: '/dashboard/records' },
  { icon: Users, label: 'My Profile', href: '/dashboard/profile' },
  { icon: Settings, label: 'Settings', href: '/dashboard/settings' },
];

const doctorLinks = [
  { icon: Calendar, label: 'Today\'s Queue', href: '/doctor/dashboard' },
  { icon: ClipboardList, label: 'Appointments', href: '/doctor/appointments' },
  { icon: Clock, label: 'Availability', href: '/doctor/availability' },
  { icon: Users, label: 'My Patients', href: '/doctor/patients' },
  { icon: BarChart3, label: 'Earnings', href: '/doctor/earnings' },
  { icon: FileText, label: 'My Profile', href: '/doctor/profile' },
];

const adminLinks = [
  { icon: BarChart3, label: 'Dashboard', href: '/admin/dashboard' },
  { icon: Users, label: 'Users', href: '/admin/users' },
  { icon: Stethoscope, label: 'Doctors', href: '/admin/doctors' },
  { icon: Calendar, label: 'Appointments', href: '/admin/appointments' },
  { icon: FileText, label: 'Specialties', href: '/admin/specialties' },
  { icon: Settings, label: 'Settings', href: '/admin/settings' },
];

export function Sidebar({ profile, role }: SidebarProps) {
  const pathname = usePathname();
  const links = role === 'patient' ? patientLinks : role === 'doctor' ? doctorLinks : adminLinks;
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:w-64 lg:flex lg:flex-col lg:border-r lg:bg-white lg:z-40">
        <div className="flex items-center gap-2 px-6 h-16 border-b">
          <div className="w-8 h-8 rounded bg-brand-600 flex items-center justify-center">
            <Stethoscope className="h-4 w-4 text-white" />
          </div>
          <span className="font-heading font-bold text-lg">MediBook</span>
        </div>
        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href} className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                pathname === link.href ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              )}>
                <Icon className="h-4 w-4" /> {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t p-4">
          <div className="flex items-center gap-3 px-1">
            <div className="w-8 h-8 rounded-full bg-brand-100 flex items-center justify-center text-sm font-bold text-brand-700">
              {(profile?.full_name || 'U')[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">{profile?.full_name}</p>
              <p className="text-xs text-slate-500">{role?.charAt(0).toUpperCase() + role?.slice(1)}</p>
            </div>
          </div>
        </div>
      </aside>

      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className="sm:max-w-[70vw]">
          <div className="flex items-center gap-2 mb-6">
            <Stethoscope className="h-5 w-5 text-brand-600" />
            <span className="font-heading font-bold text-lg">MediBook</span>
          </div>
          <nav className="flex flex-col gap-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <Link key={link.href} href={link.href} onClick={() => setMobileOpen(false)}
                  className={cn('flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    pathname === link.href ? 'bg-brand-100 text-brand-700' : 'text-slate-600 hover:bg-slate-100')}
                >
                  <Icon className="h-4 w-4" /> {link.label}
                </Link>
              );
            })}
          </nav>
        </DialogContent>
      </Dialog>
    </>
  );
}