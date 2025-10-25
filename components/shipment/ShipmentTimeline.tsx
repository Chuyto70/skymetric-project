import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock } from "lucide-react";
import { FileText, Truck, Package, Plane, MapPin } from "lucide-react";
import { Order } from "@/lib/types";

const timelineSteps = [
  { key: 'Created', label: 'Documentos del Exportador', icon: FileText },
  { key: 'DocumentsSubmitted', label: 'Arribo a Aeropuerto', icon: Truck },
  { key: 'TruckAtAirport', label: 'Camión Descargado', icon: Package },
  { key: 'TruckUnloaded', label: 'Documentos del Forwarder', icon: FileText },
  { key: 'ForwarderDocumentsEmitted', label: 'Envío de Prealerta', icon: Plane },
  { key: 'PreAlertSent', label: 'Carga Volada', icon: Plane },
  { key: 'CargoLoaded', label: 'Carga Arribada a Destino', icon: MapPin },
  { key: 'Delivered', label: 'Auditado', icon: CheckCircle },
];

interface ShipmentTimelineProps {
  order: Order;
  nextAction: {
    label: string;
    action: () => void;
    loading: boolean;
  } | null;
}

export function ShipmentTimeline({ order, nextAction }: ShipmentTimelineProps) {
  const getCurrentStepIndex = () => {
    if (!order) return 0;
    return timelineSteps.findIndex(step => step.key === order.estado.status_name);
  };

  const currentStepIndex = getCurrentStepIndex();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Línea de Tiempo</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {timelineSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const Icon = step.icon;

            return (
              <div key={step.key} className="flex items-center gap-4">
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
                    {step.label}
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