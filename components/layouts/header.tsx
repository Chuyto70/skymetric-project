"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { 
  LogOut, 
  Settings, 
  User,
  Package, 
  Search, 
  ClipboardList, 
  LayoutDashboard,
  Bell,
  ChevronDown,
  ListOrdered,
  Store
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"
import { JSX } from "react"
import { montserrat } from "@/lib/fonts"
import { useLocale, useTranslations } from "next-intl"
import { logout } from "@/lib/auth.actions"
import { IUser } from "@/lib/types"
import { LanguageSwitcher } from "../LanguageSwitcher"

// --- Iconos para la navegación ---
const navIcons: Record<string, JSX.Element> = {
  "Panel": <LayoutDashboard className="w-5 h-5" />,
  "Mis Embarques": <Package className="w-5 h-5" />,
  "Mis Solicitudes": <ClipboardList className="w-5 h-5" />,
  "Buscar Espacio": <Search className="w-5 h-5" />,
  "Mis Órdenes": <ListOrdered className="w-5 h-5" />,
  "Marketplace": <Store className="w-5 h-5" />,
  // (Puedes añadir más iconos para el rol de Forwarder aquí)
}

// --- Tipos para los enlaces de navegación ---
type NavLink = {
  href: string
  label: string
  icon: JSX.Element
}



export function Header({ user }: { user: IUser }) {
  const t = useTranslations('Header');
  const locale = useLocale();
  const pathname = usePathname()
  const { role, name, email } = user

  // --- Enlaces para el rol "Exporter" (actualizados según la imagen) ---
  const exporterNavLinks: NavLink[] = [
    { href: "/exporter", label: "Panel", icon: navIcons["Panel"] },
    { href: "/exporter/search-space", label: "Marketplace", icon: navIcons["Marketplace"] },
    { href: "/exporter/shipments", label: "orders", icon: navIcons["Mis Embarques"] },
    { href: "/exporter/requests", label: "Mis Solicitudes", icon: navIcons["Mis Solicitudes"] },
  ]
  
  // --- Enlaces para el rol "Forwarder" (puedes actualizarlos después) ---
  const forwarderNavLinks: NavLink[] = [
  {
    href: "/forwarder", label: "Panel",
    icon: navIcons["Panel"]
  },
  {
    href: "/forwarder/requests", label: "Marketplace",
    icon: navIcons["Marketplace"]
  },
  {
    href: "/forwarder/offers", label: "offers",
    icon: navIcons["Mis Solicitudes"]
  },
  {
    href: "/forwarder/orders", label: "orders",
    icon: navIcons["Mis Embarques"]
  },
]

  const navLinks = role === "forwarder" ? forwarderNavLinks : exporterNavLinks

  const isActiveLink = (href: string) => {
    const normalizedPathname = pathname.startsWith(`/${locale}`)
      ? pathname.substring(`/${locale}`.length)
      : pathname;
    const finalPathname = normalizedPathname === '' ? '/' : normalizedPathname;
    
    // El panel es especial, debe estar activo en la ruta base del rol
    if (href.endsWith(role)) {
        return finalPathname === href;
    }
    // Para las demás rutas, verificamos si el path comienza con el href
    return finalPathname.startsWith(href);
  };
  
  // Componente reutilizable para el logo
  const Logo = () => (
    <Link href={`/${role}`} className="mr-6 flex items-center space-x-2">
      <div className={`flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white ${montserrat.variable} font-montserrat`}>
        S
      </div>
      <span className={`hidden font-bold text-xl lg:inline-block bg-gradient-to-r from-blue-500 to-blue-700 text-transparent bg-clip-text ${montserrat.variable} font-montserrat`}>
        Skymetrics
      </span>
    </Link>
  );

  return (
    <div suppressHydrationWarning  className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-20 w-full items-center px-4 relative">
        
        {/* --- Logo y Navegación Principal (Desktop) --- */}
        <div className="flex w-full items-center">
          <Logo />
          <nav className="hidden md:flex flex-1 justify-center items-center space-x-1 rounded-lg p-1 absolute right-1/2 left-1/2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors h-12 min-w-[85px] md:min-w-[100px]",
                  isActiveLink(link.href)
                    ? "bg-primary text-primary-foreground shadow"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
                aria-current={isActiveLink(link.href) ? "page" : undefined}
              >
                {link.icon}
                <span>{t(link.label)}</span>
              </Link>
            ))}
          </nav>
        </div>

        {/* --- Acciones del Header (Derecha) --- */}
        <div className="flex flex-1 items-center justify-end space-x-4">
          <div className="hidden md:flex items-center space-x-4">
            <LanguageSwitcher currentLocale={locale} />
            
            <Button variant="outline" size="icon" aria-label="Notificaciones">
              <Bell className="h-5 w-5" />
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline">
                  <User className="mr-2 h-4 w-4" />
                  <span className="capitalize">{role}</span>
                  <ChevronDown className="ml-2 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Configuración</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="cursor-pointer">
                  <User className="mr-2 h-4 w-4" />
                  <span>Mi Perfil</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-red-600 hover:text-red-600">
                  <LogOut className="mr-2 h-4 w-4 text-red-600" />
                  <span>Cerrar Sesión</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

          </div>

          {/* --- Menú Móvil --- */}
          <div className="md:hidden">
              <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <LayoutDashboard className="h-6 w-6" />
                  <span className="sr-only">Abrir menú</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full sm:w-[320px]">
                <div className="p-4">
                    <Logo />
                </div>
                <div className="my-2 h-px bg-border" />
                <nav className="flex flex-col space-y-2 p-4">
                    {navLinks.map((link) => (
                      <SheetClose asChild key={link.href}>
                        <Link
                            href={link.href}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-base font-medium transition-colors",
                                isActiveLink(link.href)
                                ? "bg-primary text-primary-foreground"
                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                            )}
                        >
                            {link.icon}
                            {link.label}
                        </Link>
                      </SheetClose>
                    ))}
                </nav>
                <div className="my-2 h-px bg-border" />
                 <div className="p-4 space-y-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-start">
                          <User className="mr-2 h-4 w-4" />
                          <span className="capitalize">{role}</span>
                          <ChevronDown className="ml-auto h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      {/* ... (mismo DropdownMenuContent que el de escritorio) ... */}
                    </DropdownMenu>
                        <Button onClick={logout} variant="outline" className="w-full justify-start text-red-600 hover:text-red-600">
                            <LogOut className="mr-2 h-4 w-4" />
                            Cerrar Sesión
                        </Button>
                    <div className="pt-4 flex justify-center">
                        <LanguageSwitcher currentLocale={locale}/>
                    </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </div>
  )
}