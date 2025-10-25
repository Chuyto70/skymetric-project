import { useEffect, useState } from 'react';
import { Order } from '@/lib/types';
import { getOrderById, getOrderDocuments, OrderDocument } from '@/lib/order-detail.actions';
import { mockOrders, mockOrderDocuments } from '@/data/mockdata';

export function useOrderData(orderId: string) {
  const [order, setOrder] = useState<Order | null>(null);
  const [documents, setDocuments] = useState<OrderDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrderAndDocuments = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch order data
        const orderResult = await getOrderById(orderId);

        if (orderResult.ok && orderResult.data) {
          setOrder(orderResult.data);
        } else {
          // Fallback to mock data for demo purposes
          console.warn('Order API call failed, using mock data');
          const foundOrder = mockOrders.find(o => o.order_id === orderId) || mockOrders[0];
          setOrder(foundOrder);
        }

        // Fetch documents data
        const documentsResult = await getOrderDocuments(orderId);

        if (documentsResult.ok && documentsResult.data) {
          setDocuments(documentsResult.data);
        } else {
          // Fallback to mock documents for demonstration
          console.warn('Documents API call failed, using mock data');
          setDocuments(mockOrderDocuments);
        }
      } catch (err) {
        console.error('Error fetching order and documents:', err);
        // Fallback to mock data
        const foundOrder = mockOrders.find(o => o.order_id === orderId) || mockOrders[0];
        setOrder(foundOrder);
        setDocuments(mockOrderDocuments);
        setError('Error al cargar el embarque. Mostrando datos de demostración.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderAndDocuments();
  }, [orderId]);

  return { order, documents, loading, error };
}