import { ExporterRequest } from "@/lib/types";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { RequestForm } from "@/features/exporter/request-form";
import { getPromotion } from "@/lib/offers.actions";
import { getRequestById } from "@/lib/requests.actions";



export default async function EditRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const currentParams = await params;
  const [masterData, requestDetails] = await Promise.all([
    getPromotion(),
    getRequestById(currentParams.id)
  ]);

  if (!requestDetails) {
    return <div>Solicitud no encontrada.</div>;
  }

  return (
    <div className="space-y-6">
      <div>
            <Button variant="ghost" asChild className="mb-4">
                <Link href="/exporter/requests">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Volver
                </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">Editar Solicitud</h1>
            <p className="text-muted-foreground font-mono text-sm">{requestDetails.data?.request_id}</p>
        </div>
      <RequestForm masterData={masterData.data} initialData={requestDetails.data} />
    </div>
  );
}
