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
import { ForwarderConfirmArrivalView } from "./ForwarderConfirmArrivalView";
import { ForwarderSendPreAlertView } from "./ForwarderSendPreAlertView";
import { ForwarderConfirmDepartureView } from "./ForwarderConfirmDepartureView";
import { ForwarderConfirmArrivalDestinationView } from "./ForwarderConfirmArrivalDestinationView";
import { AuditCompletionView } from "./AuditCompletionView";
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

  console.log("requiredDocumentsData", requiredDocumentsData);
  console.log("order", order);
  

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
            <ExporterWaitingView order={order} />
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

          {currentView === 'forwarder_confirm_arrival' && (
            <div className="space-y-4">
              <ForwarderConfirmArrivalView orderId={order.order_id} currentStatus={order.estado.status_name} />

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

          {
            currentView === 'forwarder_confirm_arrival_verified' && (
              <div className="space-y-4">
                <ForwarderConfirmArrivalView orderId={order.order_id} currentStatus={order.estado.status_name} />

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
            )
          }

          {currentView === 'forwarder_issue_documents' && requiredDocuments.length > 0 && (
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

          {currentView === 'forwarder_send_pre_alert' && (
            <div className="space-y-4">
              <ForwarderSendPreAlertView orderId={order.order_id} />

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

          {currentView === 'forwarder_confirm_departure' && (
            <div className="space-y-4">
              <ForwarderConfirmDepartureView orderId={order.order_id} />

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

          {currentView === 'forwarder_confirm_arrival_destination' && (
            <div className="space-y-4">
              <ForwarderConfirmArrivalDestinationView orderId={order.order_id} />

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

          {currentView === 'audit_completion' && (
            <AuditCompletionView order={order} />
          )}

          {/* Next Step Buttons */}
          {currentView === 'exporter_upload' && allDocumentsUploaded && (
            <NextStepButton orderId={order.order_id} />
          )}

          {currentView === 'forwarder_upload' && allDocumentsUploaded && (
            <NextStepButton orderId={order.order_id} />
          )}

          {currentView === 'forwarder_issue_documents' && allDocumentsUploaded && (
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