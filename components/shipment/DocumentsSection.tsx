import { useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Upload, Eye, Download, Loader2, ArrowRight, CheckCircle2 } from "lucide-react";
import { Order } from "@/lib/types";
import { OrderDocument, processNextStep } from "@/lib/order-detail.actions";
import { mockOrderDocuments } from "@/data/mockdata";
import { useRequiredDocuments } from "@/hooks/useRequiredDocuments";
import { useDocumentUpload } from "@/hooks/useDocumentUpload";
import { toast } from "sonner";

interface DocumentsSectionProps {
  order: Order;
  documents: OrderDocument[];
}

export function DocumentsSection({ order, documents }: Readonly<DocumentsSectionProps>) {
  const { requiredDocumentsData, loading: requiredDocsLoading } = useRequiredDocuments(order.order_id);
  const { uploading, handleFileSelect } = useDocumentUpload(order.order_id);
  const [processingNextStep, setProcessingNextStep] = useState(false);

  const requiredDocuments = requiredDocumentsData?.required_documents ?? [];
  console.log("requiredDocumentsData", requiredDocumentsData);
  console.log("ORDER", order);
  
  
  const canUpload = requiredDocumentsData?.can_upload ?? false;

  // Create refs for each required document
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const handleProcessNextStep = async () => {
    setProcessingNextStep(true);
    try {
      const result = await processNextStep(order.order_id);
      if (result.ok) {
        toast.success('Paso procesado exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al procesar el siguiente paso');
      }
    } catch (error) {
      toast.error('Error inesperado al procesar el siguiente paso');
    } finally {
      setProcessingNextStep(false);
    }
  };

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
          {/* Document Upload Section based on required_documents */}
          {canUpload && requiredDocuments.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {requiredDocuments.map((doc) => (
                <div key={doc.document_type_id} className={`border-2 rounded-lg p-4 transition-all ${
                  doc.is_uploaded
                    ? 'border-green-300 bg-green-50'
                    : 'border-dashed border-gray-300 hover:border-blue-300'
                }`}>
                  <div className="text-center">
                    <div className={`mx-auto h-12 w-12 rounded-full flex items-center justify-center mb-3 ${
                      doc.is_uploaded
                        ? 'bg-green-100 text-green-600'
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      {doc.is_uploaded ? (
                        <CheckCircle2 className="h-6 w-6" />
                      ) : (
                        <Upload className="h-6 w-6" />
                      )}
                    </div>
                    <h3 className="font-medium text-gray-900 mb-1">{doc.description}</h3>
                    {doc.is_uploaded && doc.uploaded_at && (
                      <p className="text-xs text-gray-500 mb-2">
                        Subido: {new Date(doc.uploaded_at).toLocaleDateString('es-CL')}
                      </p>
                    )}
                    {doc.is_uploaded && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800 mb-3">
                        ✓ Completado
                      </Badge>
                    )}
                    <input
                      type="file"
                      ref={(el) => {
                        if (el) fileInputRefs.current[doc.document_type_id] = el;
                      }}
                      onChange={handleFileSelect(doc.document_type_id)}
                      className="hidden"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    />
                    <Button
                      size="sm"
                      variant={doc.is_uploaded ? "outline" : "default"}
                      onClick={() => fileInputRefs.current[doc.document_type_id]?.click()}
                      disabled={uploading[doc.document_type_id.toString()]}
                      className="w-full"
                    >
                      {uploading[doc.document_type_id.toString()] ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="mr-2 h-4 w-4" />
                      )}
                      {uploading[doc.document_type_id.toString()] ? 'Subiendo...' : doc.is_uploaded ? 'Reemplazar' : 'Subir Archivo'}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Next Step Button */}
          {canUpload && allDocumentsUploaded && (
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
          )}

          {/* Loading state for required documents */}
          {requiredDocsLoading && (
            <div className="text-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900 mx-auto"></div>
              <p className="text-sm text-gray-600 mt-2">Cargando información de documentos...</p>
            </div>
          )}

          {/* Fallback Document Upload Section for Created state */}
          {!requiredDocsLoading && !canUpload && order.estado.status_name === 'created' && (
            <div className="space-y-3">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Factura Comercial</p>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir Archivo
                  </Button>
                </div>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Packing List</p>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir Archivo
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Documents List from API */}
          {documents.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Documentos Subidos</h4>
              {documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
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
                    <Badge variant="secondary" className={
                      doc.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }>
                      {doc.is_active ? 'Activo' : 'Inactivo'}
                    </Badge>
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
          )}

          {/* Legacy Document Status Display (fallback) */}
          {documents.length === 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Factura</span>
                {order.documents?.invoice ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Packing List</span>
                {order.documents?.packing_list ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">HAWB</span>
                {order.documents?.hawb ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Manifest</span>
                {order.documents?.manifest ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Prealerta</span>
                {order.pre_alert_sent ? (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800">✓</Badge>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}