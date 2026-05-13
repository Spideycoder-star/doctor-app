import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (!profile) return errorResponse('Profile not found', 404);

    return successResponse(profile);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const body = await request.json();
    const { data, error } = await supabase.from('profiles').update(body).eq('id', user.id).select().single();

    if (error) return errorResponse(error.message);
    return successResponse(data, 'Profile updated');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}