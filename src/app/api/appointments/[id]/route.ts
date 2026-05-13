import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();
    const { data: appointment, error } = await supabase
      .from('appointments')
      .select(`
        *,
        patient:profiles!patient_id (id, full_name, email, phone, avatar_url),
        doctor:doctors!doctor_id (
          *,
          profile:profiles (id, full_name, avatar_url),
          specialty:specialties (id, name)
        )
      `)
      .eq('id', params.id)
      .single();

    if (error || !appointment) return errorResponse('Appointment not found', 404);
    return successResponse(appointment);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const body = await request.json();
    const { status, doctor_notes } = body;

    const updateData: any = { status };
    if (doctor_notes) updateData.doctor_notes = doctor_notes;
    if (status === 'confirmed') updateData.is_locked = false;

    const { data: appointment, error } = await supabase
      .from('appointments')
      .update(updateData)
      .eq('id', params.id)
      .select()
      .single();

    if (error) return errorResponse(error.message);
    return successResponse(appointment, 'Appointment updated');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}