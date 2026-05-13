-- =====================================================
-- Migration 001: Initial Schema
-- MediBook Doctor Appointment Management System
-- PostgreSQL / Supabase Compatible
-- =====================================================

-- ==================== EXTENSIONS ====================

CREATE SCHEMA IF NOT EXISTS extensions;

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS "pgcrypto" SCHEMA extensions;

-- =====================================================
-- ENUM TYPES
-- =====================================================

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'appointment_status'
    ) THEN
        CREATE TYPE appointment_status AS ENUM (
            'pending',
            'confirmed',
            'in_progress',
            'completed',
            'cancelled',
            'no_show'
        );
    END IF;
END$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'appointment_mode'
    ) THEN
        CREATE TYPE appointment_mode AS ENUM (
            'clinic',
            'video'
        );
    END IF;
END$$;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'notification_type'
    ) THEN
        CREATE TYPE notification_type AS ENUM (
            'reminder',
            'confirmed',
            'cancelled',
            'rescheduled',
            'completed',
            'welcome',
            'new_booking'
        );
    END IF;
END$$;

-- =====================================================
-- FUNCTIONS
-- =====================================================

CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- TABLE: profiles
-- =====================================================

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id)
        ON DELETE CASCADE,

    role TEXT NOT NULL DEFAULT 'patient'
        CHECK (role IN ('patient', 'doctor', 'admin')),

    full_name TEXT NOT NULL DEFAULT '',
    email TEXT UNIQUE NOT NULL,
    phone TEXT DEFAULT '',
    avatar_url TEXT DEFAULT '',

    date_of_birth DATE,

    gender TEXT
        CHECK (gender IN ('male', 'female', 'other')),

    address TEXT DEFAULT '',
    city TEXT DEFAULT '',
    state TEXT DEFAULT '',
    zip_code TEXT DEFAULT '',

    is_active BOOLEAN DEFAULT TRUE,
    email_verified BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- =====================================================
-- TABLE: specialties
-- =====================================================

CREATE TABLE IF NOT EXISTS public.specialties (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,

    description TEXT DEFAULT '',
    icon TEXT DEFAULT 'stethoscope',
    color TEXT DEFAULT '#2563eb',

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: doctors
-- =====================================================

CREATE TABLE IF NOT EXISTS public.doctors (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    profile_id UUID UNIQUE NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    specialty_id UUID
        REFERENCES public.specialties(id)
        ON DELETE SET NULL,

    medical_registration_number TEXT UNIQUE NOT NULL,

    qualification TEXT DEFAULT '',
    education TEXT DEFAULT '',

    experience_years INTEGER DEFAULT 0,

    bio TEXT DEFAULT '',

    consultation_fee DECIMAL(10,2) DEFAULT 0.00,

    avg_rating DECIMAL(2,1) DEFAULT 0.0,
    total_reviews INTEGER DEFAULT 0,

    clinic_name TEXT DEFAULT '',
    clinic_address TEXT DEFAULT '',

    slot_duration_minutes INTEGER DEFAULT 30,

    is_available BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TRIGGER trg_doctors_updated_at
BEFORE UPDATE ON public.doctors
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- =====================================================
-- TABLE: doctor_availabilities
-- =====================================================

CREATE TABLE IF NOT EXISTS public.doctor_availabilities (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    doctor_id UUID NOT NULL
        REFERENCES public.doctors(id)
        ON DELETE CASCADE,

    day_of_week INTEGER NOT NULL
        CHECK (day_of_week BETWEEN 0 AND 6),

    start_time TIME NOT NULL,
    end_time TIME NOT NULL,

    slot_duration INTEGER DEFAULT 30,

    break_start TIME,
    break_end TIME,

    is_active BOOLEAN DEFAULT TRUE,

    UNIQUE (doctor_id, day_of_week)
);

-- =====================================================
-- TABLE: appointments
-- =====================================================

CREATE TABLE IF NOT EXISTS public.appointments (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    patient_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    doctor_id UUID NOT NULL
        REFERENCES public.doctors(id)
        ON DELETE CASCADE,

    scheduled_date DATE NOT NULL,
    scheduled_time TIME NOT NULL,

    duration_minutes INTEGER DEFAULT 30,

    status appointment_status DEFAULT 'pending',

    mode appointment_mode DEFAULT 'clinic',

    patient_notes TEXT DEFAULT '',
    doctor_notes TEXT DEFAULT '',

    cancellation_reason TEXT DEFAULT '',

    is_locked BOOLEAN DEFAULT FALSE,
    lock_expires_at TIMESTAMPTZ,

    patient_rating INTEGER
        CHECK (patient_rating BETWEEN 1 AND 5),

    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_appointments_patient
ON public.appointments(patient_id);

CREATE INDEX IF NOT EXISTS idx_appointments_doctor
ON public.appointments(doctor_id);

CREATE INDEX IF NOT EXISTS idx_appointments_status
ON public.appointments(status);

CREATE INDEX IF NOT EXISTS idx_appointments_date
ON public.appointments(scheduled_date);

CREATE TRIGGER trg_appointments_updated_at
BEFORE UPDATE ON public.appointments
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- =====================================================
-- TABLE: prescriptions
-- =====================================================

CREATE TABLE IF NOT EXISTS public.prescriptions (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    appointment_id UUID UNIQUE NOT NULL
        REFERENCES public.appointments(id)
        ON DELETE CASCADE,

    doctor_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    patient_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    notes TEXT DEFAULT '',

    follow_up_date DATE,
    follow_up_notes TEXT DEFAULT '',

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: prescription_items
-- =====================================================

CREATE TABLE IF NOT EXISTS public.prescription_items (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    prescription_id UUID NOT NULL
        REFERENCES public.prescriptions(id)
        ON DELETE CASCADE,

    medication_name TEXT NOT NULL,

    dosage TEXT DEFAULT '',
    frequency TEXT DEFAULT '',
    duration TEXT DEFAULT '',

    instructions TEXT DEFAULT '',

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: notifications
-- =====================================================

CREATE TABLE IF NOT EXISTS public.notifications (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    type notification_type NOT NULL,

    title TEXT NOT NULL DEFAULT '',
    message TEXT DEFAULT '',

    appointment_id UUID
        REFERENCES public.appointments(id)
        ON DELETE SET NULL,

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: reviews
-- =====================================================

CREATE TABLE IF NOT EXISTS public.reviews (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    appointment_id UUID UNIQUE NOT NULL
        REFERENCES public.appointments(id)
        ON DELETE CASCADE,

    patient_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    doctor_id UUID NOT NULL
        REFERENCES public.doctors(id)
        ON DELETE CASCADE,

    rating INTEGER NOT NULL
        CHECK (rating BETWEEN 1 AND 5),

    comment TEXT DEFAULT '',

    is_approved BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: medical_records
-- =====================================================

CREATE TABLE IF NOT EXISTS public.medical_records (
    id UUID PRIMARY KEY DEFAULT extensions.uuid_generate_v4(),

    appointment_id UUID UNIQUE NOT NULL
        REFERENCES public.appointments(id)
        ON DELETE CASCADE,

    doctor_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    patient_id UUID NOT NULL
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    symptoms TEXT DEFAULT '',
    diagnosis TEXT DEFAULT '',
    clinical_notes TEXT DEFAULT '',

    follow_up_date DATE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TABLE: notification_preferences
-- =====================================================

CREATE TABLE IF NOT EXISTS public.notification_preferences (
    user_id UUID PRIMARY KEY
        REFERENCES public.profiles(id)
        ON DELETE CASCADE,

    email_enabled BOOLEAN DEFAULT TRUE,
    booking_confirmation BOOLEAN DEFAULT TRUE,
    appointment_reminder BOOLEAN DEFAULT TRUE,
    cancellation_notice BOOLEAN DEFAULT TRUE
);

-- =====================================================
-- FUNCTIONS
-- =====================================================

CREATE OR REPLACE FUNCTION public.release_expired_holds()
RETURNS void AS $$
BEGIN
    UPDATE public.appointments
    SET
        status = 'cancelled',
        cancellation_reason = 'Slot hold expired',
        is_locked = FALSE,
        lock_expires_at = NULL,
        updated_at = NOW()
    WHERE
        status = 'pending'
        AND is_locked = TRUE
        AND lock_expires_at IS NOT NULL
        AND lock_expires_at < NOW();
END;
$$ LANGUAGE plpgsql;

-- =====================================================
-- OPTIONAL: SAMPLE DATA
-- Humanity loves testing production with fake doctors.
-- =====================================================

INSERT INTO public.specialties (
    name,
    slug,
    description
)
VALUES
(
    'Cardiology',
    'cardiology',
    'Heart and cardiovascular specialists'
),
(
    'Dermatology',
    'dermatology',
    'Skin and hair specialists'
),
(
    'Neurology',
    'neurology',
    'Brain and nervous system specialists'
)
ON CONFLICT (slug) DO NOTHING;