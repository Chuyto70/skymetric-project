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
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { registerUser } from '@/lib/auth.actions';
import { toast } from 'sonner';
import { ErrorApiResponse } from '@/lib/types';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

// 1. Esquema de validación con Zod, adaptado a la nueva estructura del backend.


export function RegistrationForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const t = useTranslations();

  const formSchema = z
  .object({
    firstName: z.string().min(2, t('form_validation.firstNameMinLength')),
    lastName: z.string().min(2, t('form_validation.lastNameMinLength')),
    email: z.string().email(t('form_validation.invalidEmail')),
    phoneNumber: z.string().min(5, t('form_validation.invalidPhoneNumber')),
    userType: z.enum(['forwarder', 'exporter']),
    rut: z.string().min(5, t('form_validation.rutRequired')),
    password: z.string().min(8, t('form_validation.passwordMinLength')),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: t('form_validation.passwordsMismatch'),
    path: ['passwordConfirm'], // Asigna el error al campo de confirmación
  });

  // 2. Definir el formulario con React Hook Form y el nuevo schema de Zod
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phoneNumber: '',
      userType: 'exporter',
      rut: '',
      password: '',
      passwordConfirm: '',
    },
    mode: 'onChange',
  });

  // 3. Lógica para manejar el envío del formulario con el payload simplificado
  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    setError(null);

    // Construimos el payload que espera el backend
    const payload = {
        user_type: values.userType,
        rut: values.rut,
        first_name: values.firstName,
        last_name: values.lastName,
        email: values.email,
        phone_number: values.phoneNumber,
        password: values.password,
    };

    try {
      // La función registerUser ahora recibe el payload directamente
      const response = await registerUser(payload);

      if (!response.success) {
        const errorMessage = response.error?.detail || t('registration_form.unknownErrorMessage');
        toast.error(t('registration_form.registrationErrorMessage') + errorMessage);
        // Lanzamos el error para que sea capturado por el bloque catch
        throw new Error(response.message || t('registration_form.registrationGenericError'));
      }

      // Si el registro es exitoso, mostramos un toast y redirigimos
      toast.success(t('registration_form.registrationSuccessToast'));
      router.push('/login?registered=true');

    } catch (err) {
      // Capturamos el error y lo mostramos en el estado
      const apiError = err as ErrorApiResponse;
      setError(apiError.detail || (err as Error).message || t('registration_form.registrationFailed'));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl mx-auto my-8">
      <CardHeader>
        <CardTitle>{t('registration_form.cardTitle')}</CardTitle>
        <CardDescription>
          {t('registration_form.cardDescription')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertTitle>{t('registration_form.errorTitle')}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* Campos del formulario simplificados */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField control={form.control} name="firstName" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('registration_form.firstNameLabel')}</FormLabel>
                  <FormControl><Input placeholder={t('registration_form.firstNamePlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="lastName" render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t('registration_form.lastNameLabel')}</FormLabel>
                  <FormControl><Input placeholder={t('registration_form.lastNamePlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                  <FormLabel>{t('registration_form.emailLabel')}</FormLabel>
                  <FormControl><Input type="email" placeholder={t('registration_form.emailPlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t('registration_form.phoneNumberLabel')}</FormLabel>
                  <FormControl><Input placeholder={t('registration_form.phoneNumberPlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
               <FormField control={form.control} name="rut" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('registration_form.rutLabel')}</FormLabel>
                  <FormControl><Input placeholder={t('registration_form.rutPlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t('registration_form.passwordLabel')}</FormLabel>
                  <FormControl><Input type="password" placeholder={t('registration_form.passwordPlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="passwordConfirm" render={({ field }) => (
                  <FormItem>
                  <FormLabel>{t('registration_form.passwordConfirmLabel')}</FormLabel>
                  <FormControl><Input type="password" placeholder={t('registration_form.passwordConfirmPlaceholder')} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}/>
              <FormField control={form.control} name="userType" render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>{t('registration_form.userTypeLabel')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger><SelectValue placeholder={t('registration_form.userTypePlaceholder')} /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="exporter">{t('registration_form.exporterOption')}</SelectItem>
                      <SelectItem value="forwarder">{t('registration_form.forwarderOption')}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}/>
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('registration_form.submitButton')}
            </Button>
          </form>
        </Form>
        {/* Componente para volver al login */}
        <CardFooter className="flex justify-center mt-2">
          <p className="text-sm text-muted-foreground">
            {t('registration_form.alreadyHaveAccount')}{' '}
            <Link href="/login" className="text-primary hover:underline">
              {t('registration_form.signInLink')}
            </Link>
          </p>
        </CardFooter>
      </CardContent>
    </Card>
  );
}