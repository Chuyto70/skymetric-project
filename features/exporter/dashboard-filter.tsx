"use client"

import { ShipmentFilters } from "@/components/ShipmentFilters";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { 
  SlidersHorizontal, 
  CalendarDays, 
  Search, 
  BadgeCheck,
  MoreHorizontal // Icono para el menú móvil
} from "lucide-react";
import { JSX, useState } from "react";



export function DashboardFilter() {
  const [showFilterOptions, setShowFilterOptions] = useState(false);

  const actions: {
    label: string;
    icon: JSX.Element;
    variant: "outline" | "default" | "secondary" | "ghost" | "link";
    onClick?: () => void;
    className?: string;
  }[] = [
    {
      label: "Filtros",
      icon: <SlidersHorizontal className="mr-2 h-4 w-4" />,
      variant: "outline",
      onClick: () => setShowFilterOptions((prev) => !prev),
    },
    {
      label: "Calendario",
      icon: <CalendarDays className="mr-2 h-4 w-4" />,
      variant: "outline",
    },
    {
      label: "Buscar Carga Aérea",
      icon: <Search className="mr-2 h-4 w-4" />,
      variant: "secondary", // Usamos una variante estándar
      className: "bg-cyan-500 text-white hover:bg-cyan-600",
    },
    {
      label: "Validate Documents",
      icon: <BadgeCheck className="mr-2 h-4 w-4" />,
      variant: "default",
    },
  ];
  return (
    <>
      <div className="flex w-full items-center justify-between rounded-xl bg-background p-4 shadow-sm border">
        {/* Título (siempre visible) */}
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-primary">
            Opcions de Exportador
          </h1>
        </div>

        {/* Vista de Escritorio (visible desde 'md' hacia arriba) */}
        <div className="hidden md:flex items-center space-x-2">
          {actions.map((action) => (
            <Button key={action.label} variant={action.variant} className={action.className} onClick={action.onClick}>
              {action.icon}
              {action.label}
            </Button>
          ))}
        </div>

        {/* Vista Móvil (oculta desde 'md' hacia arriba) */}
        <div className="md:hidden">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Abrir acciones</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {actions.map((action) => (
                <DropdownMenuItem key={action.label} className="cursor-pointer">
                  {action.icon}
                  <span>{action.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      
      {
        showFilterOptions && 
          <div className="my-4">
            <ShipmentFilters />
          </div>
      }
      
    </>
  );
}