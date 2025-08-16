import { Promotion } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RequestForm } from "@/features/exporter/request-form";
import { getPromotion } from "@/lib/offers.actions";


export default async function NewRequestPage() {
  const masterData = await getPromotion();

  return (
    <div className="space-y-6">
       <div>
            <Button variant="ghost" asChild className="mb-4">
                <Link href="/exporter/requests">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver a Mis Solicitudes
                </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">Publicar Nueva Solicitud</h1>
            <p className="text-muted-foreground">Completa el formulario para que los forwarders puedan enviarte sus ofertas.</p>
        </div>
      <RequestForm masterData={masterData.data} />
    </div>
  );
}
