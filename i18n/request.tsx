// messages.ts o i18n.ts
import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation'; // Importa notFound

// Define tus locales soportados. Es buena práctica tenerlos centralizados.
const locales = ['es', 'en'];
const defaultLocale = 'es'; // Define un locale por defecto

export default getRequestConfig(async ({ locale }) => {
  // Asegúrate de que 'locale' sea un string.
  // Si 'locale' fuera 'undefined' (muy raro si el routing de next-intl está bien),
  // usaremos el 'defaultLocale'.
  console.log("locale", locale);
  
  const currentLocale = locale ?? defaultLocale;

  // Valida que el 'currentLocale' sea uno de los soportados.
  // Si no lo es, redirige a una página 404.
  if (!locales.includes(currentLocale)) {
    notFound();
  }

  return {
    locale: currentLocale, // Aquí 'locale' ya es definitivamente un string
    messages: (await import(`../messages/${currentLocale}.json`)).default
  };
});