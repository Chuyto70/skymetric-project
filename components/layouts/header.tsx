"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CircleUser, Menu, LogOut, Settings, User,
  PackageOpen, Search, FileText, BarChart, Briefcase, ClipboardList } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { JSX } from "react"
import { montserrat } from "@/lib/fonts"
import { useLocale, useTranslations } from "next-intl"
import { logout } from "@/lib/auth.actions"
import { IUser } from "@/lib/types"

const navIcons: Record<string, JSX.Element> = {
  "Mis Embarques": <PackageOpen className="w-4 h-4" />,
  "Demandas": <ClipboardList className="w-4 h-4" />,
  "Mis Ofertas": <Briefcase className="w-4 h-4" />,
  "Procesos Administrativos": <FileText className="w-4 h-4" />,
  "Buscar Espacio": <Search className="w-4 h-4" />,
  "Publicar Solicitud": <ClipboardList className="w-4 h-4" />,
  "Mis Reportes": <BarChart className="w-4 h-4" />,
}

// Definimos los tipos para los enlaces de navegación
type NavLink = {
  href: string
  label: string
  badge?: string // Para mostrar notificaciones o contadores
}

export function Header({ user }: {user: IUser}) {

  const t = useTranslations('Header');
  const locale = useLocale();
  const pathname = usePathname()
  const { role, name, email  } = user

  // Menú para el rol "Forwarder"
const forwarderNavLinks: NavLink[] = [
  { href: "/forwarder", label: t("requests") },
  { href: "/forwarder/shipments", label: t("shipments") },
  { href: "/forwarder/offers", label: t("offers") },
  { href: "/forwarder/admin", label: t("adminProcesses") },
]

// Menú para el rol "Exporter"
const exporterNavLinks: NavLink[] = [
  { href: "/exporter", label: t("Espacios") },
  { href: "/exporter/publish", label: t("Solicitud") },
  { href: "/exporter/shipments", label: t("Embarques") },
  { href: "/exporter/reports", label: t("Reportes") },
]
  const navLinks = role === "forwarder" ? forwarderNavLinks : exporterNavLinks

  const isActiveLink = (href: string) => {    
    // Normalizamos el pathname eliminando el prefijo del locale
    const normalizedPathname = pathname.startsWith(`/${locale}`) 
      ? pathname.substring(`/${locale}`.length) 
      : pathname;
      
    // Si la ruta raíz es '/', el substring puede dejar una cadena vacía.
    // Aseguramos que la ruta raíz sea tratada como '/'
    const finalPathname = normalizedPathname === '' ? '/' : normalizedPathname;
    
    // Comparamos el href (que no tiene locale) con el pathname normalizado
    return finalPathname === href;
  };


  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        {/* Logo y Navegación Principal (Desktop) */}
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-8 flex items-center space-x-2">
            <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white ${montserrat.variable} font-montserrat`}>
              S
            </div>
          <span className={`hidden font-bold text-xl lg:inline-block bg-gradient-to-r from-blue-500 to-blue-700 text-transparent bg-clip-text ${montserrat.variable} font-montserrat`}>Skymetrics</span>
          </Link>
          <nav className="flex items-center space-x-1">
            {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors group focus:outline-none",
                isActiveLink(link.href) ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
              aria-current={isActiveLink(link.href) ? "page" : undefined}
            >
              {/* Icono a la izquierda */}
              {navIcons[link.label] ?? <CircleUser className="w-4 h-4 opacity-50" />}
              <span>{link.label}</span>
              {link.badge && (
                <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs group-hover:scale-110 transition-transform duration-100">
                  {link.badge}
                </Badge>
              )}
              {isActiveLink(link.href) && (
                <div className="absolute bottom-1 left-1/2 h-0.5 w-4 -translate-x-1/2 bg-primary rounded-full shadow" />
              )}
            </Link>
            ))}
          </nav>
        </div>

        {/* Menú Móvil */}
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              className="mr-2 px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
            >
              <Menu className="h-6 w-6" />
              <span className="sr-only">Toggle Menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="pr-0">
            <div className="px-7 pt-7">
              <Link href="/" className="flex items-center space-x-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white ${montserrat.variable} font-montserrat`}>
              S
            </div>
                <span className={`font-bold text-xl lg:inline-block bg-gradient-to-r from-blue-500 to-blue-700 text-transparent bg-clip-text ${montserrat.variable} font-montserrat`}>Skymetrics</span>
              </Link>
            </div>
            <div className="my-4 h-px bg-border" />
            <div className="px-3">
              <div className="space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "flex items-center gap-2 justify-between rounded-md px-3 py-2 text-sm font-medium group transition-colors",
                      isActiveLink(link.href) ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                    )}
                    aria-current={isActiveLink(link.href) ? "page" : undefined}
                  >
                    <span className="flex items-center gap-2">
                      {navIcons[link.label] ?? <CircleUser className="w-4 h-4 opacity-50" />}
                      {link.label}
                    </span>
                    {link.badge && (
                      <Badge variant="secondary" className="h-5 px-1.5 text-xs group-hover:scale-110 transition-transform">
                        {link.badge}
                      </Badge>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </SheetContent>
        </Sheet>

        {/* Logo móvil */}
        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <Link href="/" className="flex items-center space-x-2 md:hidden">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white">
              S
            </div>
            
            </Link>
          </div>

          {/* Menú de Usuario */}
          <nav className="flex items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild style={{ padding: 0 }}>
                <Button
                  variant="ghost"
                  className="relative h-9 w-9 rounded-full border-2 border-transparent hover:border-border"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center">
                    <CircleUser className="h-8 w-8 text-white" />
                  </div>
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center gap-2">
                      
                      <div className="flex flex-col space-y-1 min-w-">
                        <p className="text-sm font-medium leading-none ">{name}</p>
                        <p className="text-xs leading-none text-muted-foreground">{email}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Badge variant="outline" className="text-xs capitalize">
                        {role}
                      </Badge>
                    </div>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Configuración</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-red-600 focus:text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar Sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </nav>
        </div>
      </div>
    </header>
  )
}
