import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware'

const COOKIE_NAME = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';

const protectedRoutes = ['/exporter', '/forwarder', '/reservas', '/documentos', '/auditoria', '/calendario'];
const publicRoutes = ['/login', '/register'];

const intlMiddleware = createIntlMiddleware({
  locales: ['es', 'en'],
  defaultLocale: 'es'
});


export function middleware(request: NextRequest) {
  const response = intlMiddleware(request);

  if (response.headers.get('location')) {
    return response;
  }

  
  const token = request.cookies.get(COOKIE_NAME)?.value;
  let userRole = null;

  if (token) {
    try {
      const userData = JSON.parse(token);
      userRole = userData.role; 
    } catch (e) {
      console.error('Error parsing user data from cookie', e);
    }
  }

  const { pathname } = request.nextUrl;

  const localePrefix = request.nextUrl.pathname.split('/')[1];
  const pathnameWithoutLocale = ['es', 'en'].includes(localePrefix)
    ? '/' + request.nextUrl.pathname.split('/').slice(2).join('/')
    : pathname;


  if (token && publicRoutes.includes(pathnameWithoutLocale)) {
    let redirectPath = userRole === 'forwarder' ? '/forwarder' : '/exporter';

    if (localePrefix && ['es', 'en'].includes(localePrefix)) {
      redirectPath = `/${localePrefix}${redirectPath}`;
    }
    return NextResponse.redirect(new URL(redirectPath, request.url));


  }

  const isProtectedRoute = protectedRoutes.some(route => pathnameWithoutLocale.startsWith(route));
  if (!token && isProtectedRoute) {
    const redirectPath = localePrefix && ['es', 'en'].includes(localePrefix) ? `/${localePrefix}/login` : '/login';
    return NextResponse.redirect(new URL(redirectPath, request.url));
  }

  return response || NextResponse.next();

}

export const config = {
  matcher: [
    // Match only internationalized pathnames and all other paths
    '/',
    '/(es|en)/:path*', // next-intl matcher
    '/((?!_next/static|_next/image|favicon.ico).*)', // original authentication matcher
  ],

};
