import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface NextStepButtonProps {
  orderId: string;
}

export function NextStepButton({ orderId }: NextStepButtonProps) {
  const [processingNextStep, setProcessingNextStep] = useState(false);

  const handleProcessNextStep = async () => {
    setProcessingNextStep(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Paso procesado exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al procesar el siguiente paso');
      }
    } catch (error) {
      console.log(error);
      
      toast.error('Error inesperado al procesar el siguiente paso');
    } finally {
      setProcessingNextStep(false);
    }
  };

  return (
    <div className="mt-8 pt-6 border-t border-blue-200">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 text-green-800 mb-2">
          <CheckCircle2 className="h-5 w-5" />
          <span className="font-medium">¡Todos los documentos completados!</span>
        </div>
        <p className="text-sm text-green-700">
          Todos los documentos requeridos han sido subidos exitosamente. Puedes proceder al siguiente paso del proceso.
        </p>
      </div>
      <Button
        onClick={handleProcessNextStep}
        disabled={processingNextStep}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
        size="lg"
      >
        {processingNextStep ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <ArrowRight className="mr-2 h-5 w-5" />
        )}
        {processingNextStep ? 'Procesando...' : 'Avanzar al Siguiente Paso'}
      </Button>
    </div>
  );
}