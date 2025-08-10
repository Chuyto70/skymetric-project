"use client";

import { PendingBookingRequest } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

// Componente para mostrar un detalle específico dentro de la tarjeta
function InfoDetail({ label, value }: { label: string; value: string | React.ReactNode }) {
    return (
        <div className="flex flex-col space-y-1">
            <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
            <p className="text-sm font-semibold text-foreground">{value}</p>
        </div>
    );
}


export function PendingRequestCard({ request }: { request: PendingBookingRequest }) {
    // const t = useTranslations("Dashboard.pendingRequests"); // Para traducciones futuras

    const handleAccept = () => {
        console.log(`Solicitud ${request.id} aceptada`);
        // Lógica para aceptar la solicitud
    };

    const handleReject = () => {
        console.log(`Solicitud ${request.id} rechazada`);
        // Lógica para rechazar la solicitud
    };

    return (
        <Card className="w-full transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold text-primary">
                    Request #{request.id}
                </CardTitle>
                <Badge variant="outline" className="border-yellow-500 text-yellow-600">
                    {request.status}
                </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
                <Separator />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-2">
                    <InfoDetail label="Exportador" value={request.exporterName} />
                    <InfoDetail label="Proposed AWB" value={request.proposedAwb} />
                    <InfoDetail label="Peso" value={`${request.weightKg.toLocaleString('es-CL')} kg`} />
                    <InfoDetail label="Producto" value={request.productDescription} />
                    <InfoDetail 
                        label="Vuelo Solicitado" 
                        value={`${request.requestedFlight.origin} → ${request.requestedFlight.destination}, ${request.requestedFlight.date.toLocaleDateString('es-CL', { month: 'short', day: 'numeric' })}`} 
                    />
                </div>
                <Separator />
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="destructive" onClick={handleReject}>
                    Rechazar Solicitud
                </Button>
                <Button variant="default" onClick={handleAccept} className="bg-green-600 hover:bg-green-700">
                    Aceptar Solicitud
                </Button>
            </CardFooter>
        </Card>
    );
}
