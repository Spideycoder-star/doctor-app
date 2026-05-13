// ============================================================
// CORE TYPES
// ============================================================

// ============ AUTH & USER TYPES ============
export type UserRole = 'patient' | 'doctor' | 'admin';

export interface UserProfile {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string;
  avatar_url: string | null;
  date_of_birth: string | null;
  gender: 'male' | 'female' | 'other' | null;
  address: string;
  city: string;
  state: string;
  zip_code: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ============ SPECIALTY ============
export interface Specialty {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  is_active: boolean;
}

// ============ DOCTOR ============
export interface Doctor {
  id: string;
  profile_id: string;
  specialty_id: string;
  specialty?: Specialty;
  profile?: UserProfile;
  medical_registration_number: string;
  qualification: string;
  experience_years: number;
  bio: string;
  consultation_fee: number;
  avg_rating: number;
  total_reviews: number;
  is_available: boolean;
  is_verified: boolean;
  education: string;
  clinic_name: string;
  clinic_address: string;
  clinic_latitude: number | null;
  clinic_longitude: number | null;
  slot_duration_minutes: 15 | 30 | 45 | 60;
}

export interface DoctorAvailability {
  id: string;
  doctor_id: string;
  day_of_week: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  start_time: string;
  end_time: string;
  slot_duration: 15 | 30 | 45 | 60;
  break_start: string | null;
  break_end: string | null;
  is_active: boolean;
}

export interface TimeSlot {
  time: string;
  is_available: boolean;
  is_held: boolean;
}

// ============ APPOINTMENT ============
export type AppointmentStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'no_show';
export type AppointmentMode = 'clinic' | 'video';

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  patient?: UserProfile;
  doctor?: Doctor;
  scheduled_date: string;
  scheduled_time: string;
  duration_minutes: 15 | 30 | 45 | 60;
  status: AppointmentStatus;
  mode: AppointmentMode;
  patient_notes: string;
  doctor_notes: string;
  cancellation_reason: string;
  is_locked: boolean;
  lock_expires_at: string | null;
  patient_rating: number | null;
  created_at: string;
}

// ============ PRESCRIPTION ============
export interface Prescription {
  id: string;
  appointment_id: string;
  doctor_id: string;
  patient_id: string;
  appointment?: Appointment;
  doctor?: UserProfile;
  patient?: UserProfile;
  notes: string;
  follow_up_date: string | null;
  items?: PrescriptionItem[];
  created_at: string;
}

export interface PrescriptionItem {
  id: string;
  prescription_id: string;
  medication_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

// ============ NOTIFICATION ============
export type NotificationType = 'reminder' | 'confirmed' | 'cancelled' | 'rescheduled' | 'completed' | 'welcome' | 'new_booking';

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  appointment_id: string | null;
  is_read: boolean;
  created_at: string;
}

// ============ REVIEW ============
export interface Review {
  id: string;
  appointment_id: string;
  patient_id: string;
  doctor_id: string;
  patient?: UserProfile;
  rating: number;
  comment: string;
  is_approved: boolean;
  created_at: string;
}

// ============ FORM INPUTS ============
export interface SignupFormData {
  full_name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: UserRole;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  acceptTerms: boolean;
}

export interface LoginFormData {
  email: string;
  password: string;
}

export interface BookAppointmentData {
  doctor_id: string;
  date: string;
  time: string;
  mode: AppointmentMode;
  notes: string;
}

export interface DoctorProfileFormData {
  medical_registration_number: string;
  qualification: string;
  experience_years: number;
  bio: string;
  specialization_id: string;
  consultation_fee: number;
  clinic_name: string;
  clinic_address: string;
  education: string;
}

export interface AvailabilityFormData {
  [key: string]: {
    enabled: boolean;
    start_time: string;
    end_time: string;
    slot_duration: 15 | 30 | 45 | 60;
    break_start: string;
    break_end: string;
  };
}

export interface ProfileFormData {
  full_name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  gender?: 'male' | 'female' | 'other';
  address: string;
  city: string;
  state: string;
  zip_code: string;
}

// ============ API RESPONSE ============
export interface ApiResponse<T = any> {
  data: T;
  error: string | null;
  success: boolean;
}