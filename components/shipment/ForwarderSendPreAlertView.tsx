import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plane, Loader2, Clock } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderSendPreAlertViewProps {
  orderId: string;
}

export function ForwarderSendPreAlertView({ orderId }: ForwarderSendPreAlertViewProps) {
  const [sending, setSending] = useState(false);

  const handleSendPreAlert = async () => {
    setSending(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Pre-alerta enviada exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al enviar pre-alerta');
      }
    } catch (error) {
      toast.error('Error inesperado al enviar pre-alerta');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <Plane className="h-6 w-6 text-purple-600" />
        <h3 className="text-lg font-medium text-purple-800">Enviar Pre-Alerta de Vuelo</h3>
      </div>

      <div className="bg-purple-100 border border-purple-200 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 text-purple-800 mb-2">
          <Clock className="h-4 w-4" />
          <span className="font-medium">Validación de tiempo</span>
        </div>
        <p className="text-sm text-purple-700">
          La pre-alerta debe enviarse al menos 4 horas antes del horario de vuelo programado.
          El sistema validará automáticamente que se cumpla este requisito.
        </p>
      </div>

      <p className="text-purple-700 mb-6">
        Confirme el envío de la pre-alerta a todos los interesados sobre el vuelo programado.
        Esta acción notificará a las partes involucradas sobre el estado del embarque.
      </p>

      <Button
        onClick={handleSendPreAlert}
        disabled={sending}
        className="w-full bg-purple-600 hover:bg-purple-700 text-white"
      >
        {sending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <Plane className="mr-2 h-5 w-5" />
        )}
        {sending ? 'Enviando Pre-Alerta...' : 'Enviar Pre-Alerta de Vuelo'}
      </Button>
    </div>
  );
}