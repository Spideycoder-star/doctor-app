import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    let query = supabase
      .from('appointments')
      .select(`
        *,
        patient:profiles!patient_id (id, full_name, email, phone, avatar_url),
        doctor:doctors!doctor_id (
          *,
          profile:profiles (id, full_name, avatar_url),
          specialty:specialties (id, name, slug, icon, color)
        )
      `);

    // Filter by role
    if (role === 'doctor') {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return errorResponse('Unauthorized', 401);
      const { data: docProfile } = await supabase.from('doctors').select('id').eq('profile_id', user.id).single();
      if (docProfile?.id) query = query.eq('doctor_id', docProfile.id);
    } else {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return errorResponse('Unauthorized', 401);
      query = query.eq('patient_id', user.id);
    }

    const status = searchParams.get('status');
    if (status) query = query.in('status', status.split(','));

    const { data, error } = await query.order('scheduled_date', { ascending: true }).order('scheduled_time', { ascending: true });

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

    const body = await request.json();
    const { doctor_id, date, time, mode, notes } = body;

    if (!doctor_id || !date || !time) return errorResponse('Doctor, date, and time are required', 400);

    // Check slot availability
    const { data: existing } = await supabase
      .from('appointments')
      .select('id')
      .eq('doctor_id', doctor_id)
      .eq('scheduled_date', date)
      .eq('scheduled_time', time)
      .not('status', 'in', '("cancelled","no_show")');

    if (existing && existing.length > 0) return errorResponse('Slot already booked', 409);

    const { data: appointment, error } = await supabase
      .from('appointments')
      .insert({
        patient_id: user.id,
        doctor_id,
        scheduled_date: date,
        scheduled_time: time,
        mode: mode || 'clinic',
        patient_notes: notes || '',
        status: 'pending',
        is_locked: true,
        lock_expires_at: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      })
      .select(`
        *,
        doctor:doctors (
          profile:profiles (id, full_name),
          specialty:specialties (name)
        )
      `)
      .single();

    if (error) return errorResponse(error.message, 400);

    return successResponse(appointment, 'Appointment booked! You have 5 minutes to confirm.');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}