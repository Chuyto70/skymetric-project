import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Eye, Download } from "lucide-react";
import { OrderDocument } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface DocumentsListProps {
  documents: OrderDocument[];
}

const handleDownload = (doc: OrderDocument) => {
  try {
    const downloadUrl = doc.file_path;
    if (downloadUrl) {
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
    const viewUrl = doc.file_path;
    if (viewUrl) {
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

export function DocumentsList({ documents }: DocumentsListProps) {
  if (documents.length === 0) return null;

  return (
    <div className="space-y-2">
      <h4 className="text-sm font-medium text-gray-700">Documentos Subidos</h4>
      {documents
        .filter(doc => doc.is_active) // Only show active documents
        .sort((a, b) => new Date(b.uploaded_at).getTime() - new Date(a.uploaded_at).getTime()) // Sort by newest first
        .map((doc) => (
        <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
          <div className="flex items-center gap-3">
            <FileText className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm font-medium truncate max-w-32">
                {doc.file_path.split('/').pop()?.split('_').slice(1).join('_') || 'Documento'}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {doc.document_type.name} • Subido {new Date(doc.uploaded_at).toLocaleDateString('es-CL', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
              Activo
            </Badge>
            <Button size="sm" variant="ghost" onClick={() => handleView(doc)} className="hover:bg-blue-50">
              <Eye className="h-4 w-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => handleDownload(doc)} className="hover:bg-green-50">
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}