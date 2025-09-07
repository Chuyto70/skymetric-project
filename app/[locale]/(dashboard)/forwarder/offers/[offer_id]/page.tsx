import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { OfferManagementView } from "@/features/forwarder/offers/offer-management-view";
import { getOfferById, getPromotion, getRequestsForOffer } from "@/lib/offers.actions";


// --- COMPONENTE DE PÁGINA ---
export default async function OfferDetailPage({ params }: { params: Promise<{ offer_id: string }> }) {
  
  const currentParams = await params;
  const [offer, requests, masterData] = await Promise.all([
    getOfferById(currentParams.offer_id),
    getRequestsForOffer(currentParams.offer_id),
    getPromotion()
  ]);
  console.log("Offer:", offer);
  console.log("Requests:", requests);
  console.log("Master Data:", masterData);
  

  if (!offer) {
    return <div>Oferta no encontrada.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <Button variant="ghost" asChild className="mb-4">
          <Link href="/forwarder/offers">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Volver a Mis Ofertas
          </Link>
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">Gestionar Oferta</h1>
        <p className="text-muted-foreground">Revisa y responde a las solicitudes de los exportadores para esta oferta.</p>
      </div>
      {
       offer.data && masterData.data &&
        <OfferManagementView 
          offer={offer.data} 
          initialRequests={requests.data } 
          masterData={masterData.data}

        />
      }
    </div>
  );
}
