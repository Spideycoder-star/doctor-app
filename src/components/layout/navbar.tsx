'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Users, Stethoscope, Calendar, ClipboardList, Settings, LogOut, UserPlus, Shield, BarChart3, FileText, Clock, CheckCircle, Phone, MapPin, Menu, X, Sun, Moon } from 'lucide-react';

const patientLinks = [
  { icon: Calendar, label: 'My Appointments', href: '/dashboard/appointments' },
  { icon: ClipboardList, label: 'Book Appointment', href: '/dashboard/book' },
  { icon: FileText, label: 'My Records', href: '/dashboard/records' },
  { icon: UserPlus, label: 'My Profile', href: '/dashboard/profile' },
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

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const iconClass = 'h-5 w-5';

  const isActive = (path: string) => pathname === path ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600';

  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
              <Stethoscope className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-heading font-bold text-slate-900">MediBook</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/doctors" className={cn('text-sm font-medium transition-colors', isActive('/doctors'))}>Find Doctors</Link>
            <Link href="/dashboard" className={cn('text-sm font-medium transition-colors', isActive('/dashboard'))}>Dashboard</Link>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="p-2 rounded-lg hover:bg-slate-100 transition-colors hidden sm:block">
              {theme === 'dark' ? <Moon className={iconClass} /> : <Sun className={iconClass} />}
            </button>

            <Link href="/auth/login">
              <Button variant="outline" size="sm" className="hidden sm:inline-flex">Login</Button>
            </Link>
            <Link href="/auth/signup">
              <Button size="sm" className="hidden sm:inline-flex">Get Started</Button>
            </Link>

            <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
              <Button variant="ghost" size="sm" className="md:hidden" onClick={() => setMobileOpen(true)}>
                <Menu className="h-5 w-5" />
              </Button>
              <DialogContent className="sm:max-w-[80vw]">
                <div className="flex items-center gap-2 mb-6">
                  <Stethoscope className="h-5 w-5 text-brand-600" />
                  <span className="font-heading font-bold text-lg">MediBook</span>
                </div>
                <nav className="flex flex-col gap-4">
                  <Link href="/" className="text-lg font-medium" onClick={() => setMobileOpen(false)}>Home</Link>
                  <Link href="/doctors" className="text-lg font-medium" onClick={() => setMobileOpen(false)}>Find Doctors</Link>
                  <Link href="/auth/login" className="text-lg font-medium" onClick={() => setMobileOpen(false)}>Login</Link>
                  <Link href="/auth/signup" className="text-lg font-medium" onClick={() => setMobileOpen(false)}>Sign Up</Link>
                </nav>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function DashboardNavbar({ user }: { user: any }) {
  const pathname = usePathname();
  const role = user?.role;
  const [theme] = useState<'light' | 'dark'>('light');
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Overview', href: role === 'admin' ? '/admin/dashboard' : role === 'doctor' ? '/doctor/dashboard' : '/dashboard' },
    { label: 'Appointments', href: role === 'admin' ? '/admin/appointments' : role === 'doctor' ? '/doctor/appointments' : '/dashboard/appointments' },
  ];
  if (role === 'admin') { navLinks.push({ label: 'Users', href: '/admin/users' }); navLinks.push({ label: 'Doctors', href: '/admin/doctors' }); }

  return (
    <nav className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="h-5 w-5" />
            </Button>
            <span className="text-sm font-semibold text-slate-600">{role?.charAt(0).toUpperCase() + role?.slice(1)} Dashboard</span>
            <nav className="hidden md:flex items-center gap-4 ml-4">
              {navLinks.map(link => (
                <Link key={link.href} href={link.href} className={cn('text-sm font-medium transition-colors', pathname === link.href ? 'text-brand-600' : 'text-slate-500 hover:text-brand-600')}>{link.label}</Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 rounded-lg hover:bg-slate-100 hidden sm:block">
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100">
              <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center text-sm font-bold text-brand-700">{user?.full_name?.[0]}</div>
              <span className="text-sm font-medium text-slate-700">{user?.full_name?.split(' ')?.[0]}</span>
            </div>
          </div>
        </div>
      </div>
      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className="sm:max-w-[70vw]">
          <nav className="flex flex-col gap-4 mt-4">
            {navLinks.map(link => <Link key={link.href} href={link.href} className="text-lg font-medium" onClick={() => setMobileOpen(false)}>{link.label}</Link>)}
          </nav>
        </DialogContent>
      </Dialog>
    </nav>
  );
}