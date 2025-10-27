import { Button } from "@/components/ui/button";
import { Upload, FileText } from "lucide-react";

export function FallbackDocumentUpload() {
  return (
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
  );
}