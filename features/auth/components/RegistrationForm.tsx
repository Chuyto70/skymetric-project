/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { registerUser } from '@/lib/auth.actions';
import { toast } from 'sonner';

// 1. Esquema de validación con Zod, basado en tus modelos Pydantic
const formSchema = z
  .object({
    // User fields
    firstName: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
    lastName: z.string().min(2, 'El apellido debe tener al menos 2 caracteres.'),
    email: z.string().email('Email inválido.'),
    phone: z.string().min(5, 'Número de teléfono inválido.'),
    role: z.enum(['forwarder', 'exporter', 'admin']),
    password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
    passwordConfirm: z.string(),

    // Company fields
    companyName: z.string().min(2, 'El nombre de la empresa es requerido.'),
    companyTaxId: z.string().min(5, 'El RUT o ID tributario es requerido.'),
    companyType: z.enum(['freight_forwarder', 'exporter', 'logistics', 'other']),
    
    // Address fields
    street: z.string().min(3, 'La calle es requerida.'),
    city: z.string().min(2, 'La ciudad es requerida.'),
    state: z.string().min(2, 'El estado/provincia es requerido.'),
    postalCode: z.string().min(3, 'El código postal es requerido.'),
    country: z.string().min(2, 'El país es requerido.'),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'Las contraseñas no coinciden.',
    path: ['passwordConfirm'], // Asigna el error al campo de confirmación
  });

export function RegistrationForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 2. Definir el formulario con React Hook Form y Zod
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      role: 'exporter',
      password: '',
      passwordConfirm: '',
      companyName: '',
      companyTaxId: '',
      companyType: 'exporter',
      street: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
    },
  });

  // 3. Lógica para manejar el envío del formulario
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);

    // Construimos el payload que espera la API, anidando los objetos
    const payload = {
        // UserCreate data
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        phone: values.phone,
        role: values.role,
        password: values.password,
        password_confirm: values.passwordConfirm,
        // Company data (la API debe procesar esto)
        company: {
            name: values.companyName,
            tax_id: values.companyTaxId,
            company_type: values.companyType,
            phone: values.phone,
            email: values.email,
            address: {
                street: values.street,
                city: values.city,
                state: values.state,
                postal_code: values.postalCode,
                country: values.country,
            },
        },
    };

    try {
      const response = await registerUser({ email: values.email, password: values.password, user_type: values.role });


      if (!response.success) {
        toast.error('Error en el registro: ' + (response.error || 'Error desconocido'));
        throw new Error(response.message || 'Ocurrió un error en el registro.');
      }

      // Registro exitoso, redirigir al login
      router.push('/login?registered=true');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto my-8">
      <CardHeader>
        <CardTitle>Crear una Cuenta</CardTitle>
        <CardDescription>
          Completa el formulario para registrarte en Skymetrics.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {error && (
              <Alert variant="destructive">
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* SECCIÓN: INFORMACIÓN DE USUARIO */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Información de Usuario</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre</FormLabel>
                    <FormControl><Input placeholder="Juan" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="lastName" render={({ field }) => (
                   <FormItem>
                    <FormLabel>Apellido</FormLabel>
                    <FormControl><Input placeholder="Pérez" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <FormField control={form.control} name="email" render={({ field }) => (
                   <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input type="email" placeholder="juan.perez@ejemplo.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="phone" render={({ field }) => (
                   <FormItem>
                    <FormLabel>Teléfono</FormLabel>
                    <FormControl><Input placeholder="+56 9 1234 5678" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="password" render={({ field }) => (
                   <FormItem>
                    <FormLabel>Contraseña</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="passwordConfirm" render={({ field }) => (
                   <FormItem>
                    <FormLabel>Confirmar Contraseña</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="role" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tu Rol</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona tu rol" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="exporter">Exportador</SelectItem>
                        <SelectItem value="forwarder">Agente de Carga</SelectItem>
                        {/* El rol de Admin probablemente no debería ser auto-asignado */}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
            </div>

            {/* SECCIÓN: INFORMACIÓN DE LA EMPRESA */}
            <div className="space-y-4 pt-4 border-t">
              <h3 className="text-lg font-medium">Información de la Empresa</h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <FormField control={form.control} name="companyName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nombre de la Empresa</FormLabel>
                    <FormControl><Input placeholder="Exportaciones Globales S.A." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                 <FormField control={form.control} name="companyTaxId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>RUT / ID Tributario</FormLabel>
                    <FormControl><Input placeholder="76.123.456-7" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                  <FormField control={form.control} name="companyType" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Tipo de Empresa</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Selecciona un tipo" /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="freight_forwarder">Agente de Carga</SelectItem>
                        <SelectItem value="exporter">Exportador</SelectItem>
                        <SelectItem value="logistics">Logística</SelectItem>
                        <SelectItem value="other">Otro</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
            </div>
            
            {/* SECCIÓN: DIRECCIÓN */}
            <div className="space-y-4 pt-4 border-t">
               <h3 className="text-lg font-medium">Dirección de la Empresa</h3>
                 <FormField control={form.control} name="street" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Calle y Número</FormLabel>
                    <FormControl><Input placeholder="Av. del Libertador 1234" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}/>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField control={form.control} name="city" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ciudad</FormLabel>
                      <FormControl><Input placeholder="Buenos Aires" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                  <FormField control={form.control} name="state" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Provincia / Estado</FormLabel>
                      <FormControl><Input placeholder="CABA" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                  <FormField control={form.control} name="postalCode" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Código Postal</FormLabel>
                      <FormControl><Input placeholder="C1426" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                  <FormField control={form.control} name="country" render={({ field }) => (
                    <FormItem>
                      <FormLabel>País</FormLabel>
                      <FormControl><Input placeholder="Argentina" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}/>
                </div>
            </div>


            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrarse
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
