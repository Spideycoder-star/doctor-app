import { z } from 'zod';

export const signupSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  phone: z.string().min(10, 'Phone must be at least 10 digits').max(15),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Need an uppercase letter')
    .regex(/[a-z]/, 'Need a lowercase letter')
    .regex(/[0-9]/, 'Need a number'),
  confirmPassword: z.string(),
  role: z.enum(['patient', 'doctor']),
  date_of_birth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  acceptTerms: z.boolean().refine(v => v, 'You must accept the terms'),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Invalid email'),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Name too short').max(100),
  phone: z.string().min(10, 'Phone too short').max(15),
  date_of_birth: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).optional(),
  address: z.string().max(200).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  zip_code: z.string().max(20).optional(),
});

export const doctorProfileSchema = z.object({
  medical_registration_number: z.string().min(1, 'Registration number required'),
  qualification: z.string().min(1, 'Qualification required'),
  experience_years: z.number().min(0).max(60),
  bio: z.string().max(2000).optional(),
  consultation_fee: z.number().min(0).max(10000),
  clinic_name: z.string().max(200).optional(),
  clinic_address: z.string().max(500).optional(),
  education: z.string().max(2000).optional(),
});

export const bookAppointmentSchema = z.object({
  doctor_id: z.string().uuid('Invalid doctor ID'),
  date: z.string().min(1, 'Date required'),
  time: z.string().min(1, 'Time required'),
  mode: z.enum(['clinic', 'video']),
  notes: z.string().max(500).optional(),
});

export const availabilitySchema = z.object({
  monday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
  tuesday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
  wednesday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
  thursday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
  friday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
  saturday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
  sunday: z.object({ enabled: z.boolean(), start_time: z.string(), end_time: z.string(), slot_duration: z.number().refine(v => [15, 30, 45, 60].includes(v)), break_start: z.string().nullable().optional(), break_end: z.string().nullable().optional() }),
});

export const reviewSchema = z.object({
  appointment_id: z.string().uuid(),
  rating: z.number().min(1).max(5),
  comment: z.string().max(1000).optional(),
});