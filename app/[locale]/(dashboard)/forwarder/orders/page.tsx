
import ExporterOrdersPage from "@/features/exporter/ExporterOrdersPage";
import { getOrders, getPromotion } from "@/lib/offers.actions";

export default async function MyShipmentsPage() {
  const [promotion, orders] = await Promise.all([
    getPromotion(),
    getOrders(), 
  ]);

  const airports = promotion.ok ? promotion.data.airports : [];
  return (

      <ExporterOrdersPage airports={airports} orders={orders} />
  );
}