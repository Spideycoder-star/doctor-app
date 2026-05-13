import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const body = await request.json();
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return errorResponse('Forbidden', 403);

    const { data, error } = await supabase.from('specialties').update(body).eq('id', params.id).select().single();
    if (error) return errorResponse(error.message);
    return successResponse(data, 'Specialty updated');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    if (profile?.role !== 'admin') return errorResponse('Forbidden', 403);

    const { error } = await supabase.from('specialties').delete().eq('id', params.id);
    if (error) return errorResponse(error.message);
    return successResponse({}, 'Specialty deleted');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}