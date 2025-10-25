import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Order } from "@/lib/types";

interface ShipmentDetailsProps {
  order: Order;
}

export function ShipmentDetails({ order }: ShipmentDetailsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Detalles del Embarque</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-500">AWB</label>
          <p className="text-lg font-semibold">{order.awb}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-500">Estado</label>
          <Badge variant="secondary" className="mt-1">
            {order.estado.status_name}
          </Badge>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-500">Capacidad</label>
          <p>{order.capacity_ordered} {order.capacity_unit}</p>
          {order.verified_capacity && (
            <p className="text-sm text-gray-600">
              Verificada: {order.verified_capacity} kg
            </p>
          )}
        </div>
        <div>
          <label className="text-sm font-medium text-gray-500">Fecha de Creación</label>
          <p>{new Date(order.creation_date).toLocaleDateString('es-CL')}</p>
        </div>
      </CardContent>
    </Card>
  );
}