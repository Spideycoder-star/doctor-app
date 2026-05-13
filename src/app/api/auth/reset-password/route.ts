import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function POST(request: Request) {
  try {
    const supabase = createServerClient();
    const { password } = await request.json();

    if (!password) return errorResponse('Password required', 400);
    if (password.length < 8) return errorResponse('Password must be at least 8 characters', 400);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    if (error) return errorResponse(error.message, 400);
    return successResponse({}, 'Password updated successfully');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}