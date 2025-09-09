import { ArrowLeft, Calendar, FileText, Scale, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ForwarderOfferCard } from "@/features/exporter/forwarder-offerCard";
import Link from "next/link";
import { getOffersForRequest, getRequestById } from "@/lib/requests.actions";
import { getPromotion } from "@/lib/offers.actions";
import { Suspense } from "react";


export default async function RequestDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const currentParams = await params
  //const t = await getTranslations();
  const {data: masterData} = await getPromotion();
  const { data: request } = await getRequestById(currentParams.id);
  const {  data: offers } = await getOffersForRequest(currentParams.id);
  console.log("OFFERS FOR REQUEST", offers);
  console.log("MASTER DATA", masterData);
  console.log("REQUEST", request); 

  if (!request) {
    return <div>Solicitud no encontrada.</div>;
  }

  return (
    <div className="space-y-6">
           <Suspense fallback={<div>Loading...</div>}>
        {/* Cabecera y Navegación */}
        <div>
            <Button variant="ghost" asChild className="mb-4">
                <Link href="/exporter/requests">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver a Mis Solicitudes
                </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">Detalle de Solicitud</h1>
            <p className="text-muted-foreground font-mono text-sm">{request.request_id}</p>
        </div>

        {/* Resumen de la Solicitud */}
        <div className="border rounded-lg p-6 bg-card text-card-foreground">
            <h2 className="text-lg font-semibold mb-4">Tu Solicitud</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2"><Tag className="h-4 w-4 text-muted-foreground"/><span>
                    { masterData.cargo_types.find(cargo => cargo.cargo_type_id === request.cargo_type_id)?.name}</span></div>
                <div className="flex items-center gap-2"><Scale className="h-4 w-4 text-muted-foreground"/><span>{request.capacity_requested.toLocaleString()} kg</span></div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground"/><span>{new Date(request.departure_date).toLocaleDateString('es-CL', {dateStyle: 'long'})}</span></div>
                <div className="flex items-center gap-2 col-span-2 md:col-span-4"><FileText className="h-4 w-4 text-muted-foreground"/><span>{request.product_description}</span></div>
            </div>
        </div>

        <Separator />

        {/* Listado de Ofertas Recibidas */}
        <div>
            <h2 className="text-2xl font-bold tracking-tight mb-4">
                Ofertas Recibidas ({offers.length})
            </h2>
         
                <div className="space-y-4">
                    {offers.map((offer) => (
                        <ForwarderOfferCard key={offer.offer_id} offer={offer} masterData={masterData} />
                    ))}
                </div>
        </div>
            </Suspense>
    </div>
  );
}
