import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return errorResponse('Unauthorized', 401);

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (profile?.role !== 'admin') return errorResponse('Forbidden', 403);

    // Stats
    const [{ count: totalUsers }, { count: totalAppointments }, { data: appointments }, { data: doctors }] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('appointments').select('*', { count: 'exact', head: true }),
      supabase.from('appointments').select('*, patient:profiles!patient_id(full_name), doctor:doctors(consultation_fee, profile:profiles(full_name))'),
      supabase.from('doctors').select('*').eq('is_verified', true),
    ]);

    const revenue = (appointments || []).filter(a => a.status === 'completed').reduce((s, a) => s + (a.doctor?.consultation_fee || 0), 0);

    // Monthly earnings
    const monthlyEarnings: Record<string, { total: number; appointments: number }> = {};
    (appointments || []).filter(a => a.status === 'completed').forEach(a => {
      const month = a.scheduled_date?.substring(0, 7) || 'unknown';
      if (!monthlyEarnings[month]) monthlyEarnings[month] = { total: 0, appointments: 0 };
      monthlyEarnings[month].total += a.doctor?.consultation_fee || 0;
      monthlyEarnings[month].appointments += 1;
    });

    const weeklyEarnings: Record<string, number> = {};
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    (appointments || []).filter(a => a.status === 'completed').forEach(a => {
      const day = dayNames[new Date(a.scheduled_date + 'T00:00:00').getDay()];
      weeklyEarnings[day] = (weeklyEarnings[day] || 0) + (a.doctor?.consultation_fee || 0);
    });

    // Today's appointments
    const today = new Date().toISOString().split('T')[0];
    const todayCount = (appointments || []).filter(a => a.scheduled_date === today && a.status !== 'cancelled').length;

    return successResponse({
      totalUsers: totalUsers || 0,
      totalAppointments: totalAppointments || 0,
      activeDoctors: (doctors || []).length,
      revenue,
      todayAppointments: todayCount,
      monthlyEarnings: Object.entries(monthlyEarnings).map(([month, data]) => ({ month, ...data })),
      weeklyEarnings: Object.entries(weeklyEarnings).map(([name, total]) => ({ name, total })),
      recentActivity: (appointments || []).slice(0, 10).map(a => ({
        action: `${a.patient?.full_name} booked with Dr. ${a.doctor?.profile?.full_name}`,
        time: a.created_at,
        type: a.status,
      })),
    });
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}