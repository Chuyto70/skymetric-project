import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { RequestsView } from "@/features/exporter/requests-view";
import { getRequests } from "@/lib/requests.actions";
import { getPromotion } from "@/lib/offers.actions";

export default async function MyRequestsPage() {
  //const t = await getTranslations();
  
  const [ rawRequests, masterData] = await Promise.all([
    getRequests(),
    getPromotion(),
  ]);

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
      
      <RequestsView requests={rawRequests.data} masterData={masterData.data} />
    </div>
  );
}