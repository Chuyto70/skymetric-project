import { useEffect, useState } from 'react';
import { getOrderStatuses } from '@/lib/order-detail.actions';
import { OrderStatus } from '@/lib/types';

export function useOrderStatuses() {
  const [statuses, setStatuses] = useState<OrderStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStatuses = async () => {
      setLoading(true);
      setError(null);

      try {
        const result = await getOrderStatuses();

        if (result.ok && result.data) {
          // Sort by step to ensure correct order
          const sortedStatuses = result.data.sort((a, b) => a.step - b.step);
          setStatuses(sortedStatuses);
        } else {
          setError('Error al cargar los estados de orden');
          console.error('Error fetching order statuses');
        }
      } catch (err) {
        console.error('Error fetching order statuses:', err);
        setError('Error al cargar los estados de orden');
      } finally {
        setLoading(false);
      }
    };

    fetchStatuses();
  }, []);

  return { statuses, loading, error };
}