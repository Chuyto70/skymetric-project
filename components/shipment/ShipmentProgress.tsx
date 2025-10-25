import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Order } from "@/lib/types";

const timelineSteps = [
  { key: 'Created', label: 'Documentos del Exportador', icon: 'FileText' },
  { key: 'DocumentsSubmitted', label: 'Arribo a Aeropuerto', icon: 'Truck' },
  { key: 'TruckAtAirport', label: 'Camión Descargado', icon: 'Package' },
  { key: 'TruckUnloaded', label: 'Documentos del Forwarder', icon: 'FileText' },
  { key: 'ForwarderDocumentsEmitted', label: 'Envío de Prealerta', icon: 'Plane' },
  { key: 'PreAlertSent', label: 'Carga Volada', icon: 'Plane' },
  { key: 'CargoLoaded', label: 'Carga Arribada a Destino', icon: 'MapPin' },
  { key: 'Delivered', label: 'Auditado', icon: 'CheckCircle' },
];

interface ShipmentProgressProps {
  order: Order;
}

export function ShipmentProgress({ order }: ShipmentProgressProps) {
  const getCurrentStepIndex = () => {
    if (!order) return 0;
    return timelineSteps.findIndex(step => step.key === order.estado.status_name);
  };

  const currentStepIndex = getCurrentStepIndex();

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Progreso del Embarque</CardTitle>
        <CardDescription>
          Paso {currentStepIndex + 1} de {timelineSteps.length}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Progress value={(currentStepIndex + 1) / timelineSteps.length * 100} className="mb-4" />
        <div className="flex justify-between text-sm text-gray-600">
          <span>{timelineSteps[currentStepIndex]?.label}</span>
          <span>{Math.round((currentStepIndex + 1) / timelineSteps.length * 100)}% completado</span>
        </div>
      </CardContent>
    </Card>
  );
}