import { useEffect, useState } from "react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { FileText, Download, Eye, X, Loader2, FileX } from "lucide-react";
import { OrderDocument } from "@/lib/order-detail.actions";
import { getOrderDocuments } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface DocumentsSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  awb: string;
}

export function DocumentsSidebar({ isOpen, onClose, orderId, awb }: DocumentsSidebarProps) {
  const [documents, setDocuments] = useState<OrderDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && orderId) {
      fetchDocuments();
    }
  }, [isOpen, orderId]);

  const fetchDocuments = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await getOrderDocuments(orderId);

      if (result.ok && result.data) {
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
  };

  const handleDownload = (document: OrderDocument) => {
    // Mock download functionality
    toast.success(`Descargando ${document.file_path.split('/').pop()}`);
  };

  const handleView = (document: OrderDocument) => {
    // Mock view functionality
    toast.success(`Abriendo ${document.file_path.split('/').pop()}`);
  };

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
                {documents.map((document) => (
                  <div key={document.id} className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3 flex-1">
                        <FileText className="h-8 w-8 text-blue-600 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium text-gray-900 truncate max-w-40">
                            {document.file_path.split('/').pop()}
                          </h4>
                          <p className="text-xs text-gray-600 mt-1">
                            {document.document_type.name}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            Subido: {new Date(document.uploaded_at).toLocaleDateString('es-CL')}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge
                          variant="secondary"
                          className={
                            document.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-gray-100 text-gray-800'
                          }
                        >
                          {document.is_active ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </div>
                    </div>

                    <Separator className="my-3" />

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleView(document)}
                        className="flex-1"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Ver
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDownload(document)}
                        className="flex-1"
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