"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Check, Handshake, Scale, Tag, X } from "lucide-react";
import { IRequest_V2, Offer, Promotion } from "@/lib/types";


// ====================================================================
// FORMULARIO DE CONTRAOFERTA (Componente Interno)
// ====================================================================
const counterOfferSchema = z.object({
    new_price_per_kg: z.number().positive("El precio debe ser positivo."),
    notes: z.string().optional(),
});
type CounterOfferValues = z.infer<typeof counterOfferSchema>;

function CounterOfferForm({ request, setOpen }: { request: IRequest_V2; setOpen: (open: boolean) => void }) {
    const form = useForm<CounterOfferValues>({ resolver: zodResolver(counterOfferSchema) });

    function onSubmit(values: CounterOfferValues) {
        console.log("Contraoferta enviada:", { requestId: request.request_id, ...values });
        // En una aplicación real, aquí llamarías a tu API
        alert("Contraoferta enviada (revisa la consola).");
        setOpen(false);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="new_price_per_kg" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nueva Tarifa (USD/kg)</FormLabel>
                        <Input type="number" step="0.01" placeholder="Ej: 1.25" {...field} />
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Notas Adicionales (Opcional)</FormLabel>
                        <Textarea placeholder="Ej: Tarifa válida para embarque inmediato..." {...field} />
                        <FormMessage />
                    </FormItem>
                )}/>
                <DialogFooter>
                    <Button type="submit">Enviar Contraoferta</Button>
                </DialogFooter>
            </form>
        </Form>
    );
}

function ReceivedRequestCard({ request }: { request: IRequest_V2 }) {
    const [openCounterOffer, setOpenCounterOffer] = useState(false);
    const capacityRequestedKg = parseFloat(request.capacity_requested);

    return (
        <Card>
            <CardHeader>
                {/* NOTA: Se muestra el ID del exportador. En una app real, se buscaría el nombre. */}
                <CardTitle className="text-base">Exportador ID: {request.exporter_id}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <Scale className="h-4 w-4 text-muted-foreground"/>
                    <span>{capacityRequestedKg.toLocaleString('es-CL')} kg solicitados</span>
                </div>
                <div className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-muted-foreground"/>
                    <span>{request.product_description}</span>
                </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
                <Button variant="outline" size="sm"><X className="mr-2 h-4 w-4"/>Rechazar</Button>
                <Dialog open={openCounterOffer} onOpenChange={setOpenCounterOffer}>
                    <DialogTrigger asChild>
                        <Button variant="secondary" size="sm"><Handshake className="mr-2 h-4 w-4"/>Contraoferta</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Realizar Contraoferta</DialogTitle>
                            <DialogDescription>
                                Proponle nuevas condiciones al exportador para la solicitud de {request.exporter_id}.
                            </DialogDescription>
                        </DialogHeader>
                        <CounterOfferForm request={request} setOpen={setOpenCounterOffer} />
                    </DialogContent>
                </Dialog>
                <Button size="sm"><Check className="mr-2 h-4 w-4"/>Aceptar</Button>
            </CardFooter>
        </Card>
    );
}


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
                        {initialRequests.map(req => <ReceivedRequestCard key={req.request_id} request={req} />)}
                    </div>
                ) : (
                    <p className="text-muted-foreground">Aún no has recibido solicitudes para esta oferta.</p>
                )}
            </div>
        </div>
    );
}
