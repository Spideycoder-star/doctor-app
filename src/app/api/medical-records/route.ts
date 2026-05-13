import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data, error } = await supabase
      .from('medical_records')
      .select(`
        *,
        doctor:profiles!medical_records_doctor_id_fkey (id, full_name),
        patient:profiles!medical_records_patient_id_fkey (id, full_name),
        appointment:appointments (*)
      `)
      .eq('patient_id', user.id)
      .order('created_at', { ascending: false });

    if (error) return errorResponse(error.message);
    return successResponse(data || []);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

export async function POST(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { appointment_id, symptoms, diagnosis, clinical_notes, follow_up_date } = await request.json();

    if (!appointment_id) return errorResponse('Appointment ID required', 400);

    // Get the patient_id from the appointment
    const { data: app } = await supabase.from('appointments').select('patient_id').eq('id', appointment_id).single();
    if (!app) return errorResponse('Appointment not found', 404);

    const { data, error } = await supabase
      .from('medical_records')
      .insert({
        appointment_id,
        doctor_id: user.id,
        patient_id: app.patient_id,
        symptoms: symptoms || '',
        diagnosis: diagnosis || '',
        clinical_notes: clinical_notes || '',
        follow_up_date: follow_up_date || null,
      })
      .select()
      .single();

    if (error) return errorResponse(error.message);
    return successResponse(data, 'Medical record created');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}