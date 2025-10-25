import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

interface AuditReportProps {
  order: { estado: { status_name: string } };
}

export function AuditReport({ order }: AuditReportProps) {
  if (order.estado.status_name !== 'Delivered') return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Reporte de Auditoría</CardTitle>
        <CardDescription>
          SkyAudit - Comparativo de costos
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-medium">Costo Facturado</span>
              <span className="text-lg font-bold text-green-600">$2,450</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="font-medium">Costo Esperado</span>
              <span className="text-lg font-bold">$2,400</span>
            </div>
            <div className="mt-2 text-sm text-green-700">
              ✅ Dentro del rango esperado (+2.1%)
            </div>
          </div>
          <Button className="w-full">
            <Check className="mr-2 h-4 w-4" />
            Aceptar y Cerrar Embarque
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}