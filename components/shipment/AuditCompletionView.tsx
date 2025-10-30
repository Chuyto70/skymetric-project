import { CheckCircle, Clock, Shield } from "lucide-react";
import { Order } from "@/lib/types";

interface AuditCompletionViewProps {
  order: Order;
}

export function AuditCompletionView({ order }: AuditCompletionViewProps) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <Shield className="h-6 w-6 text-slate-600" />
        <h3 className="text-lg font-medium text-slate-800">Auditoría Final en Progreso</h3>
      </div>

      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-800">Proceso de Auditoría</h4>
            <p className="text-sm text-blue-700 mt-1">
              El sistema está realizando una auditoría completa de todos los documentos,
              procesos y datos del embarque para garantizar el cumplimiento normativo.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <h5 className="font-medium text-green-800">Documentos Verificados</h5>
              <p className="text-xs text-green-700">Todos los documentos han sido validados</p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <h5 className="font-medium text-green-800">Proceso Completado</h5>
              <p className="text-xs text-green-700">El transporte aéreo ha finalizado</p>
            </div>
          </div>
        </div>

        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <p className="text-sm text-amber-800">
            <strong>Nota:</strong> Una vez completada la auditoría, el embarque será cerrado
            automáticamente y se notificará a todas las partes involucradas.
          </p>
        </div>
      </div>
    </div>
  );
}