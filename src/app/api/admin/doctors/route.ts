import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (profile?.role !== 'admin') return errorResponse('Forbidden', 403);

    const { data, error } = await supabase
      .from('doctors')
      .select(`
        *,
        profile:profiles (*),
        specialty:specialties (id, name, slug)
      `)
      .order('created_at', { ascending: false });

    if (error) return errorResponse(error.message);
    return successResponse(data || []);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

