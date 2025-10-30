import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, Loader2 } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderConfirmArrivalViewProps {
  orderId: string;
  currentStatus?: string;
}

export function ForwarderConfirmArrivalView({ orderId, currentStatus }: ForwarderConfirmArrivalViewProps) {
  const [confirming, setConfirming] = useState(false);
  const [verifiedCapacity, setVerifiedCapacity] = useState('');

  // Check if we need to show capacity input (only for truck_unloaded step)
  console.log("CURRENT STATUS", currentStatus);
  
  const requiresVerifiedCapacity = currentStatus === 'airport_arrival';

  const handleConfirmArrival = async () => {
    // Only validate capacity if required
    if (requiresVerifiedCapacity) {
      if (!verifiedCapacity || isNaN(Number(verifiedCapacity)) || Number(verifiedCapacity) <= 0) {
        toast.error('Por favor ingrese una capacidad verificada válida');
        return;
      }
    }

    setConfirming(true);
    try {
      const payload = requiresVerifiedCapacity ? { verified_capacity: Number(verifiedCapacity) } : {};
      const result = await processNextStep(orderId, payload);

      if (result.ok) {
        const successMessage = requiresVerifiedCapacity
          ? 'Llegada al aeropuerto y descarga confirmada exitosamente'
          : 'Llegada al aeropuerto confirmada exitosamente';
        toast.success(successMessage);
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al confirmar llegada');
      }
    } catch (error) {
      console.log(error);
      
      toast.error('Error inesperado al confirmar llegada');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <Truck className="h-6 w-6 text-green-600" />
        <h3 className="text-lg font-medium text-green-800">
          {requiresVerifiedCapacity ? 'Confirmar Descarga' : 'Confirmar Llegada al Aeropuerto'}
        </h3>
      </div>
      <p className="text-green-700 mb-4">
        {requiresVerifiedCapacity
          ? 'Confirme que el camión con la carga ha llegado al aeropuerto, ingrese la capacidad verificada y proceda con la descarga y verificación de peso.'
          : 'Confirme que el camión con la carga ha llegado al aeropuerto y está listo para proceder con la descarga y verificación de peso.'
        }
      </p>

      {requiresVerifiedCapacity && (
        <div className="space-y-4 mb-6">
          <div className="space-y-2">
            <Label htmlFor="verifiedCapacity" className="text-green-800">
              Capacidad Verificada (Kg)
            </Label>
            <Input
              id="verifiedCapacity"
              type="number"
              placeholder="Ingrese la capacidad verificada"
              value={verifiedCapacity}
              onChange={(e) => setVerifiedCapacity(e.target.value)}
              className="border-green-300 focus:border-green-500"
              min="0"
              step="0.01"
            />
          </div>
        </div>
      )}

      <Button
        onClick={handleConfirmArrival}
        disabled={confirming || (requiresVerifiedCapacity && !verifiedCapacity)}
        className="w-full bg-green-600 hover:bg-green-700 text-white"
      >
        {confirming ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Truck className="mr-2 h-5 w-5" />
        )}
        {confirming ? 'Confirmando...' : (requiresVerifiedCapacity ? 'Confirmar Llegada y Descarga' : 'Confirmar Llegada al Aeropuerto')}
      </Button>
    </div>
  );
}