import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { neon } from '@neondatabase/serverless';

export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const slug = url.pathname.slice(1); // Remove leading slash

  // 1. Skip if it's the homepage (Admin Dashboard) or Next.js internals
  if (slug === '' || slug.startsWith('_next') || slug.startsWith('api') || slug === 'favicon.ico') {
    return NextResponse.next();
  }

  // 2. Connect to DB (Edge Compatible)
  const sql = neon(process.env.DATABASE_URL!);

  try {
    // 3. Fetch the link
    const result = await sql`
        UPDATE links 
        SET visits = visits + 1 
        WHERE slug = ${slug} 
        RETURNING url
    `;

    // 4. Redirect if found
    if (result && result.length > 0) {
      return NextResponse.redirect(result[0].url);
    }
  } catch (error) {
    console.error("Middleware Error:", error);
  }

  // 5. If not found, stay on page (which will likely 404)
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
};
