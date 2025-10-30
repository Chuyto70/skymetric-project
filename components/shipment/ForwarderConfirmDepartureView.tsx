import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlaneTakeoff, Loader2 } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderConfirmDepartureViewProps {
  orderId: string;
}

export function ForwarderConfirmDepartureView({ orderId }: ForwarderConfirmDepartureViewProps) {
  const [confirming, setConfirming] = useState(false);

  const handleConfirmDeparture = async () => {
    setConfirming(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Despegue de carga confirmado exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al confirmar despegue');
      }
    } catch (error) {
      console.log("ERROR", error);
      toast.error('Error inesperado al confirmar despegue');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <PlaneTakeoff className="h-6 w-6 text-indigo-600" />
        <h3 className="text-lg font-medium text-indigo-800">Confirmar Despegue de Carga</h3>
      </div>

      <p className="text-indigo-700 mb-6">
        Confirme que la carga ha despegado exitosamente del aeropuerto de origen.
        Esta acción notificará a todas las partes involucradas sobre el inicio del vuelo.
      </p>

      <Button
        onClick={handleConfirmDeparture}
        disabled={confirming}
        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white"
      >
        {confirming ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <PlaneTakeoff className="mr-2 h-5 w-5" />
        )}
        {confirming ? 'Confirmando...' : 'Confirmar Despegue de Carga'}
      </Button>
    </div>
  );
}