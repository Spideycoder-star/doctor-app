import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data: doctor } = await supabase.from('doctors').select('id').eq('profile_id', user.id).single();
    if (!doctor) return errorResponse('Doctor profile not found', 404);

    const { data } = await supabase
      .from('doctor_availabilities')
      .select('*')
      .eq('doctor_id', doctor.id)
      .eq('is_active', true);

    if (!data) return errorResponse('Failed to fetch availability');
    return successResponse(data);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}

export async function PUT(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { availabilities } = await request.json();

    // Get doctor ID
    const { data: doctor } = await supabase.from('doctors').select('id').eq('profile_id', user.id).single();
    if (!doctor) return errorResponse('Doctor profile not found', 404);

    // Support both array and object formats
    const items = Array.isArray(availabilities) ? availabilities : Object.entries(availabilities).map(([day, a]: [string, any]) => ({
      ...a,
      day_of_week: ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].indexOf(day),
    }));

    for (const a of items) {
      const dayNum = a.day_of_week;
      const { data: existingData } = await supabase.from('doctor_availabilities')
        .select('id').eq('doctor_id', doctor.id).eq('day_of_week', dayNum).maybeSingle();

      if (a.is_active !== false) {
        const data = {
          doctor_id: doctor.id,
          day_of_week: dayNum,
          start_time: a.start_time ? (a.start_time.includes(':') ? a.start_time : a.start_time + ':00') : '09:00:00',
          end_time: a.end_time ? (a.end_time.includes(':') ? a.end_time : a.end_time + ':00') : '17:00:00',
          slot_duration: Number(a.slot_duration) || 30,
          break_start: a.break_start ? (a.break_start.includes(':') ? a.break_start : a.break_start + ':00') : null,
          break_end: a.break_end ? (a.break_end.includes(':') ? a.break_end : a.break_end + ':00') : null,
          is_active: true,
        };

        if (existingData?.id) {
          await supabase.from('doctor_availabilities').update(data).eq('id', existingData.id);
        } else {
          await supabase.from('doctor_availabilities').insert(data);
        }
      } else if (existingData?.id) {
        await supabase.from('doctor_availabilities').update({ is_active: false }).eq('id', existingData.id);
      }
    }

    return successResponse({}, 'Availability updated successfully');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}