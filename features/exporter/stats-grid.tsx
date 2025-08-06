// components/dashboard/stats-grid.tsx

import { Badge } from "@/components/ui/badge";
import { StatCard } from "./stat-card";

export function StatsGrid() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      
      <StatCard title="Kilos Enviados (Este Mes)" value="12,477">
        {/* Para el badge verde, usamos clases de Tailwind ya que no hay variante "success" por defecto */}
        <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200 font-medium">
          +15% del mes pasado
        </Badge>
      </StatCard>
      
      <StatCard title="Ahorros Potenciales" value="8,179">
        <Badge variant="outline" className="bg-emerald-100 text-emerald-800 border-emerald-200 font-medium">
          +$1,200 este mes
        </Badge>
      </StatCard>

      <StatCard title="Embarques Activos" value="58">
        <p className="text-xs text-muted-foreground">
          2 llegando hoy
        </p>
      </StatCard>

      <StatCard title="Documentos Pendientes" value="12">
        {/* La variante "destructive" nos da el color rojo perfecto */}
        <Badge variant="destructive">
          Requiere atención
        </Badge>
      </StatCard>

    </div>
  )
}