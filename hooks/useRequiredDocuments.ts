import { useEffect, useState } from 'react';
import { getRequiredDocuments, RequiredDocumentsResponse } from '@/lib/order-detail.actions';

export function useRequiredDocuments(orderId: string) {
  const [requiredDocumentsData, setRequiredDocumentsData] = useState<RequiredDocumentsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRequiredDocuments = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getRequiredDocuments(orderId);

        if (result.ok && result.data) {
          setRequiredDocumentsData(result.data);
        } else {
          console.warn('Required documents API call failed');
          setError('Error al cargar documentos requeridos');
        }
      } catch (err) {
        console.error('Error fetching required documents:', err);
        setError('Error al cargar documentos requeridos');
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchRequiredDocuments();
    }
  }, [orderId]);

  return { requiredDocumentsData, loading, error };
}