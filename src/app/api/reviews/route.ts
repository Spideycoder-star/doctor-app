import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        patient:profiles!reviews_patient_id_fkey (id, full_name, avatar_url),
        doctor:doctors!reviews_doctor_id_fkey (
          profile:profiles (id, full_name, avatar_url)
        )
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

    const { appointment_id, rating, comment } = await request.json();

    if (!appointment_id || !rating) return errorResponse('Appointment ID and rating required', 400);

    // Verify appointment belongs to user and is completed
    const { data: app } = await supabase.from('appointments')
      .select('id').eq('id', appointment_id).eq('patient_id', user.id).eq('status', 'completed').single();

    if (!app) return errorResponse('Appointment not found or not completed', 400);

    const { data: appointmentDoctor } = await supabase.from('appointments').select('doctor_id').eq('id', appointment_id).single();
    const doctorId = appointmentDoctor?.doctor_id;
    if (!doctorId) return errorResponse('Could not determine doctor', 400);

    const { data: review, error } = await supabase
      .from('reviews')
      .insert({ appointment_id, patient_id: user.id, doctor_id: doctorId, rating, comment: comment || '' })
      .select()
      .single();

    if (error) return errorResponse(error.message);

    // Update doctor avg rating
    const { data: allReviews } = await supabase.from('reviews')
      .select('rating').eq('doctor_id', doctorId);

    if (allReviews && allReviews.length > 0) {
      const avg = allReviews.reduce((s: number, r: any) => s + r.rating, 0) / allReviews.length;
      await supabase.from('doctors').update({ avg_rating: Math.round(avg * 10) / 10, total_reviews: allReviews.length })
        .eq('id', doctorId);
    }

    return successResponse(review, 'Review submitted!');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}