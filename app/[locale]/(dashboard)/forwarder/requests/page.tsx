import DemandsView from "@/features/forwarder/requests/demands-view";
import { getUserSession } from "@/lib/auth.actions";
import { getPromotion } from "@/lib/offers.actions";
import { getRequests } from "@/lib/requests.actions";

export default async function RequestPage() {
  const { user } = await getUserSession();
  const { data : promotions } = await getPromotion();
  const { data : demands } = await getRequests();
  

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight mb-6 text-primary">Solicitudes de espacio</h1>
      <DemandsView initialDemands={demands} masterData={{ airports: promotions.airports, cargo_types: promotions.cargo_types, airlines: promotions.airlines }} user={user} />
    </div>
  );
}