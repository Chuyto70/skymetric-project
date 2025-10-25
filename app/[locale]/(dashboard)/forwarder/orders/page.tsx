
import { ForwarderOrdersTable } from "@/features/forwarder/ForwarderOrdersTable";
import { getOrders, getPromotion } from "@/lib/offers.actions";

export default async function ForwarderOrdersPage() {
  const [promotion, orders] = await Promise.all([
    getPromotion(),
    getOrders(),
  ]);

  const airports = promotion.ok ? promotion.data.airports : [];
  const cargoTypes = promotion.ok ? promotion.data.cargo_types : [];
  return (
    <div className="bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mis Órdenes</h1>
          <p className="mt-1 text-gray-600">
            Gestiona el estado de tus órdenes de transporte aéreo.
          </p>
        </header>

        <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm mb-6">
          <ForwarderOrdersTable orders={orders} airports={airports} cargoTypes={cargoTypes} />
        </div>
      </div>
    </div>
  );
}