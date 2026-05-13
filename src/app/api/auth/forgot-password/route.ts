import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function POST(request: Request) {
  try {
    const supabase = createServerClient();
    const { email } = await request.json();

    if (!email) return errorResponse('Email is required', 400);

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/auth/reset-password`,
    });

    if (error) return errorResponse(error.message, 400);
    return successResponse({}, 'Password reset email sent');
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}