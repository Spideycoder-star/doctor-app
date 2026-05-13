import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function POST(request: Request) {
  try {
    const supabase = createServerClient();
    const { email, password } = await request.json();

    if (!email || !password) return errorResponse('Email and password are required', 400);

    const { data: { user, session }, error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) return errorResponse(authError.message, 401);
    if (!user) return errorResponse('Login failed', 401);
    if (!session) return errorResponse('No active session', 401);

    // Get user profile
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

    return successResponse({
      user: { id: user.id, email: user.email },
      profile,
      session: {
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        expires_at: session.expires_at,
      },
    }, 'Login successful');
  } catch (err: any) {
    return errorResponse(err.message || 'Login failed', 500);
  }
}