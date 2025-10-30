import { useCallback, useEffect, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Eye, Loader2, FileX } from "lucide-react";
import { OrderDocument, getOrderDocuments } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface DocumentsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  awb: string;
}

export function DocumentsSidebar({ isOpen, onClose, orderId, awb }: Readonly<DocumentsSidebarProps>) {
  const [documents, setDocuments] = useState<OrderDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getOrderDocuments(orderId);

      if (result.ok && result.data) {
        console.log("result.data", result.data);
        
        setDocuments(result.data);
      } else {
        setError('Error al cargar los documentos');
        toast.error('Error al cargar los documentos');
      }
    } catch (err) {
      console.error('Error fetching documents:', err);
      setError('Error al cargar los documentos');
      toast.error('Error al cargar los documentos');
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  const handleDownload = (doc: OrderDocument) => {
    try {
      // The file_path now contains the URL directly
      const downloadUrl = doc.file_path;
      if (downloadUrl) {
        // Create a temporary anchor element to trigger download
        const link = window.document.createElement('a');
        link.href = downloadUrl;
        link.download = doc.file_path.split('/').pop() || 'document';
        link.target = '_blank';
        window.document.body.appendChild(link);
        link.click();
        window.document.body.removeChild(link);

        toast.success(`Descargando ${doc.file_path.split('/').pop()}`);
      } else {
        toast.error('URL de descarga no disponible');
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      toast.error('Error al descargar el documento');
    }
  };

  const handleView = (doc: OrderDocument) => {
    try {
      // The file_path now contains the URL directly
      const viewUrl = doc.file_path;
      if (viewUrl) {
        // Open in new tab for viewing
        window.open(viewUrl, '_blank');
        toast.success(`Abriendo ${doc.file_path.split('/').pop()}`);
      } else {
        toast.error('URL de visualización no disponible');
      }
    } catch (error) {
      console.error('Error viewing document:', error);
      toast.error('Error al abrir el documento');
    }
  };

  useEffect(() => {
    if (isOpen && orderId) {
      fetchDocuments();
    }
  }, [isOpen, orderId, fetchDocuments]);

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg p-4 overflow-auto">
        <SheetHeader>
          <div className="flex items-center justify-between">
            <div>
              <SheetTitle className="text-lg">Documentos del Embarque</SheetTitle>
              <SheetDescription className="text-sm text-gray-600">
                AWB: {awb}
              </SheetDescription>
            </div>
          
          </div>
        </SheetHeader>

        <div className="mt-6">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Cargando documentos...</span>
            </div>
          ) : error ? (
            <div className="text-center py-8">
              <FileX className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">{error}</p>
              <Button onClick={fetchDocuments} variant="outline">
                Reintentar
              </Button>
            </div>
          ) : documents.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No hay documentos
              </h3>
              <p className="text-gray-600 mb-6">
                Esta orden aún no tiene documentos subidos.
              </p>
              <Button onClick={onClose} variant="outline">
                Cerrar
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">
                  Documentos ({documents.length})
                </h3>
                <Button onClick={fetchDocuments} variant="ghost" size="sm">
                  <Loader2 className="h-4 w-4 mr-1" />
                  Actualizar
                </Button>
              </div>

              <div className="space-y-3">
                {documents
                  .filter(doc => doc.is_active) // Only show active documents
                  .sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()) // Sort by newest first
                  .map((document) => (
                  <div key={document.id} className="border rounded-lg p-4 bg-white hover:bg-gray-50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <FileText className="h-8 w-8 text-blue-600 mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate max-w-48">
                            {document.file_path.split('/').pop()?.split('_').slice(1).join('_') || 'Documento'}
                          </h4>
                          <p className="text-xs text-gray-600 mt-1 capitalize">
                            {document.document_type.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Subido: {new Date(document.uploaded_at).toLocaleDateString('es-CL', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge
                          variant="secondary"
                          className="bg-green-100 text-green-800 text-xs"
                        >
                          Activo
                        </Badge>
                      </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleView(document)}
                        className="flex-1 hover:bg-blue-50 hover:border-blue-300"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Ver
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownload(document)}
                        className="flex-1 hover:bg-green-50 hover:border-green-300"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Descargar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}