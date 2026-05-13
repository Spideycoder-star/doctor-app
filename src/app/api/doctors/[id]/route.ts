import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = createServerClient();

    const { data: doctor, error: doctorError } = await supabase
      .from('doctors')
      .select(`
        *,
        profile:profiles (id, full_name, email, phone, avatar_url, gender, date_of_birth, address, city, state),
        specialty:specialties (id, name, slug, icon, color),
        availabilities:doctor_availabilities (*)
      `)
      .eq('id', params.id)
      .single();

    if (doctorError || !doctor) return errorResponse('Doctor not found', 404);

    const { data: availabilities } = await supabase
      .from('doctor_availabilities')
      .select('*')
      .eq('doctor_id', params.id)
      .order('day_of_week');

    const { data: reviews } = await supabase
      .from('reviews')
      .select(`
        *,
        patient:profiles (id, full_name, avatar_url)
      `)
      .eq('doctor_id', params.id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false })
      .limit(10);

    return successResponse({
      doctor,
      availabilities: availabilities || [],
      reviews: reviews || [],
    });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}