'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';


const loginSchema = z.object({
  email: z.email('Por favor, introduce un email válido.'),
  password: z.string().min(1, 'La contraseña es requerida.'),
  role: z.enum(['exporter', 'forwarder'], {
    error: 'Debes seleccionar un rol.',
  }),
});
const COOKIE_NAME = 'skymetrics-auth-token';

export async function login(dataForm: { email: string, password: string, role: string  }) {
  const validation = loginSchema.safeParse(dataForm);
  const cookiesRes = await cookies();
  

  if (!validation.success) {
    return { success: false, error: validation.error.flatten().fieldErrors };
  }

  // SIMULAMOS UNA LLAMADA API
  const response = new Response(
    JSON.stringify({
      access_token: 'cfefb169-7271-4e6e-9182-e70df005356d',
      role: dataForm.role, // Usamos el rol del formulario en lugar de uno fijo
      id: 'user123',
      name: 'John Doe',
      email: dataForm.email,
    }),
    {
      status: 200,
      statusText: 'OK',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  );   
    
  const data = await response.json();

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
