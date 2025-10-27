import { useState } from 'react';
import { toast } from 'sonner';
import { confirmDelivery, submitDocuments, revertState, confirmExporterDocuments } from '@/lib/order-state.actions';
import { Order, OrderState } from '@/lib/types';

export function useShipmentActions(order: Order | null) {
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const handleAction = async (
    action: () => Promise<{ ok: boolean; error?: string }>,
    successMessage: string,
    actionKey: string
  ) => {
    setLoading(prev => ({ ...prev, [actionKey]: true }));
    try {
      const result = await action();
      if (result.ok) {
        toast.success(successMessage);
        // Refresh order data
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error en la acción');
      }
    } catch (error) {
      toast.error('Error inesperado');
    } finally {
      setLoading(prev => ({ ...prev, [actionKey]: false }));
    }
  };

  const getNextAction = () => {
    if (!order) return null;
    const currentState = order.estado.status_name as OrderState;

    switch (currentState) {
      case 'created':
        return {
          label: 'Subir Documentos',
          action: () => handleAction(
            () => submitDocuments(order.order_id, { invoice: true, packing_list: true }),
            'Documentos subidos exitosamente',
            'documents'
          ),
          loading: loading.documents
        };
      case 'exporter_documents':
        return {
          label: 'Confirmar Documentos',
          action: () => handleAction(
            () => confirmExporterDocuments(order.order_id),
            'Documentos confirmados exitosamente',
            'confirmDocuments'
          ),
          loading: loading.confirmDocuments
        };
      case 'cargo_departed':
        return {
          label: 'Confirmar Recepción',
          action: () => handleAction(
            () => confirmDelivery(order.order_id),
            'Recepción confirmada',
            'delivery'
          ),
          loading: loading.delivery
        };
      default:
        return null;
    }
  };

  return { loading, handleAction, getNextAction };
}