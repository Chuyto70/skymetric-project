import type { Metadata } from "next";
import ThemeRegistry from "@/providers/ThemeRegistry";
import '../globals.css'; 
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";


export const metadata: Metadata = {
  title: "Skymetrics - Air Cargo Logistics Platform",
  description: "Freight Search and Management",
};
interface Props {
  children: React.ReactNode;
  //Convertr parametro params a una promesa
  params: Promise<{ locale: string }>;
}




const locales = ['es', 'en'];




export default async function RootLayout({ children, params }: Props) {
  const { locale } = await params;

  let messages;

  try {
    // 1. Validar el locale
    if (!locales.includes(locale)) {
      notFound(); // Si el locale no es válido, muestra una página 404
    }

    // 2. Cargar los mensajes dinámicamente
    // Asegúrate de que la ruta a tus archivos .json sea correcta
    messages = (await import(`../../messages/${locale}.json`)).default;
  } catch (error) {
    // Manejo de errores si el archivo de mensajes no se encuentra
    console.error(`Error loading messages for locale ${locale}:`, error);
    notFound(); // O puedes redirigir a un locale por defecto, etc.
  }

  return (
    <html lang={locale}>
      <body>
        <ThemeRegistry>
           <NextIntlClientProvider locale={locale}  messages={messages}>
              {children}
           </NextIntlClientProvider>
        </ThemeRegistry>
        <Toaster />
      </body>
    </html>
  );
}