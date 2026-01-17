import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Temporarily disable middleware to fix login issues
// This allows authentication to work without redirect loops
export async function middleware(request: NextRequest) {
    // Allow all requests to pass through
    return NextResponse.next();
}

export const config = {
    matcher: ['/dashboard/:path*', '/campaigns/:path*', '/assets/:path*', '/calendar/:path*', '/ai-generate/:path*'],
};
