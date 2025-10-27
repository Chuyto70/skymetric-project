import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { Order } from "@/lib/types";
import { OrderDocument } from "@/lib/order-detail.actions";
import { useRequiredDocuments } from "@/hooks/useRequiredDocuments";
import { useDocumentUpload } from "@/hooks/useDocumentUpload";
import { getDocumentView } from "@/lib/view-logic";
import { ExporterWaitingView } from "./ExporterWaitingView";
import { ForwarderValidationView } from "./ForwarderValidationView";
import { DocumentUploadSection } from "./DocumentUploadSection";
import { DocumentsList } from "./DocumentsList";
import { LegacyDocumentStatus } from "./LegacyDocumentStatus";
import { NextStepButton } from "./NextStepButton";
import { FallbackDocumentUpload } from "./FallbackDocumentUpload";
import { RevertDialog } from "./RevertDialog";

interface DocumentsSectionProps {
  order: Order;
  documents: OrderDocument[];
}

export function DocumentsSection({ order, documents }: Readonly<DocumentsSectionProps>) {
  const { requiredDocumentsData, loading: requiredDocsLoading } = useRequiredDocuments(order.order_id);
  const { uploading, handleFileSelect } = useDocumentUpload(order.order_id);

  const requiredDocuments = requiredDocumentsData?.required_documents ?? [];
  const userRole = requiredDocumentsData?.user_role ?? 'exporter';

  const currentView = getDocumentView(order, userRole);
  const allDocumentsUploaded = requiredDocuments.length > 0 && requiredDocuments.every(doc => doc.is_uploaded);

  return (
    <Card className="border-2 border-blue-200 bg-blue-50/30 !pt-0">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
        <CardTitle className="text-xl flex items-center gap-2">
          <FileText className="h-6 w-6" />
          Gestión de Documentos
        </CardTitle>
        <CardDescription className="text-blue-100">
          {requiredDocuments.length > 0
            ? `${requiredDocuments.filter(doc => doc.is_uploaded).length} de ${requiredDocuments.length} documentos completados`
            : 'No hay documentos requeridos'
          }
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Render different views based on current step and user role */}
          {currentView === 'exporter_wait' && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="flex items-center gap-3 mb-4">
                <FileText className="h-6 w-6 text-blue-600" />
                <h3 className="text-lg font-medium text-blue-800">Esperando Documentos del Forwarder</h3>
              </div>
              <p className="text-blue-700 mb-4">
                El forwarder está preparando y subiendo los documentos necesarios para el embarque.
                Una vez que todos los documentos estén listos, el proceso continuará automáticamente.
              </p>
            </div>
          )}

          {currentView === 'exporter_upload' && requiredDocuments.length > 0 && (
            <DocumentUploadSection
              requiredDocuments={requiredDocuments}
              uploading={uploading}
              onFileSelect={handleFileSelect}
            />
          )}

          {currentView === 'forwarder_validate' && (
            <ForwarderValidationView orderId={order.order_id} documents={documents} />
          )}

          {currentView === 'forwarder_upload' && requiredDocuments.length > 0 && (
            <div className="space-y-4">
              <DocumentUploadSection
                requiredDocuments={requiredDocuments}
                uploading={uploading}
                onFileSelect={handleFileSelect}
              />

              {/* Revert Button for Forwarder */}
              <div className="flex justify-start">
                <RevertDialog
                  orderId={order.order_id}
                  trigger={
                    <Button variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-50">
                      Revertir Paso
                    </Button>
                  }
                />
              </div>
            </div>
          )}

          {/* Next Step Buttons */}
          {currentView === 'exporter_upload' && allDocumentsUploaded && (
            <NextStepButton orderId={order.order_id} />
          )}

          {currentView === 'forwarder_upload' && allDocumentsUploaded && (
            <NextStepButton orderId={order.order_id} />
          )}

          {/* Loading state for required documents */}
          {requiredDocsLoading && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-sm text-gray-600 mt-2">Cargando información de documentos...</p>
            </div>
          )}

          {/* Fallback Document Upload Section for Created state */}
          {!requiredDocsLoading && currentView === 'default' && order.estado.status_name === 'created' && (
            <FallbackDocumentUpload />
          )}

          {/* Documents List from API */}
          {userRole === 'exporter' && !requiredDocsLoading && documents.length > 0 && (
            <DocumentsList documents={documents} />
          )}

          {/* Legacy Document Status Display (fallback) */}
          {documents.length === 0 && (
            <LegacyDocumentStatus order={order} />
          )}
        </div>
      </CardContent>
    </Card>
  );
}