// middleware.ts
import { NextRequest, NextResponse } from 'next/server';
import createIntlMiddleware from 'next-intl/middleware';

// --- CONFIGURACIÓN ---
const COOKIE_NAME = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';
const locales = ['es', 'en'];
const defaultLocale = 'es';

// Rutas que requieren que el usuario NO esté autenticado (ej. login, register)
const publicOnlyRoutes = ['/login', '/register'];

// Rutas que requieren que el usuario SÍ esté autenticado
// Usamos `startsWith` para cubrir sub-rutas como /exporter/details
const protectedRoutes = ['/exporter', '/forwarder', '/booking', '/documents', '/audit', '/calendar', '/offers'];

// --- MIDDLEWARE DE INTERNACIONALIZACIÓN (i18n) ---
const intlMiddleware = createIntlMiddleware({
  locales: locales,
  defaultLocale: defaultLocale,
});


// --- MIDDLEWARE PRINCIPAL ---
export function middleware(request: NextRequest) {
  // 1. Ejecutar el middleware de i18n primero
  // Este se encarga de la detección de idioma y los prefijos en la URL (ej. /es, /en)
  const response = intlMiddleware(request);

  // Si next-intl necesita redirigir (ej. de / a /es), lo hace y terminamos aquí.
  if (response.headers.get('x-middleware-next') === '1') {
      return response;
  }

  // 2. Lógica de autenticación
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const { pathname } = request.nextUrl;

  // Obtenemos la ruta sin el prefijo del idioma para una comparación más sencilla
  const pathnameWithoutLocale = pathname.startsWith(`/${defaultLocale}/`) 
      ? pathname.substring(defaultLocale.length + 1) 
      : (locales.find(loc => pathname.startsWith(`/${loc}/`)) 
          ? pathname.substring(3) 
          : pathname);

  const isAuthenticated = !!token;

  // Comprobar si la ruta actual está protegida
  const isProtectedRoute = protectedRoutes.some(route => pathnameWithoutLocale.startsWith(route));
  
  // Comprobar si la ruta actual es solo para usuarios públicos
  const isPublicOnlyRoute = publicOnlyRoutes.includes(pathnameWithoutLocale);

  // CASO 1: Usuario autenticado intenta acceder a una ruta solo pública (ej. /login)
  // Redirigir al dashboard (página principal protegida).
  if (isAuthenticated && isPublicOnlyRoute) {
    // Mantenemos el prefijo del idioma en la redirección
    return NextResponse.redirect(new URL(`/${request.nextUrl.locale}/exporter`, request.url));
  }

  // CASO 2: Usuario no autenticado intenta acceder a una ruta protegida
  // Redirigir a la página de login.
  if (!isAuthenticated && isProtectedRoute) {
    return NextResponse.redirect(new URL(`/${request.nextUrl.locale}/login`, request.url));
  }

  // 3. Si ninguna regla de auth aplica, continuar con la respuesta del middleware de i18n
  return response;
}


// --- CONFIGURACIÓN DEL MATCHER ---
export const config = {
  // El matcher asegura que el middleware se ejecute en casi todas las rutas,
  // excluyendo archivos estáticos y rutas de API para mayor eficiencia.
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};