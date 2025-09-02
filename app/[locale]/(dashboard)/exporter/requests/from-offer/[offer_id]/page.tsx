import { Offer } from "@/lib/types"; // Asumo que tienes MOCK_OFFERS
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { RequestFromOfferForm } from "@/features/exporter/request-from-offerForm";
import { getOfferById, getPromotion } from "@/lib/offers.actions";


export default async function RequestFromOfferPage({ params }: { params: Promise<{ offer_id: string }> }) {
    const currentParams = await params
  const { data: offer } = await getOfferById(currentParams.offer_id);
  const { data: promotion } = await getPromotion();

  if (!offer) {
    return <div>Oferta no encontrada.</div>;
  }

  return (
    <div className="space-y-6 w-full mx-auto">
      <div>
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/exporter/search-space">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a la Búsqueda
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Solicitar Espacio en Oferta</h1>
        <p className="text-muted-foreground">Estás a punto de solicitar espacio para la siguiente oferta. Completa los detalles de tu carga.</p>
      </div>

      {/* Resumen de la Oferta */}
      <Card>
        <CardHeader>
          <CardTitle>Resumen de la Oferta</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Aquí puedes mostrar detalles de la oferta como ruta, fecha, etc. */}
          <p><strong>Ruta:</strong> {promotion.airports.find((a) => a.airport_id === offer.origin_id)?.iata_code} → {promotion.airports.find((a) => a.airport_id === offer.destination_id)?.iata_code}</p>
          <p><strong>Capacidad Disponible:</strong> {offer.capacity_total} {offer.capacity_unit}</p>
          <p><strong>Precio por Kg:</strong> ${offer.cost_per_kg_usd}</p>
          <p><strong>Fecha de Salida:</strong> {new Date(offer.flight_departure_date).toLocaleDateString()}</p>
          <p><strong>Fecha de Llegada:</strong> {new Date(offer.cargo_arrival_date).toLocaleDateString()}</p>
          <p><strong>Aerolínea:</strong> {promotion.airlines.find((a) => a.airline_id === offer.airline_id)?.name}</p>
        </CardContent>
      </Card>

      {/* Formulario para la solicitud */}
      <RequestFromOfferForm offer={offer} masterData={promotion} />
    </div>
  );
}
