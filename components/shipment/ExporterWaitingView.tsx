import { FileText, Truck, Plane } from "lucide-react";
import { Order } from "@/lib/types";

interface ExporterWaitingViewProps {
  order: Order;
}

export function ExporterWaitingView({ order }: ExporterWaitingViewProps) {
  const currentStep = order.estado.step;
  const currentStatus = order.estado.status_name;

  // Determine the appropriate waiting message based on step
  const getWaitingContent = () => {
    if (currentStep === 2 && currentStatus === 'exporter_documents_confirmed') {
      return {
        icon: <FileText className="h-6 w-6 text-blue-600" />,
        title: "Esperando Documentos del Forwarder",
        message: "El forwarder está preparando y subiendo los documentos necesarios para el embarque. Una vez que todos los documentos estén listos, el proceso continuará automáticamente."
      };
    }

    if (currentStep === 3 && currentStatus === 'airport_arrival') {
      return {
        icon: <Truck className="h-6 w-6 text-blue-600" />,
        title: "Esperando Confirmación de Llegada",
        message: "El forwarder está confirmando que el camión con la carga ha llegado al aeropuerto. Una vez confirmada la llegada, el proceso continuará con la descarga."
      };
    }

    if (currentStep === 4 && currentStatus === 'truck_unloaded') {
      return {
        icon: <FileText className="h-6 w-6 text-blue-600" />,
        title: "Esperando Documentos del Forwarder",
        message: "El forwarder está emitiendo los documentos oficiales del embarque (guía aérea, manifiesto, etc.). Una vez completados, el proceso continuará."
      };
    }

    if (currentStep === 5 && currentStatus === 'forwarder_documents_issued') {
      return {
        icon: <Plane className="h-6 w-6 text-blue-600" />,
        title: "Esperando Pre-Alerta de Vuelo",
        message: "El forwarder está enviando la pre-alerta del vuelo programado. Esta notificación se enviará al menos 4 horas antes del horario de salida."
      };
    }

    // Default fallback
    return {
      icon: <FileText className="h-6 w-6 text-blue-600" />,
      title: "Esperando Acción del Forwarder",
      message: "El forwarder está procesando el siguiente paso del embarque."
    };
  };

  const { icon, title, message } = getWaitingContent();

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <h3 className="text-lg font-medium text-blue-800">{title}</h3>
      </div>
      <p className="text-blue-700 mb-4">
        {message}
      </p>
    </div>
  );
}