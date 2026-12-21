import { NextResponse } from 'next/server';

const football = 'football.glenadamson.co.uk';
const legacy = new Set(['/football', '/football-login']);

export function proxy(request) {
  const host = request.headers.get('host')?.split(':')[0].toLowerCase();
  const path = request.nextUrl.pathname;
  if (host !== football) {
    if (legacy.has(path) && host !== 'localhost' && host !== '127.0.0.1') {
      return NextResponse.redirect('https://' + football + '/', 307);
    }
    if (path === '/api/football-session' && host !== 'localhost' && host !== '127.0.0.1') {
      return new NextResponse(null, {status: 404});
    }
    return NextResponse.next();
  }

  // The destination still checks the football session before loading any results.
  let response;
  if (path === '/') {
    const target = request.nextUrl.clone();
    target.pathname = '/football';
    response = NextResponse.rewrite(target);
  } else if (legacy.has(path) || path === '/api/football-session') {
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
    {
      source: '/((?!_next/static/|favicon.ico|favicon-32.png|apple-touch-icon.png).*)',
      has: [{type: 'host', value: 'football\\.glenadamson\\.co\\.uk'}],
    },
  ],
};
