import { createServerClient } from '@supabase/ssr';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const DASHBOARD_PATHS = ['/dashboard/:path*', '/doctor/:path*', '/admin/:path*'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options?: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  );

  const { data: { session } } = await supabase.auth.getSession();

  // Public pages — redirect logged-in users away from auth pages
  if (pathname === '/auth/login' || pathname === '/auth/signup') {
    if (session) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
      if (!profile) { await supabase.auth.signOut(); supabaseResponse = NextResponse.redirect(new URL('/auth/login', request.url)); return supabaseResponse; }
      if (profile.role === 'admin') { supabaseResponse = NextResponse.redirect(new URL('/admin/dashboard', request.url)); return supabaseResponse; }
      if (profile.role === 'doctor') { supabaseResponse = NextResponse.redirect(new URL('/doctor/dashboard', request.url)); return supabaseResponse; }
      supabaseResponse = NextResponse.redirect(new URL('/dashboard', request.url)); return supabaseResponse;
    }
    return supabaseResponse;
  }

  // Dashboard — auth + role check
  if (DASHBOARD_PATHS.some(p => pathname.startsWith(p.replace(':path*', '')))) {
    if (!session) {
      const url = new URL('/auth/login', request.url);
      url.searchParams.set('redirectTo', pathname);
      supabaseResponse = NextResponse.redirect(url);
      return supabaseResponse;
    }

    const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
    if (!profile) { await supabase.auth.signOut(); supabaseResponse = NextResponse.redirect(new URL('/auth/login', request.url)); return supabaseResponse; }

    if (pathname.startsWith('/dashboard') && profile.role !== 'patient') {
      supabaseResponse = NextResponse.redirect(new URL(profile.role === 'admin' ? '/admin/dashboard' : '/doctor/dashboard', request.url));
      return supabaseResponse;
    }
    if (pathname.startsWith('/doctor') && profile.role !== 'doctor') {
      supabaseResponse = NextResponse.redirect(new URL(profile.role === 'admin' ? '/admin/dashboard' : '/dashboard', request.url));
      return supabaseResponse;
    }
    if (pathname.startsWith('/admin') && profile.role !== 'admin') {
      supabaseResponse = NextResponse.redirect(new URL(profile.role === 'doctor' ? '/doctor/dashboard' : '/dashboard', request.url));
      return supabaseResponse;
    }
    return supabaseResponse;
  }

  // Home — redirect logged-in users to their dashboard
  if (pathname === '/') {
    if (session) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).single();
      if (profile?.role === 'admin') { supabaseResponse = NextResponse.redirect(new URL('/admin/dashboard', request.url)); return supabaseResponse; }
      if (profile?.role === 'doctor') { supabaseResponse = NextResponse.redirect(new URL('/doctor/dashboard', request.url)); return supabaseResponse; }
      supabaseResponse = NextResponse.redirect(new URL('/dashboard', request.url)); return supabaseResponse;
    }
    return supabaseResponse;
  }

  return supabaseResponse;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};