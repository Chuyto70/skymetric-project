'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import apiClient from './api';
import { error } from 'console';


const loginSchema = z.object({
  email: z.email('Por favor, introduce un email válido.'),
  password: z.string().min(1, 'La contraseña es requerida.'),
  // role: z.enum(['exporter', 'forwarder'], {
  //   error: 'Debes seleccionar un rol.',
  // }),
});
const COOKIE_NAME = 'skymetrics-auth-token';

export async function login(dataForm: { email: string, password: string, role: string  }) {
  const validation = loginSchema.safeParse(dataForm);
  const cookiesRes = await cookies();
  

  if (!validation.success) {
    return { success: false, error: validation.error.flatten().fieldErrors };
  }

  const response = await apiClient.post('/auth/token', {
    email: dataForm.email,
    password: dataForm.password,
  });

  const data = await response.data;

  const {  access_token, role, id, name, email } = data;

  const dataToCookie = JSON.stringify({
    access_token,
    role,
    id,
    name,
    email,
  });
   
  try {
    cookiesRes.set(COOKIE_NAME, dataToCookie, {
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
  
  //redirect('/exporter');
  if (role === 'exporter') {
    redirect('/exporter');
  } else {
    redirect('/forwarder');
  }
}

export async function registerUser(dataForm: { email: string, password: string, user_type: string }) {
  // De momento hacemos un registro basico con esto ya que el backend aun le falta 
  try {
    
    const response = await apiClient.post('/users/', {
      email: dataForm.email,
      password: dataForm.password,
      user_type: dataForm.user_type,
    });
  
    if(response.status === 201) {
      return { success: true, message: 'Registro exitoso.' };
    }
    return { success: false, message: 'Error al registrar el usuario.' };
  } catch (error) {
    console.error('Error al registrar el usuario:', error);
    return { success: false, message: 'Error al registrar el usuario.', error: error };
  }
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
    const cookieName = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';
    const cookiesRes = await cookies();

    const userData = cookiesRes.get(cookieName)?.value || '{}';
    const userDataParsed = JSON.parse(userData);

    return { isAuthenticated: true, user: userDataParsed };
}
