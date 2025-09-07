"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { IRequest_V2, Offer, Promotion } from "@/lib/types";
import ReceivedRequestCard from "./ReceivedRequestCard";



    
// ====================================================================
// VISTA PRINCIPAL DE GESTIÓN (Componente Exportado)
// ====================================================================
export function OfferManagementView({ offer, initialRequests, masterData }: { offer: Offer; initialRequests: IRequest_V2[], masterData:Promotion }) {
    // Se usa parseFloat porque la capacidad en la nueva interfaz es un string
    const capacityUsed = initialRequests.reduce((acc, req) => acc + parseFloat(req.capacity_requested), 0);
    const capacityRemaining = parseFloat(offer.capacity_total) - capacityUsed;

    return (
        <div className="space-y-8 ">
            {/* Resumen de la Oferta */}
            <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle>Resumen de tu Oferta</CardTitle>
                    <CardDescription>Ruta: { masterData.airports.find(a=> a.airport_id === offer.origin_id)?.iata_code} → {masterData.airports.find(a=> a.airport_id === offer.destination_id)?.iata_code}</CardDescription>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <p className="text-sm text-muted-foreground">Capacidad Total</p>
                        <p className="text-xl font-bold">{parseFloat(offer.capacity_total).toLocaleString('es-CL')} kg</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Capacidad Ocupada</p>
                        <p className="text-xl font-bold">{capacityUsed.toLocaleString('es-CL')} kg</p>
                    </div>
                    <div>
                        <p className="text-sm text-muted-foreground">Capacidad Restante</p>
                        <p className="text-xl font-bold text-primary">{capacityRemaining.toLocaleString('es-CL')} kg</p>
                    </div>
                </CardContent>
            </Card>

            <Separator />

            {/* Listado de Solicitudes */}
            <div>
                <h2 className="text-2xl font-bold tracking-tight mb-4">Solicitudes Recibidas ({initialRequests.length})</h2>
                {initialRequests.length > 0 ? (
                    <div className="space-y-4">
                        {
                            initialRequests.map(req => <ReceivedRequestCard key={req.request_id} request={req} offer={offer} masterData={masterData} />)
                        }
                    </div>
                ) : (
                    <p className="text-muted-foreground">Aún no has recibido solicitudes para esta oferta.</p>
                )}
            </div>
        </div>
    );
}
