/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
import { login } from '@/lib/auth.actions'; // Tu Server Action
import Link from 'next/link';
import { useTranslations } from 'next-intl';



export function LoginForm() {
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const t = useTranslations();
  const router = useRouter();

  const loginSchema = z.object({
  email: z.string().email(t('login_validation.invalidEmail')),
  password: z.string().min(1, t('login_validation.passwordRequired')),
});

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  async function onSubmit(dataForm: z.infer<typeof loginSchema>) {
    setIsLoading(true);
    setError(null);
    setSuccessMessage(null);
  
    try {
      const result = await login({ email: dataForm.email, password: dataForm.password });
  
      if (result.success) {
        // Recargamos para que el middleware automáticamente lleve al panel
        window.location.reload();
      } else {
        setError(result.error || t('login_form.errorMessageIncorrectCredentials'));
      }
    } catch (err: any) {
      console.error('Unexpected error during login:', err);
      setError(t('login_form.errorMessageIncorrectCredentials'));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    if (searchParams.get('registered') === 'true') {
      setSuccessMessage(t('login_form.successMessageRegistered'));
    }
  }, [searchParams]);
  return (
    <Card className="w-full max-w-sm">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">{t('login_form.cardTitle')}</CardTitle>
        <CardDescription>{t('login_form.cardDescription')}</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertTitle>{t('login_form.errorTitleLogin')}</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            {successMessage && (
              <Alert>
                <AlertTitle>{t('login_form.successTitle')}</AlertTitle>
                <AlertDescription>{successMessage}</AlertDescription>
              </Alert>
            )}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('login_form.emailLabel')}</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder={t('login_form.emailPlaceholder')}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('login_form.passwordLabel')}</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder={t('login_form.passwordPlaceholder')} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t('login_form.submitButton')}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex justify-center">
        <p className="text-sm text-muted-foreground">
          {t('login_form.noAccountYet')}{' '}
          <Link href="/register" className="text-primary hover:underline">
            {t('login_form.registerLink')}
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}
