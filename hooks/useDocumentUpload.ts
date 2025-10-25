import { useState } from 'react';
import { uploadDocument } from '@/lib/order-detail.actions';
import { toast } from 'sonner';

export function useDocumentUpload(orderId: string) {
  const [uploading, setUploading] = useState<Record<string, boolean>>({});

  const handleUpload = async (documentTypeId: number, file: File) => {
    setUploading(prev => ({ ...prev, [documentTypeId.toString()]: true }));

    try {
      const result = await uploadDocument(orderId, documentTypeId, file);

      if (result.ok) {
        toast.success('Documento subido exitosamente');
        // Refresh the page to update the document list
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al subir el documento');
      }
    } catch (error) {
      toast.error('Error inesperado al subir el documento');
    } finally {
      setUploading(prev => ({ ...prev, [documentTypeId.toString()]: false }));
    }
  };

  const handleFileSelect = (documentTypeId: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    console.log("documentTypeId", documentTypeId);
    
    if (file) {
      handleUpload(documentTypeId, file);
    }
  };

  return { uploading, handleFileSelect };
}