/* eslint-disable @typescript-eslint/no-explicit-any */
import { getTranslations } from "next-intl/server";
import { ExporterRequest, IRequest_V2, Promotion } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { RequestsView } from "@/features/exporter/requests-view";
import { getPromotion } from "@/lib/offers.actions";
import { getRequests } from "@/lib/requests.actions";


function mapRequests(rawRequests: IRequest_V2[], masterData: Promotion): ExporterRequest[] {
    // En un caso real, necesitaríamos un endpoint que nos diga cuántas ofertas tiene cada solicitud.
    // Por ahora, lo simulamos.
    const mockOffersCount: { [key: string]: number } = {
        "a1b2c3d4-e5f6-7890-1234-567890abcdef": 3,
        "b2c3d4e5-f6a7-8901-2345-67890abcdef1": 0,
    };

    return rawRequests.map(raw => ({
        requestId: raw.request_id,
        exporterId: raw.exporter_id,
        originName: masterData.airports.find(a => a.airport_id === raw.origin_id)?.name || 'N/A',
        destinationName: masterData.airports.find(a => a.airport_id === raw.destination_id)?.name || 'N/A',
        cargoTypeName: masterData.cargo_types.find(c => c.cargo_type_id === raw.cargo_type_id)?.name || 'N/A',
        departureDate: raw.departure_date,
        capacityRequested: parseInt(raw.capacity_requested, 10) || 0,
        productDescription: raw.product_description,
        requestStatus: 
            raw.status_request?.status_name === "Abierta" ||
            raw.status_request?.status_name === "Cerrada" ||
            raw.status_request?.status_name === "Parcialmente Cubierta"
                ? raw.status_request.status_name
                : "Abierta",
        offersCount: mockOffersCount[raw.request_id] || 0,
    }));
}

export default async function MyRequestsPage() {
  const t = await getTranslations();
  
  const [masterData, rawRequests] = await Promise.all([
    getPromotion(),
    getRequests()
  ]);

  const requests = mapRequests(rawRequests.data, masterData.data);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mis Solicitudes de Espacio</h1>
          <p className="text-muted-foreground">Gestiona todas las solicitudes que has publicado en el marketplace.</p>
        </div>
        <Button asChild>
            <Link href="/exporter/requests/new-request">
                <PlusCircle className="mr-2 h-4 w-4" />
                Publicar Nueva Solicitud
            </Link>
        </Button>
      </div>
      
      <RequestsView requests={requests} />
    </div>
  );
}