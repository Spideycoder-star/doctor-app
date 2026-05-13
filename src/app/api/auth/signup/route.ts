import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function POST(request: Request) {
  try {
    const supabase = createServerClient();
    const { email, password, full_name, phone, role, date_of_birth, gender } = await request.json();

    if (!email || !password || !full_name) {
      return errorResponse('Email, password, and name are required', 400);
    }

    const { data: { user }, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name, phone, role: role || 'patient', date_of_birth, gender } },
    });

    if (authError) return errorResponse(authError.message, 400);
    if (!user) return errorResponse('Failed to create account', 400);

    // Auto-create notification preferences
    await supabase.from('notification_preferences').insert({ user_id: user.id });

    return successResponse({ userId: user.id }, 'Account created! Check your email to verify.');
  } catch (err: any) {
    return errorResponse(err.message || 'Signup failed', 500);
  }
}