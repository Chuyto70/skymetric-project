import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Truck, Loader2 } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderConfirmArrivalViewProps {
  orderId: string;
}

export function ForwarderConfirmArrivalView({ orderId }: ForwarderConfirmArrivalViewProps) {
  const [confirming, setConfirming] = useState(false);
  const [verifiedCapacity, setVerifiedCapacity] = useState('');

  const handleConfirmArrival = async () => {
    if (!verifiedCapacity || isNaN(Number(verifiedCapacity)) || Number(verifiedCapacity) <= 0) {
      toast.error('Por favor ingrese una capacidad verificada válida');
      return;
    }

    setConfirming(true);
    try {
      // Note: The processNextStep endpoint should handle the verified_capacity parameter
      // For now, we'll call it as is, but in a real implementation you might need
      // a different endpoint or modify processNextStep to accept additional data
      const result = await processNextStep(orderId, { verified_capacity: Number(verifiedCapacity) });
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
        Confirme que el camión con la carga ha llegado al aeropuerto, ingrese la capacidad verificada
        y proceda con la descarga y verificación de peso.
      </p>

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

      <Button
        onClick={handleConfirmArrival}
        disabled={confirming || !verifiedCapacity}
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