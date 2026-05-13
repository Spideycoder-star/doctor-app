import { createServerClient } from '@/lib/supabase/server';
import { successResponse, errorResponse } from '@/lib/api-helpers';

export async function GET(request: Request) {
  try {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from('specialties')
      .select('*')
      .eq('is_active', true)
      .order('name');

    if (error) return errorResponse(error.message);
    return successResponse(data || []);
  } catch (err: any) {
    return errorResponse(err.message, 500);
  }
}