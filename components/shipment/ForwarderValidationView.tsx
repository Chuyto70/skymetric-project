import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, FileText, Eye, Download, Loader2 } from "lucide-react";
import { OrderDocument, processNextStep } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderValidationViewProps {
  orderId: string;
  documents: OrderDocument[];
}

export function ForwarderValidationView({ orderId, documents }: ForwarderValidationViewProps) {
  const [processingNextStep, setProcessingNextStep] = useState(false);

  const handleConfirmDocuments = async () => {
    setProcessingNextStep(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Documentos confirmados exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al confirmar documentos');
      }
    } catch (error) {
      console.log(error);
      
      toast.error('Error inesperado al confirmar documentos');
    } finally {
      setProcessingNextStep(false);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <CheckCircle2 className="h-6 w-6 text-blue-600" />
        <h3 className="text-lg font-medium text-blue-800">Validación de Documentos del Exportador</h3>
      </div>
      <p className="text-blue-700 mb-4">
        Revisa los documentos subidos por el exportador y confirma su validez para continuar con el proceso.
      </p>
      <div className="space-y-3 mb-4">
        {documents.map((doc) => (
          <div key={doc.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
            <div className="flex items-center gap-3">
              <FileText className="h-4 w-4 text-gray-500" />
              <div>
                <p className="text-sm font-medium">{doc.file_path.split('/').pop()}</p>
                <p className="text-xs text-gray-500">
                  {doc.document_type.name} • Subido {new Date(doc.uploaded_at).toLocaleDateString('es-CL')}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" variant="ghost">
                <Eye className="h-4 w-4" />
              </Button>
              <Button size="sm" variant="ghost">
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ))}
      </div>
      <Button
        onClick={handleConfirmDocuments}
        disabled={processingNextStep}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white"
      >
        {processingNextStep ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          <CheckCircle2 className="mr-2 h-5 w-5" />
        )}
        Confirmar Documentos Válidos
      </Button>
    </div>
  );
}