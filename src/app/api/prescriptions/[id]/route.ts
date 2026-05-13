import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data, error } = await supabase
      .from('prescriptions')
      .select(`
        *,
        doctor:profiles!prescriptions_doctor_id_fkey (id, full_name),
        patient:profiles!prescriptions_patient_id_fkey (id, full_name),
        items:prescription_items (*),
        appointment:appointments (*)
      `)
      .eq('id', params.id)
      .single();

    if (error || !data) return errorResponse('Prescription not found', 404);
    return successResponse(data);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}