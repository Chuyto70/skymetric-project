import { ExporterPanelOptions } from "@/components/exporter-panel-options";
import { StatsGrid } from "@/features/exporter/stats-grid";
import { OfferCard } from "@/features/forwarder/offers/offer-card";
import { getOffers, getPromotion } from "@/lib/offers.actions";
import { Offer } from "@/lib/types";

export default async function ExporterPage() {
  const offers = await getOffers();
  const promotions = await getPromotion();
  

  return (
    <div className="mb-8">
      <ExporterPanelOptions />
      <div className="my-8">
        <StatsGrid /> 
      </div>
      <h1 className="text-3xl font-bold tracking-tight mb-6 text-primary">Ofertas de Espacio Disponibles</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {offers.data.map((offer: Offer) => (
          <OfferCard key={offer.id_oferta} offer={offer} airlines={promotions.data.airlines} airports={promotions.data.airports} cargoTypes={promotions.data.cargo_types} />
        ))}
      </div>
    </div>
  );
}