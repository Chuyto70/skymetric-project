import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Eye, Download } from "lucide-react";
import { OrderDocument } from "@/lib/order-detail.actions";

interface DocumentsListProps {
  documents: OrderDocument[];
}

export function DocumentsList({ documents }: DocumentsListProps) {
  if (documents.length === 0) return null;

  return (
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
  );
}