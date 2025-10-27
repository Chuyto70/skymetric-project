import { Button } from "@/components/ui/button";
import { Clock, X } from "lucide-react";
import { RevertDialog } from "./RevertDialog";

interface ExporterWaitingViewProps {
  orderId: string;
}

export function ExporterWaitingView({ orderId }: ExporterWaitingViewProps) {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <Clock className="h-6 w-6 text-amber-600" />
        <h3 className="text-lg font-medium text-amber-800">Esperando Confirmación de Documentos</h3>
      </div>
      <p className="text-amber-700 mb-4">
        El forwarder está revisando los documentos que has subido. Una vez que confirme la validez de los documentos,
        el proceso continuará al siguiente paso.
      </p>
      <div className="flex gap-3">
        <RevertDialog
          orderId={orderId}
          trigger={
            <Button
              variant="outline"
              className="border-amber-300 text-amber-700 hover:bg-amber-50"
            >
              <X className="mr-2 h-4 w-4" />
              Cancelar y Revertir
            </Button>
          }
        />
      </div>
    </div>
  );
}