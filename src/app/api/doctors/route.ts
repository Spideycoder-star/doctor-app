import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { searchParams } = new URL(request.url);
    const specialty = searchParams.get('specialty');
    const search = searchParams.get('search');

    let query = supabase
      .from('doctors')
      .select(`
        *,
        profile:profiles (id, full_name, email, phone, avatar_url, gender),
        specialty:specialties (id, name, slug, icon, color),
        availabilities:doctor_availabilities (*)
      `)
      .eq('is_verified', true);

    if (specialty) query = query.eq('specialty_id', specialty);
    if (search) query = query.ilike('profile.full_name', `%${search}%`);

    const { data, error } = await query.order('avg_rating', { ascending: false });

    if (error) return errorResponse(error.message);
    return successResponse(data || [], 'Doctors fetched successfully');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}