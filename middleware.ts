// 관리자 라우트 보호
// 1) 배포에서는 관리자 화면과 관리자 API를 없는 주소(404)처럼 숨깁니다.
//    ADMIN_ENABLED=true 이거나 내 컴퓨터(npm run dev)일 때만 열립니다.
// 2) 열려 있을 때는 인증되지 않은 방문자를 로그인 페이지로 보냅니다.
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionValue,
} from './src/lib/admin-auth';

function adminEnabled() {
  return process.env.ADMIN_ENABLED === 'true' || process.env.NODE_ENV === 'development';
}

function isAdminLoginPath(pathname: string) {
  return pathname === '/admin/login';
}

function isAdminApiPath(pathname: string) {
  return pathname === '/api/admin' || pathname.startsWith('/api/admin/');
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!adminEnabled()) {
    if (isAdminApiPath(pathname)) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }
    // 존재하지 않는 경로로 바꿔 보내 사이트의 404 화면을 그대로 보여줍니다.
    return NextResponse.rewrite(new URL('/__not-found', request.url));
  }

  if (isAdminApiPath(pathname) || isAdminLoginPath(pathname)) {
    return NextResponse.next();
  }

  const sessionCookie = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;

  if (!sessionCookie || !process.env.ADMIN_ACCESS_CODE?.trim()) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  const expectedSession = await createAdminSessionValue();

  if (sessionCookie !== expectedSession) {
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin', '/admin/:path*', '/api/admin', '/api/admin/:path*'],
};
