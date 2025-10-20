/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import apiClient from './api';
import { ErrorApiResponse, IAuthUserRegister, RegisterUserResponse } from './types';


const loginSchema = z.object({
  email: z.email('Por favor, introduce un email válido.'),
  password: z.string().min(1, 'La contraseña es requerida.'),
  // role: z.enum(['exporter', 'forwarder'], {
  //   error: 'Debes seleccionar un rol.',
  // }),
});
const COOKIE_NAME = 'skymetrics-auth-token';

export async function login(dataForm: { email: string, password: string }) {
  const validation = loginSchema.safeParse(dataForm);
  if (!validation.success) {
    const errorDetails = validation.error.flatten().fieldErrors;
    console.error('Error de validación:', errorDetails);
    return { success: false, error: 'Datos de entrada no válidos.' };
  }

  try {
    const cookiesRes = await cookies();
    const payload = new URLSearchParams();
    payload.append('username', dataForm.email);
    payload.append('password', dataForm.password);

    const response = await apiClient.post('/auth/token', payload, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
      },
    });

    const data = response.data;

    const dataToCookie = JSON.stringify({
      access_token: data.access_token,
      role: data.user.user_type,
      id: data.user.id,
      name: data.user.first_name,
      email: data.user.email,
    });

    cookiesRes.set(COOKIE_NAME, dataToCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 días
      path: '/',
      //domain: process.env.NODE_ENV === 'production' ? '.vexelcode.cl' : undefined,
      sameSite: 'lax',
    });
    console.log("Datos del usuario almacenados en la cookie:", dataToCookie);
    console.log("DATA", data);
    
    // Devolvemos el tipo de usuario para que el componente lo use
    return { success: true, role: data.user };

  } catch (error) {
    console.error('Error durante el proceso de login:', error);
    const errorMessage = (error as any)?.detail || 'Error en el inicio de sesión. Credenciales incorrectas.';
    return { success: false, error: errorMessage };
  }
}




// {
//   "user_type": "forwarder",
//   "rut": "string",
//   "first_name": "string",
//   "last_name": "string",
//   "email": "user@example.com",
//   "phone_number": "string",
//   "password": "string"
// }

export async function registerUser(dataForm: IAuthUserRegister): Promise<RegisterUserResponse> {
  // De momento hacemos un registro basico con esto ya que el backend aun le falta 
  try {
    
    const response = await apiClient.post('/users/', {
      email: dataForm.email,
      password: dataForm.password,
      user_type: dataForm.user_type,
      rut: dataForm.rut,
      first_name: dataForm.first_name,
      last_name: dataForm.last_name,
      phone_number: dataForm.phone_number,
    });
  
    if(response.status === 201) {
      return { success: true, message: 'Registro exitoso.' };
    }
    return { success: false, message: 'Error al registrar el usuario.' };
  } catch (error: ErrorApiResponse | any) {
    const apiError = error as ErrorApiResponse;
    return { success: false, error: apiError, message: 'Error de la API' };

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
