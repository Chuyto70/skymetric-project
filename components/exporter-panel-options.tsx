"use client"

import { DashboardPanelOptions } from "@/features/exporter/dashboard-panel-options";
import { BadgeCheck, CalendarDays, Search, SlidersHorizontal } from "lucide-react";
import { JSX } from "react";

export function ExporterPanelOptions() {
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
      onClick: () => console.log("Some fetch")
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
   <div className="mb-4 mt-2">
        <DashboardPanelOptions title="Opciones de Exportador" actions={actions} />
      </div>
  );
}
