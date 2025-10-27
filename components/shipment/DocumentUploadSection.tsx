import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";
import { RequiredDocument } from "@/lib/order-detail.actions";

interface DocumentUploadSectionProps {
  requiredDocuments: RequiredDocument[];
  uploading: Record<string, boolean>;
  onFileSelect: (documentTypeId: number) => (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function DocumentUploadSection({
  requiredDocuments,
  uploading,
  onFileSelect
}: DocumentUploadSectionProps) {
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  return (
    <div className=" grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 repeat-auto-fill">
      {requiredDocuments.map((doc) => (
        <div key={doc.document_type_id} className={`border-2 rounded-lg p-4 transition-all ${
          doc.is_uploaded
            ? 'border-green-300 bg-green-50'
            : 'border-dashed border-gray-300 hover:border-blue-300'
        }`}>
          <div className="text-center">
            <div className={`mx-auto h-8 w-8 mb-2 ${
              doc.is_uploaded ? 'text-green-600' : 'text-gray-400'
            }`}>
              {doc.is_uploaded ? (
                <CheckCircle2 className="h-8 w-8" />
              ) : (
                <Upload className="h-8 w-8" />
              )}
            </div>
            <h3 className="font-medium text-gray-900 mb-1 line-clamp-1">{doc.description}</h3>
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
              onChange={onFileSelect(doc.document_type_id)}
              className="hidden"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <Button
              size="sm"
              variant="outline"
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
  );
}