import { ArrowLeft, Calendar, DollarSign, Info, Scale, Tag, Thermometer, Truck, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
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

    const cargoType = masterData.cargo_types.find(c => c.cargo_type_id === requestData.cargo_type_id);
    const createdDate = new Date(requestData.created_date);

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
            <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center gap-2"><Scale className="h-4 w-4 text-muted-foreground"/><span><span className="font-semibold">{requestData.capacity_requested} kg</span> solicitados</span></div>
                    <div className="flex items-center gap-2"><Tag className="h-4 w-4 text-muted-foreground"/><span>{requestData.product_description}</span></div>
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground"/><span>Salida: <span className="font-semibold">{new Date(requestData.departure_date).toLocaleDateString('es-CL', {dateStyle: 'long'})}</span></span></div>
                    <div className="flex items-center gap-2"><Truck className="h-4 w-4 text-muted-foreground"/><span>Tipo: <span className="font-semibold">{cargoType?.name || 'N/A'}</span></span></div>
                    <div className="flex items-center gap-2"><DollarSign className="h-4 w-4 text-muted-foreground"/><span>Presupuesto Máx: <span className="font-semibold">${parseFloat(requestData.max_cost_usd).toLocaleString('es-CL', { minimumFractionDigits: 2 })} USD/kg</span></span></div>
                    <div className="flex items-center gap-2"><User className="h-4 w-4 text-muted-foreground"/><span>Exportador: <span className="font-semibold">{requestData.exporter_id}</span></span></div>
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-muted-foreground"/><span>Creada: <span className="font-semibold">{createdDate.toLocaleDateString('es-CL', { dateStyle: 'medium' })}</span></span></div>
                    {requestData.status_request && (
                        <div className="flex items-center gap-2"><Badge variant="outline">{requestData.status_request.status_name}</Badge></div>
                    )}
                </div>

                {/* Detalles Adicionales */}
                {(requestData.required_temperature || requestData.volumetric_dimensions || requestData.special_requests) && (
                    <div className="space-y-2 pt-4 border-t">
                        {requestData.required_temperature && (
                            <div className="flex items-center gap-2 text-sm">
                                <Thermometer className="h-4 w-4 text-muted-foreground" />
                                <span>Temperatura Requerida: <span className="font-semibold">{requestData.required_temperature}</span></span>
                            </div>
                        )}
                        {requestData.volumetric_dimensions && (
                            <div className="flex items-center gap-2 text-sm">
                                <Scale className="h-4 w-4 text-muted-foreground" />
                                <span>Dimensiones Volumétricas: <span className="font-semibold">{requestData.volumetric_dimensions}</span></span>
                            </div>
                        )}
                        {requestData.special_requests && (
                            <div className="space-y-1">
                                <div className="flex items-center gap-2 text-sm">
                                    <Info className="h-4 w-4 text-muted-foreground" />
                                    <span>Requerimientos Especiales:</span>
                                </div>
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 p-2 rounded-md ml-6">
                                    {requestData.special_requests}
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
        <CreateOfferForRequestForm request={requestData} masterData={masterData} />
        </div>
    );
}
