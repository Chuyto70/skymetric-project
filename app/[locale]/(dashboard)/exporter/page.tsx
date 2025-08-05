import { DashboardFilter } from "@/features/exporter/dashboard-filter";
import { OfferCard } from "@/features/forwarder/offers/offer-card";
import { getOffers } from "@/lib/offers.actions";
import { Offer } from "@/lib/types";

export default async function ExporterPage() {
  const offers = await getOffers();

  return (
    <div>
      <div className="mb-4 mt-2">

        <DashboardFilter />
      </div>
      <h1 className="text-3xl font-bold tracking-tight mb-6">Ofertas de Espacio Disponibles</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {offers.data.map((offer: Offer) => (
          <OfferCard key={offer.id_oferta} offer={offer} />
        ))}
      </div>
    </div>
  );
}