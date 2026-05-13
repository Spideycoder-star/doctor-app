// ============================================================
// CONSTANTS — All magic numbers & config in one place
// ============================================================

export const APP = {
  NAME: 'MediBook',
  DESCRIPTION: 'Book doctor appointments online. Real-time scheduling.',
  VERSION: '1.0.0',
};

export const SUPABASE_CONFIG = {
  URL: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
};

export const TABLES = {
  PROFILES: 'profiles',
  SPECIALTIES: 'specialties',
  DOCTORS: 'doctors',
  AVAILABILITIES: 'doctor_availabilities',
  APPOINTMENTS: 'appointments',
  PRESCRIPTIONS: 'prescriptions',
  PRESCRIPTION_ITEMS: 'prescription_items',
  NOTIFICATIONS: 'notifications',
  REVIEWS: 'reviews',
  NOTIFICATION_PREFS: 'notification_preferences',
};

export const SLOT_DURATIONS = [
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '60 min' },
];

export const APPOINTMENT_STATUSES = [
  { value: 'pending', label: 'Pending', color: '#f59e0b', bg: '#fef3c7' },
  { value: 'confirmed', label: 'Confirmed', color: '#22c55e', bg: '#d1fae5' },
  { value: 'in_progress', label: 'In Progress', color: '#3b82f6', bg: '#dbeafe' },
  { value: 'completed', label: 'Completed', color: '#16a34a', bg: '#f0fdf4' },
  { value: 'cancelled', label: 'Cancelled', color: '#ef4444', bg: '#fef2f2' },
  { value: 'no_show', label: 'No Show', color: '#8b5cf6', bg: '#f5f3ff' },
];

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export const APPOINTMENT_MODES = [
  { value: 'clinic', label: '🏥 Clinic Visit' },
  { value: 'video', label: '📹 Video Consultation' },
];

export const SPECIALTY_COLORS = [
  '#2563eb', '#ef4444', '#f59e0b', '#10b981', '#6366f1',
  '#ec4899', '#14b8a6', '#8b5cf6', '#f97316', '#06b6d4',
];

export const SLOT_HOLD_MINUTES = 5;

export const NOTIFICATION_ICONS: Record<string, string> = {
  reminder: 'clock', confirmed: 'check-circle', cancelled: 'x-circle',
  rescheduled: 'rotate-cw', completed: 'check-circle-2',
  welcome: 'user-plus', new_booking: 'calendar-plus',
};