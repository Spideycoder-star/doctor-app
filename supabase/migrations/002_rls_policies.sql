-- =====================================================
-- Migration 002: Row Level Security Policies
-- MediBook
-- =====================================================

-- =====================================================
-- PROFILES
-- =====================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY profiles_select_active
ON public.profiles
FOR SELECT
USING (is_active = TRUE);

CREATE POLICY profiles_insert_own
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = id);

CREATE POLICY profiles_update_own
ON public.profiles
FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- =====================================================
-- SPECIALTIES
-- =====================================================

ALTER TABLE public.specialties ENABLE ROW LEVEL SECURITY;

CREATE POLICY specialties_select_active
ON public.specialties
FOR SELECT
USING (is_active = TRUE);

-- =====================================================
-- DOCTORS
-- =====================================================

ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;

CREATE POLICY doctors_select_verified
ON public.doctors
FOR SELECT
USING (is_verified = TRUE);

CREATE POLICY doctors_select_own
ON public.doctors
FOR SELECT
USING (profile_id = auth.uid());

CREATE POLICY doctors_insert_own
ON public.doctors
FOR INSERT
WITH CHECK (profile_id = auth.uid());

CREATE POLICY doctors_update_own
ON public.doctors
FOR UPDATE
USING (profile_id = auth.uid())
WITH CHECK (profile_id = auth.uid());

-- =====================================================
-- DOCTOR AVAILABILITIES
-- =====================================================

ALTER TABLE public.doctor_availabilities ENABLE ROW LEVEL SECURITY;

CREATE POLICY availabilities_select_active
ON public.doctor_availabilities
FOR SELECT
USING (is_active = TRUE);

CREATE POLICY availabilities_manage_own
ON public.doctor_availabilities
FOR ALL
USING (
    EXISTS (
        SELECT 1
        FROM public.doctors
        WHERE doctors.id = doctor_id
        AND doctors.profile_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.doctors
        WHERE doctors.id = doctor_id
        AND doctors.profile_id = auth.uid()
    )
);

-- =====================================================
-- APPOINTMENTS
-- =====================================================

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

CREATE POLICY appointments_patient_select
ON public.appointments
FOR SELECT
USING (patient_id = auth.uid());

CREATE POLICY appointments_doctor_select
ON public.appointments
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.doctors
        WHERE doctors.id = appointments.doctor_id
        AND doctors.profile_id = auth.uid()
    )
);

CREATE POLICY appointments_admin_select
ON public.appointments
FOR SELECT
USING (
    EXISTS (
        SELECT 1
        FROM public.profiles
        WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
);

CREATE POLICY appointments_patient_insert
ON public.appointments
FOR INSERT
WITH CHECK (patient_id = auth.uid());

CREATE POLICY appointments_patient_update
ON public.appointments
FOR UPDATE
USING (
    patient_id = auth.uid()
    AND status IN ('pending', 'confirmed')
)
WITH CHECK (
    patient_id = auth.uid()
);

CREATE POLICY appointments_doctor_update
ON public.appointments
FOR UPDATE
USING (
    EXISTS (
        SELECT 1
        FROM public.doctors
        WHERE doctors.id = appointments.doctor_id
        AND doctors.profile_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.doctors
        WHERE doctors.id = appointments.doctor_id
        AND doctors.profile_id = auth.uid()
    )
);

-- =====================================================
-- PRESCRIPTIONS
-- =====================================================

ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY prescriptions_patient_select
ON public.prescriptions
FOR SELECT
USING (patient_id = auth.uid());

CREATE POLICY prescriptions_doctor_select
ON public.prescriptions
FOR SELECT
USING (doctor_id = auth.uid());

CREATE POLICY prescriptions_doctor_insert
ON public.prescriptions
FOR INSERT
WITH CHECK (doctor_id = auth.uid());

-- =====================================================
-- NOTIFICATIONS
-- =====================================================

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY notifications_select_own
ON public.notifications
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY notifications_update_own
ON public.notifications
FOR UPDATE
USING (user_id = auth.uid());

-- =====================================================
-- REVIEWS
-- =====================================================

ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY reviews_select_approved
ON public.reviews
FOR SELECT
USING (is_approved = TRUE);

CREATE POLICY reviews_patient_insert
ON public.reviews
FOR INSERT
WITH CHECK (
    patient_id = auth.uid()
);

-- =====================================================
-- MEDICAL RECORDS
-- =====================================================

ALTER TABLE public.medical_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY medical_records_patient_select
ON public.medical_records
FOR SELECT
USING (patient_id = auth.uid());

CREATE POLICY medical_records_doctor_insert
ON public.medical_records
FOR INSERT
WITH CHECK (doctor_id = auth.uid());

-- =====================================================
-- NOTIFICATION PREFERENCES
-- =====================================================

ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY notification_preferences_select_own
ON public.notification_preferences
FOR SELECT
USING (user_id = auth.uid());

CREATE POLICY notification_preferences_insert_own
ON public.notification_preferences
FOR INSERT
WITH CHECK (user_id = auth.uid());

CREATE POLICY notification_preferences_update_own
ON public.notification_preferences
FOR UPDATE
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());