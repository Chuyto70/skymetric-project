import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, FileText, Truck, Package, Plane } from "lucide-react";
import { Order } from "@/lib/types";
import { useOrderStatuses } from "@/hooks/useOrderStatuses";

interface ShipmentTimelineProps {
  order: Order;
  nextAction: {
    label: string;
    action: () => void;
    loading: boolean;
  } | null;
}

export function ShipmentTimeline({ order, nextAction }: Readonly<ShipmentTimelineProps>) {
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

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Línea de Tiempo</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(7)].map((_, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Línea de Tiempo</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-red-600">Error al cargar los estados del timeline.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Línea de Tiempo</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {statuses.map((status, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const Icon = getIconForStatus(status.status_name);

            return (
              <div key={status.status_id} className="flex items-center gap-4">
                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                  isCompleted
                    ? 'bg-green-100 text-green-600'
                    : isCurrent
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-gray-100 text-gray-400'
                }`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className={`font-medium ${
                    isCompleted ? 'text-green-600' :
                    isCurrent ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {status.description}
                  </p>
                  {isCurrent && (
                    <p className="text-sm text-gray-600 mt-1">
                      Estado actual
                    </p>
                  )}
                </div>
                {isCompleted && (
                  <CheckCircle className="h-5 w-5 text-green-600" />
                )}
              </div>
            );
          })}
        </div>

        {/* Next Action */}
        {nextAction && (
          <div className="mt-8 pt-6 border-t">
            <h3 className="font-semibold mb-4">Próxima Acción</h3>
            <Button
              onClick={nextAction.action}
              disabled={nextAction.loading}
              className="w-full"
            >
              {nextAction.loading && <Clock className="mr-2 h-4 w-4 animate-spin" />}
              {nextAction.label}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}