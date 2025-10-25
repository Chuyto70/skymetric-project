import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Order } from "@/lib/types";
import { useOrderStatuses } from "@/hooks/useOrderStatuses";
import { FileText, CheckCircle, Truck, Package, Plane } from "lucide-react";

interface ShipmentProgressProps {
  order: Order;
}

export function ShipmentProgress({ order }: Readonly<ShipmentProgressProps>) {
  const { statuses, loading, error } = useOrderStatuses();

  const getCurrentStepIndex = () => {
    if (!order || !statuses.length) return 0;
    return statuses.findIndex(status => status.status_name === order.estado.status_name);
  };

  const getIconForStatus = (statusName: string) => {
    switch (statusName) {
      case 'created':
        return FileText;
      case 'exporter_documents':
        return FileText;
      case 'exporter_documents_confirmed':
        return CheckCircle;
      case 'airport_arrival':
        return Truck;
      case 'truck_unloaded':
        return Package;
      case 'forwarder_documents_issued':
        return FileText;
      case 'cargo_departed':
        return Plane;
      default:
        return FileText;
    }
  };

  const currentStepIndex = getCurrentStepIndex();
  const currentStatus = statuses[currentStepIndex];

  if (loading) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Progreso del Embarque</CardTitle>
          <CardDescription>Cargando estados...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
            <div className="flex justify-between text-sm">
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Progreso del Embarque</CardTitle>
          <CardDescription className="text-red-600">Error al cargar los estados</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600">No se pudo cargar la información del progreso.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Progreso del Embarque</CardTitle>
        <CardDescription>
          Paso {currentStepIndex + 1} de {statuses.length}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Progress value={(currentStepIndex + 1) / statuses.length * 100} className="mb-4" />
        <div className="flex justify-between text-sm text-gray-600">
          <span>{currentStatus?.description}</span>
          <span>{Math.round((currentStepIndex + 1) / statuses.length * 100)}% completado</span>
        </div>
      </CardContent>
    </Card>
  );
}