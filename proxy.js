import { NextResponse } from 'next/server';

const football = 'football.glenadamson.co.uk';
const growth = 'growth.glenadamson.co.uk';
const legacy = new Set(['/football', '/football-login']);
const growthApis = new Set(['/api/growth-session', '/api/growth-record']);

export function proxy(request) {
  const host = request.headers.get('host')?.split(':')[0].toLowerCase();
  const path = request.nextUrl.pathname;
  if (host === 'localhost' || host === '127.0.0.1') return NextResponse.next();
  if (host !== football && host !== growth) {
    if (path === '/growth' || (path === '/login' && request.nextUrl.searchParams.get('next') === '/growth')) {
      return NextResponse.redirect('https://' + growth + '/', 307);
    }
    if (legacy.has(path)) {
      return NextResponse.redirect('https://' + football + '/', 307);
    }
    if (path === '/api/football-session' || growthApis.has(path)) {
      return new NextResponse(null, {status: 404});
    }
    return NextResponse.next();
  }

  // Each page enforces its own sessions before reading private data.
  const allowed = host === football
    ? legacy.has(path) || path === '/api/football-session'
    : growthApis.has(path) || ['/growth', '/login', '/api/master-session'].includes(path);
  let response;
  if (path === '/') {
    const target = request.nextUrl.clone();
    target.pathname = host === football ? '/football' : '/growth';
    response = NextResponse.rewrite(target);
  } else if (allowed) {
    response = NextResponse.next();
  } else {
    response = new NextResponse(null, {status: 404});
  }
  response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  matcher: [
    '/football', '/football-login', '/api/football-session',
    '/growth', '/login', '/api/growth-session', '/api/growth-record',
    {
      source: '/((?!_next/static/|favicon.ico|favicon-32.png|apple-touch-icon.png).*)',
      has: [{type: 'host', value: '(?:football|growth)\\.glenadamson\\.co\\.uk'}],
    },
  ],
};
