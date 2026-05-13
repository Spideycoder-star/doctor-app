-- =====================================================
-- Migration 003: Seed Data
-- MediBook Doctor Appointment Management System
-- Run AFTER:
--   001_initial_schema.sql
--   002_rls_policies.sql
-- =====================================================

BEGIN;

-- =====================================================
-- SEED SPECIALTIES
-- =====================================================

INSERT INTO public.specialties (
    name,
    slug,
    icon,
    color,
    description
)
VALUES
(
    'General Physician',
    'general-physician',
    'user-md',
    '#2563eb',
    'General health checkups and common illnesses'
),
(
    'Cardiology',
    'cardiology',
    'heart',
    '#ef4444',
    'Heart and cardiovascular health'
),
(
    'Dermatology',
    'dermatology',
    'scan-search',
    '#f59e0b',
    'Skin, hair, and nail conditions'
),
(
    'Neurology',
    'neurology',
    'brain',
    '#8b5cf6',
    'Brain and nerve disorders'
),
(
    'Orthopedics',
    'orthopedics',
    'bone',
    '#06b6d4',
    'Bones, joints, and muscles'
),
(
    'Pediatrics',
    'pediatrics',
    'baby',
    '#ec4899',
    'Child healthcare'
),
(
    'Gynecology',
    'gynecology',
    'heart-pulse',
    '#d946ef',
    'Women reproductive health'
),
(
    'Dentistry',
    'dentistry',
    'smile',
    '#22c55e',
    'Oral health and dental care'
),
(
    'Psychiatry',
    'psychiatry',
    'brain-circuit',
    '#6366f1',
    'Mental health treatment'
),
(
    'Ophthalmology',
    'ophthalmology',
    'eye',
    '#14b8a6',
    'Eye care and vision'
)
ON CONFLICT (slug) DO NOTHING;

-- =====================================================
-- SEED USERS / DOCTORS / APPOINTMENTS
-- =====================================================

DO $$
DECLARE

    -- =================================================
    -- USER IDS
    -- =================================================

    admin_id UUID := '11111111-1111-1111-1111-111111111111';

    doc1_id UUID := 'a0a0a0a0-a0a0-a0a0-a0a0-aaaaaaaaaaaa';
    doc2_id UUID := 'b0b0b0b0-b0b0-b0b0-b0b0-bbbbbbbbbbbb';

    pat1_id UUID := 'c0c0c0c0-c0c0-c0c0-c0c0-cccccccccccc';
    pat2_id UUID := 'd0d0d0d0-d0d0-d0d0-d0d0-dddddddddddd';

    -- =================================================
    -- LOOKUP IDS
    -- =================================================

    cardio_id UUID;
    derm_id UUID;

    doc1_doctor_id UUID;
    doc2_doctor_id UUID;

    i INTEGER;

BEGIN

    -- =================================================
    -- AUTH USERS
    -- =================================================
    -- NOTE:
    -- May require service_role permissions in Supabase
    -- =================================================

    INSERT INTO auth.users (
        id,
        email,
        encrypted_password,
        email_confirmed_at,
        aud,
        role,
        phone,
        created_at,
        updated_at
    )
    VALUES
    (
        admin_id,
        'admin@medibook.com',
        crypt('Admin@123456', gen_salt('bf')),
        NOW(),
        'authenticated',
        'authenticated',
        '+1-555-0000',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO auth.users (
        id,
        email,
        encrypted_password,
        email_confirmed_at,
        aud,
        role,
        phone,
        created_at,
        updated_at
    )
    VALUES
    (
        doc1_id,
        'dr.sarah@demo.com',
        crypt('Demo@123456', gen_salt('bf')),
        NOW(),
        'authenticated',
        'authenticated',
        '+1-555-1001',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO auth.users (
        id,
        email,
        encrypted_password,
        email_confirmed_at,
        aud,
        role,
        phone,
        created_at,
        updated_at
    )
    VALUES
    (
        doc2_id,
        'dr.james@demo.com',
        crypt('Demo@123456', gen_salt('bf')),
        NOW(),
        'authenticated',
        'authenticated',
        '+1-555-1002',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO auth.users (
        id,
        email,
        encrypted_password,
        email_confirmed_at,
        aud,
        role,
        phone,
        created_at,
        updated_at
    )
    VALUES
    (
        pat1_id,
        'patient1@demo.com',
        crypt('Demo@123456', gen_salt('bf')),
        NOW(),
        'authenticated',
        'authenticated',
        '+1-555-2001',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO auth.users (
        id,
        email,
        encrypted_password,
        email_confirmed_at,
        aud,
        role,
        phone,
        created_at,
        updated_at
    )
    VALUES
    (
        pat2_id,
        'patient2@demo.com',
        crypt('Demo@123456', gen_salt('bf')),
        NOW(),
        'authenticated',
        'authenticated',
        '+1-555-2002',
        NOW(),
        NOW()
    )
    ON CONFLICT (id) DO NOTHING;

    -- =================================================
    -- FORCE AUTH ROLE
    -- =================================================

    UPDATE auth.users
    SET role = 'authenticated'
    WHERE id IN (
        admin_id,
        doc1_id,
        doc2_id,
        pat1_id,
        pat2_id
    );

    -- =================================================
    -- PROFILES
    -- =================================================

    INSERT INTO public.profiles (
        id,
        role,
        full_name,
        email,
        phone,
        gender,
        is_active,
        email_verified
    )
    VALUES
    (
        admin_id,
        'admin',
        'System Administrator',
        'admin@medibook.com',
        '+1-555-0000',
        'other',
        TRUE,
        TRUE
    ),
    (
        doc1_id,
        'doctor',
        'Dr. Sarah Chen',
        'dr.sarah@demo.com',
        '+1-555-1001',
        'female',
        TRUE,
        TRUE
    ),
    (
        doc2_id,
        'doctor',
        'Dr. James Wilson',
        'dr.james@demo.com',
        '+1-555-1002',
        'male',
        TRUE,
        TRUE
    ),
    (
        pat1_id,
        'patient',
        'Alex Johnson',
        'patient1@demo.com',
        '+1-555-2001',
        'male',
        TRUE,
        TRUE
    ),
    (
        pat2_id,
        'patient',
        'Maria Garcia',
        'patient2@demo.com',
        '+1-555-2002',
        'female',
        TRUE,
        TRUE
    )
    ON CONFLICT (id) DO NOTHING;

    -- =================================================
    -- NOTIFICATION PREFERENCES
    -- =================================================

    INSERT INTO public.notification_preferences (
        user_id
    )
    VALUES
        (admin_id),
        (doc1_id),
        (doc2_id),
        (pat1_id),
        (pat2_id)
    ON CONFLICT (user_id) DO NOTHING;

    -- =================================================
    -- SPECIALTY LOOKUPS
    -- =================================================

    SELECT id
    INTO cardio_id
    FROM public.specialties
    WHERE slug = 'cardiology';

    SELECT id
    INTO derm_id
    FROM public.specialties
    WHERE slug = 'dermatology';

    -- =================================================
    -- DOCTORS
    -- =================================================

    INSERT INTO public.doctors (
        profile_id,
        specialty_id,
        medical_registration_number,
        qualification,
        experience_years,
        bio,
        consultation_fee,
        is_available,
        is_verified,
        clinic_name,
        clinic_address
    )
    VALUES
    (
        doc1_id,
        cardio_id,
        'MED-2020-001',
        'MD, FACC',
        12,
        'Board-certified cardiologist specializing in preventive cardiac care.',
        150.00,
        TRUE,
        TRUE,
        'MedCentral',
        '123 Health Street, New York'
    )
    ON CONFLICT (profile_id) DO NOTHING;

    INSERT INTO public.doctors (
        profile_id,
        specialty_id,
        medical_registration_number,
        qualification,
        experience_years,
        bio,
        consultation_fee,
        is_available,
        is_verified,
        clinic_name,
        clinic_address
    )
    VALUES
    (
        doc2_id,
        derm_id,
        'MED-2019-002',
        'MD, FAAD',
        8,
        'Experienced dermatologist focused on skin wellness and treatment.',
        120.00,
        TRUE,
        TRUE,
        'CityCare',
        '456 Wellness Avenue, Los Angeles'
    )
    ON CONFLICT (profile_id) DO NOTHING;

    -- =================================================
    -- RESOLVE DOCTOR IDS
    -- =================================================

    SELECT id
    INTO doc1_doctor_id
    FROM public.doctors
    WHERE profile_id = doc1_id;

    SELECT id
    INTO doc2_doctor_id
    FROM public.doctors
    WHERE profile_id = doc2_id;

    -- =================================================
    -- DOCTOR AVAILABILITIES
    -- =================================================

    FOR i IN 0..6 LOOP

        IF i < 5 THEN

            INSERT INTO public.doctor_availabilities (
                doctor_id,
                day_of_week,
                start_time,
                end_time,
                slot_duration,
                break_start,
                break_end
            )
            VALUES (
                doc1_doctor_id,
                i,
                '09:00',
                '17:00',
                30,
                '12:00',
                '13:00'
            )
            ON CONFLICT (doctor_id, day_of_week)
            DO NOTHING;

            INSERT INTO public.doctor_availabilities (
                doctor_id,
                day_of_week,
                start_time,
                end_time,
                slot_duration,
                break_start,
                break_end
            )
            VALUES (
                doc2_doctor_id,
                i,
                '10:00',
                '18:00',
                30,
                '13:00',
                '14:00'
            )
            ON CONFLICT (doctor_id, day_of_week)
            DO NOTHING;

        ELSE

            INSERT INTO public.doctor_availabilities (
                doctor_id,
                day_of_week,
                start_time,
                end_time,
                slot_duration
            )
            VALUES (
                doc1_doctor_id,
                i,
                '10:00',
                '14:00',
                30
            )
            ON CONFLICT (doctor_id, day_of_week)
            DO NOTHING;

            INSERT INTO public.doctor_availabilities (
                doctor_id,
                day_of_week,
                start_time,
                end_time,
                slot_duration
            )
            VALUES (
                doc2_doctor_id,
                i,
                '10:00',
                '14:00',
                30
            )
            ON CONFLICT (doctor_id, day_of_week)
            DO NOTHING;

        END IF;

    END LOOP;

    -- =================================================
    -- SAMPLE APPOINTMENTS
    -- =================================================

    INSERT INTO public.appointments (
        patient_id,
        doctor_id,
        scheduled_date,
        scheduled_time,
        duration_minutes,
        status,
        patient_notes
    )
    VALUES
    (
        pat1_id,
        doc1_doctor_id,
        CURRENT_DATE + 3,
        '11:00:00',
        30,
        'confirmed',
        'Cardiology follow-up consultation.'
    )
    ON CONFLICT DO NOTHING;

    INSERT INTO public.appointments (
        patient_id,
        doctor_id,
        scheduled_date,
        scheduled_time,
        duration_minutes,
        status,
        patient_notes
    )
    VALUES
    (
        pat2_id,
        doc1_doctor_id,
        CURRENT_DATE + 5,
        '09:30:00',
        30,
        'pending',
        'Routine heart health checkup.'
    )
    ON CONFLICT DO NOTHING;

    -- =================================================
    -- SAMPLE NOTIFICATIONS
    -- =================================================

    INSERT INTO public.notifications (
        user_id,
        type,
        title,
        message
    )
    VALUES
    (
        pat1_id,
        'confirmed',
        'Appointment Confirmed',
        'Your appointment with Dr. Sarah Chen has been confirmed.'
    ),
    (
        pat2_id,
        'reminder',
        'Upcoming Appointment',
        'Reminder: You have an upcoming appointment in 5 days.'
    )
    ON CONFLICT DO NOTHING;

    RAISE NOTICE '✅ MediBook seed data inserted successfully.';

END $$;

COMMIT;