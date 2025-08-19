"use client";

import { ForwarderOffer } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar, Check, Plane, Scale, X } from "lucide-react";

// Componente reutilizado
function InfoDetail({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon: React.ElementType }) {
    return (
        <div className="flex items-start gap-2">
            <Icon className="h-4 w-4 mt-1 text-muted-foreground" />
            <div className="flex flex-col">
                <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
                <p className="text-sm font-semibold text-foreground">{value}</p>
            </div>
        </div>
    );
}

export function ForwarderOfferCard({ offer }: { offer: ForwarderOffer }) {

    const handleAccept = () => alert(`Oferta ${offer.offerId} aceptada.`);
    const handleReject = () => alert(`Oferta ${offer.offerId} rechazada.`);

    return (
        <Card className="w-full transition-all hover:border-primary/80 hover:shadow-lg">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle>{offer.forwarderName}</CardTitle>
                    {offer.totalCapacityOfferedKg < 5000 && <Badge variant="destructive">Oferta Parcial</Badge>}
                </div>
                <CardDescription className="text-2xl font-bold text-primary">${offer.costPerKg.toFixed(2)} / kg</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <InfoDetail label="Aerolínea" value={offer.airline} icon={Plane} />
                <InfoDetail label="Capacidad Ofertada" value={`${offer.totalCapacityOfferedKg.toLocaleString('es-CL')} kg`} icon={Scale} />
                <InfoDetail label="ETD" value={new Date(offer.etd).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })} icon={Calendar} />
                <InfoDetail label="ETA" value={new Date(offer.eta).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })} icon={Calendar} />
            </CardContent>
            {offer.notes && (
                <>
                    <Separator className="my-4" />
                    <CardContent>
                        <p className="text-xs text-muted-foreground italic">&quot;{offer.notes}&quot;</p>
                    </CardContent>
                </>
            )}
            <CardFooter className="flex justify-end gap-2 pt-4">
                <Button variant="outline" size="sm" onClick={handleReject}>
                    <X className="mr-2 h-4 w-4" />
                    Rechazar
                </Button>
                <Button size="sm" onClick={handleAccept}>
                    <Check className="mr-2 h-4 w-4" />
                    Aceptar Oferta
                </Button>
            </CardFooter>
        </Card>
    );
}
