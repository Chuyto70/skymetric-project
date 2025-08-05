"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "./ui/button"
import { cn } from "../lib/utils"

export function LanguageSwitcher({ currentLocale }: { currentLocale: string }) {
  const pathname = usePathname();

  const getLocalizedPath = (locale: string) => {
    // Elimina el locale actual del path para evitar /es/en/ruta
    const pathWithoutLocale = pathname.startsWith(`/${currentLocale}`)
      ? pathname.substring(`/${currentLocale}`.length)
      : pathname;
    
    return `/${locale}${pathWithoutLocale || '/'}`;
  };
  
  return (
    <div className="flex items-center border rounded-md">
       <Link href={getLocalizedPath('en')} passHref>
        <Button
            variant="ghost"
            size="sm"
            className={cn(
                "rounded-r-none",
                currentLocale === 'en' && 'bg-primary text-primary-foreground'
            )}
        >
            EN
        </Button>
       </Link>
       <Link href={getLocalizedPath('es')} passHref>
            <Button
                variant="ghost"
                size="sm"
                className={cn(
                    "rounded-l-none",
                    currentLocale === 'es' && 'bg-primary text-primary-foreground'
                )}
            >
                ES
            </Button>
       </Link>
    </div>
  )
}