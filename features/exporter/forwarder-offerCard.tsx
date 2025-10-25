"use client";

import { IRequest_V2, Offer, Promotion } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Calendar, Check, CheckCircle, Clock, MapPin, Plane, Scale, Truck, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { acceptProposalAndCreateOrder, rejectProposal } from "@/lib/requests.actions";
import { useRouter } from "next/navigation";
import Image from "next/image";

// Componente reutilizado
function InfoDetail({ label, value, icon: Icon, imageUrl }: Readonly<{ label: string; value: React.ReactNode; icon: React.ElementType, imageUrl?: string }>) {
    return (
        <div className="flex items-center gap-2">
            {imageUrl ? <Image src={imageUrl} alt={label} width={24} height={24} className="rounded-full" /> : <Icon className="h-4 w-4 mt-1 text-muted-foreground" />}
            <div className="flex flex-col">
                <p className="text-xs font-medium uppercase text-muted-foreground">{label}</p>
                <p className="text-sm font-semibold text-foreground">{value}</p>
            </div>
        </div>
    );
}

export function ForwarderOfferCard({ offer, masterData, requestId }: { offer: Offer, masterData: Promotion,
    requestId: string }) {

    const router = useRouter();
    const airline = masterData.airlines.find(a => a.airline_id === offer.airline_id);
    const originAirport = masterData.airports.find(a => a.airport_id === offer.origin_id);
    const destinationAirport = masterData.airports.find(a => a.airport_id === offer.destination_id);
    const cargoType = masterData.cargo_types.find(c => c.cargo_type_id === offer.cargo_type_id);

    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('es-CL');
    const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const handleAccept = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        toast.loading("Creando tu orden...");

        const result = await acceptProposalAndCreateOrder(offer.offer_id);
        
        toast.dismiss();
        if (result.ok) {
            toast.success("¡Oferta aceptada! Tu orden ha sido creada.");
            setIsSubmitting(false);
            // Redirige al usuario a la página de embarques para ver la nueva orden
            router.push('/exporter/shipments');
        } else {
            toast.error("Hubo un error al aceptar la oferta.", {
                description: result.error?.message || "Por favor, inténtalo de nuevo."
            });
            setIsSubmitting(false);
        }
    };

    const handleReject = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);
        toast.loading("Rechazando oferta...");

        const result = await rejectProposal(requestId, offer.offer_id);
        
        toast.dismiss();
        if (result.ok) {
            toast.success("La oferta ha sido rechazada.");
            // La UI se actualizará automáticamente gracias a revalidatePath
        } else {
            toast.error("Hubo un error al rechazar la oferta.", {
                description: result.error?.message || "Por favor, inténtalo de nuevo."
            });
        }
        setIsSubmitting(false); // Se resetea el estado en ambos casos
    };

    const getStatusVariant = (status: string) => {
        switch (status) {
            case "Aceptada":
                return "default";
            case "Cancelada":
                return "destructive";
            case "Cerrada":
                return "default"; // Use green/default for accepted/closed status
            default:
                return "secondary";
        }
    };
    console.log("offer", offer);
    
    return (
        <Card className={`w-full transition-all hover:border-primary/80 hover:shadow-lg ${offer.status_offer?.status_name === "Cerrada" ? "border-green-500 bg-green-50/50" : ""}`}>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                        {offer.status_offer?.status_name === "Cerrada" && <CheckCircle className="h-5 w-5 text-green-600" />}
                        {offer.forwarder_id}
                    </CardTitle>
                    {offer.status_offer?.status_name && <Badge variant={getStatusVariant(offer.status_offer?.status_name)}>{offer.status_offer?.status_name}</Badge>}
                </div>
                <CardDescription className="text-2xl font-bold text-primary">${offer.cost_per_kg_usd} / kg</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                <InfoDetail label="Aerolínea" value={airline?.name} icon={Plane} imageUrl={airline?.logo_url} />
                <InfoDetail label="Capacidad Ofertada" value={`${parseFloat(offer.capacity_total).toLocaleString('es-CL')} ${offer.capacity_unit}`} icon={Scale} />
                <InfoDetail label="ETD" value={formatDateTime(offer.flight_departure_date)} icon={Calendar} />
                <InfoDetail label="ETA" value={formatDateTime(offer.flight_landing_date)} icon={Calendar} />
                <InfoDetail label="Ruta" value={`${originAirport?.iata_code || 'N/A'} → ${destinationAirport?.iata_code || 'N/A'}`} icon={MapPin} />
                <InfoDetail label="Tipo de Carga" value={cargoType?.name || 'N/A'} icon={Truck} />
                <InfoDetail label="Llegada de Carga" value={formatDateTime(offer.cargo_arrival_date)} icon={Calendar} />
                <InfoDetail label="Tiempo de Tránsito" value={`${offer.transit_time} horas`} icon={Clock} />
                <InfoDetail label="Creada" value={formatDate(offer.creation_date)} icon={Calendar} />
                {offer.temp_awb && <InfoDetail label="AWB Temporal" value={offer.temp_awb} icon={Plane} />}
            </CardContent>
            {offer.cancellation_conditions && (
                <>
                    <Separator className="my-4" />
                    <CardContent>
                        <p className="text-xs text-muted-foreground italic">&quot;{offer.cancellation_conditions}&quot;</p>
                    </CardContent>
                </>
            )}
            { offer.status_offer?.status_name !== "Cerrada" && <CardFooter className="flex justify-end gap-2 pt-4">
                <Button variant="outline" size="sm" onClick={handleReject} disabled={isSubmitting}>
                    <X className="mr-2 h-4 w-4" />
                    Rechazar
                </Button>
                <Button size="sm" onClick={handleAccept} disabled={isSubmitting}>
                    <Check className="mr-2 h-4 w-4" />
                    Aceptar Oferta
                </Button>
            </CardFooter>}
            { offer.status_offer?.status_name === "Cerrada" && <CardFooter className="flex justify-center pt-4">
                <div className="flex items-center gap-2 text-green-700 font-semibold">
                    <CheckCircle className="h-5 w-5" />
                    ¡Oferta Aceptada!
                </div>
            </CardFooter>}
        </Card>
    );
}
