'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

const loginSchema = z.object({
  token: z.string().min(10, { message: 'El token es requerido y debe ser válido.' }),
});

const COOKIE_NAME = 'skymetrics-auth-token';

export async function login(data: { token: string }) {
  const validation = loginSchema.safeParse(data);
  const cookiesRes = await cookies();
  console.log("validation", validation);
  

  if (!validation.success) {
    return { success: false, error: validation.error.flatten().fieldErrors };
  }

  const { token } = validation.data;

  try {
    cookiesRes.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/',
      sameSite: 'lax',
    });

  } catch (error) {
    console.error('Error al guardar la cookie:', error);
    return { success: false, error: 'No se pudo iniciar sesión. Inténtalo de nuevo.' };
  }
  
  redirect('/exporter');
  //redirect('/forwarder');
}

export async function logout() {
  const cookiesRes = await cookies();
  try {
    // Elimina la cookie
    cookiesRes.delete(COOKIE_NAME);
  } catch (error) {
    console.error('Error al cerrar sesión:', error);
    return { success: false, error: 'No se pudo cerrar sesión.' };
  }
  
  redirect('/login');
}

export async function getUserSession() {
    //const cookiesRes = await cookies();
    // const token = cookiesRes.get(COOKIE_NAME)?.value;
    // if (!token) {
    //     return { isAuthenticated: false, user: null };
    // }

   // const decoded = jwt.decode(token);
    return { isAuthenticated: true, user: { /* datos decodificados */ } };
}
