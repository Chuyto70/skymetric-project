import { ArrowLeft, Calendar, Scale, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { CreateOfferForRequestForm } from "@/features/forwarder/requests/create-offer-for-request-form";
import { getRequestById } from "@/lib/requests.actions";
import { getPromotion } from "@/lib/offers.actions";

export default async function CreateOfferForRequestPage({ params }: { params: Promise<{ request_id: string }> }) {
    const currentParams = await params
    const [request, promotion] = await Promise.all([
        getRequestById(currentParams.request_id),
        getPromotion()
    ]);

    if (!request.data) return <div>Solicitud no encontrada.</div>;
    const { data: requestData } = request;
    const { data: masterData } = promotion;

    return (
        <div className="space-y-6">
        <div>
            <Button variant="ghost" asChild className="mb-4 -ml-4">
            <Link href="/forwarder/requests">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Volver a Demandas
            </Link>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight">Crear Oferta para Solicitud</h1>
            <p className="text-muted-foreground">Estás ofertando para la solicitud <span className="font-mono text-xs">{requestData.request_id}</span>.</p>
        </div>
        <Card className="bg-muted/30">
            <CardHeader>
                <CardTitle>Resumen de la Solicitud</CardTitle>
                <CardDescription>
                    {masterData.airports.find(a => a.airport_id === requestData.origin_id)?.iata_code} → {masterData.airports.find(a => a.airport_id === requestData.destination_id)?.iata_code}
                </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2"><Scale className="h-4 w-4 text-muted-foreground"/><span><span className="font-semibold">{requestData.capacity_requested} kg</span> solicitados</span></div>
                <div className="flex items-center gap-2"><Tag className="h-4 w-4 text-muted-foreground"/><span>{requestData.product_description}</span></div>
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground"/><span>Para el <span className="font-semibold">{new Date(requestData.departure_date).toLocaleDateString('es-CL', {dateStyle: 'long'})}</span></span></div>
            </CardContent>
        </Card>
        <CreateOfferForRequestForm request={requestData} masterData={masterData} />
        </div>
    );
}
