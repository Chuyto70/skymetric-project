"use client";

import { ActiveShipment } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FileText, MessageSquare, Pencil, Waypoints } from "lucide-react";

// Reutilizamos este componente de la tarjeta anterior para consistencia
function InfoDetail({ label, value }: { label: string; value: string | React.ReactNode }) {
    return (
        <div className="flex flex-col space-y-1">
            <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
            <p className="text-sm font-semibold text-foreground">{value}</p>
        </div>
    );
}

export function ActiveShipmentCard({ shipment }: { shipment: ActiveShipment }) {
    
    const handleAction = (action: string) => {
        console.log(`${action} para el embarque ${shipment.awb}`);
        // Lógica para cada acción
    };

    return (
        <Card className="w-full transition-all hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg font-bold text-primary">
                    {shipment.awb}
                </CardTitle>
                <Badge variant="outline" className="border-sky-500 text-sky-600">
                    {shipment.status}
                </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
                <Separator />
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-2">
                    <InfoDetail label="Exportador" value={shipment.exporterName} />
                    <InfoDetail label="Ruta" value={`${shipment.route.origin} → ${shipment.route.destination}`} />
                    <InfoDetail 
                        label="ETD" 
                        value={shipment.etd.toLocaleString('es-CL', { 
                            month: 'short', 
                            day: 'numeric', 
                            hour: '2-digit', 
                            minute: '2-digit',
                            hour12: true 
                        })} 
                    />
                    <InfoDetail label="Peso" value={`${shipment.weightKg.toLocaleString('es-CL')} kg`} />
                    <InfoDetail label="Producto" value={shipment.productDescription} />
                </div>
            </CardContent>
            <CardFooter className="flex flex-wrap justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => handleAction('Manage Shipment')}>
                    <FileText className="mr-2 h-4 w-4" />
                    Manage Shipment
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleAction('Update Milestones')}>
                    <Waypoints className="mr-2 h-4 w-4" />
                    Update Milestones
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleAction('Start Audit')}>
                    <Pencil className="mr-2 h-4 w-4" />
                    Start Audit
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleAction('Open Chat')}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Open Chat
                </Button>
            </CardFooter>
        </Card>
    );
}
