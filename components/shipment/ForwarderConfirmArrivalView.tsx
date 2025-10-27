import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Truck, Loader2 } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderConfirmArrivalViewProps {
  orderId: string;
}

export function ForwarderConfirmArrivalView({ orderId }: ForwarderConfirmArrivalViewProps) {
  const [confirming, setConfirming] = useState(false);

  const handleConfirmArrival = async () => {
    setConfirming(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Llegada al aeropuerto confirmada exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al confirmar llegada');
      }
    } catch (error) {
      toast.error('Error inesperado al confirmar llegada');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <Truck className="h-6 w-6 text-green-600" />
        <h3 className="text-lg font-medium text-green-800">Confirmar Llegada al Aeropuerto</h3>
      </div>
      <p className="text-green-700 mb-4">
        Confirme que el camión con la carga ha llegado al aeropuerto y está listo para proceder
        con la descarga y verificación de peso.
      </p>
      <Button
        onClick={handleConfirmArrival}
        disabled={confirming}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
      >
        {confirming ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Truck className="mr-2 h-5 w-5" />
        )}
        {confirming ? 'Confirmando...' : 'Confirmar Llegada al Aeropuerto'}
      </Button>
    </div>
  );
}