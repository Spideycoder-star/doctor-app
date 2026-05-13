import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { reason } = await request.json();

    const { data: appointment, error } = await supabase
      .from('appointments')
      .update({
        status: 'cancelled',
        cancellation_reason: reason || 'Patient cancelled',
        is_locked: false,
        lock_expires_at: null,
      })
      .eq('id', params.id)
      .select()
      .single();

    if (error) return errorResponse(error.message);
    return successResponse(appointment, 'Appointment cancelled');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}