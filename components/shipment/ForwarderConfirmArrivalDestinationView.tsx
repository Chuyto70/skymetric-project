import { useState } from "react";
import { Button } from "@/components/ui/button";
import { PlaneLanding, Loader2 } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderConfirmArrivalDestinationViewProps {
  orderId: string;
}

export function ForwarderConfirmArrivalDestinationView({ orderId }: ForwarderConfirmArrivalDestinationViewProps) {
  const [confirming, setConfirming] = useState(false);

  const handleConfirmArrival = async () => {
    setConfirming(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Aterrizaje de carga confirmado exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al confirmar aterrizaje');
      }
    } catch (error) {
      console.log("ERROR", error);
      
      toast.error('Error inesperado al confirmar aterrizaje');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <PlaneLanding className="h-6 w-6 text-emerald-600" />
        <h3 className="text-lg font-medium text-emerald-800">Confirmar Aterrizaje de Carga</h3>
      </div>

      <p className="text-emerald-700 mb-6">
        Confirme que la carga ha aterrizado exitosamente en el aeropuerto de destino.
        Esta acción completará la fase de transporte aéreo del embarque.
      </p>

      <Button
        onClick={handleConfirmArrival}
        disabled={confirming}
        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
      >
        {confirming ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <PlaneLanding className="mr-2 h-5 w-5" />
        )}
        {confirming ? 'Confirmando...' : 'Confirmar Aterrizaje de Carga'}
      </Button>
    </div>
  );
}