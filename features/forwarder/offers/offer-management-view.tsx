"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

    const formatDate = (dateStr: string) => new Date(dateStr).toLocaleDateString('es-CL');
    const formatDateTime = (dateStr: string) => new Date(dateStr).toLocaleString('es-CL');

    return (
        <div className="space-y-8 ">
            {/* Resumen de la Oferta */}
            <Card className="bg-muted/30">
                <CardHeader>
                    <CardTitle>Resumen de tu Oferta</CardTitle>
                    <CardDescription>Ruta: { masterData.airports.find(a=> a.airport_id === offer.origin_id)?.iata_code} → {masterData.airports.find(a=> a.airport_id === offer.destination_id)?.iata_code}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {/* Capacidad */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Capacidad Total</p>
                            <p className="text-xl font-bold">{parseFloat(offer.capacity_total).toLocaleString('es-CL')} {offer.capacity_unit}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Capacidad Ocupada</p>
                            <p className="text-xl font-bold">{capacityUsed.toLocaleString('es-CL')} {offer.capacity_unit}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Capacidad Restante</p>
                            <p className="text-xl font-bold text-primary">{capacityRemaining.toLocaleString('es-CL')} {offer.capacity_unit}</p>
                        </div>
                    </div>

                    <Separator />

                    {/* Detalles Principales */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <p className="text-sm text-muted-foreground">Aerolínea</p>
                            <p className="text-lg font-semibold">{masterData.airlines.find(a => a.airline_id === offer.airline_id)?.name || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Tipo de Carga</p>
                            <p className="text-lg font-semibold">{masterData.cargo_types.find(c => c.cargo_type_id === offer.cargo_type_id)?.name || 'N/A'}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Fecha de Salida</p>
                            <p className="text-lg font-semibold">{formatDateTime(offer.flight_departure_date)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Fecha de Llegada</p>
                            <p className="text-lg font-semibold">{formatDateTime(offer.flight_landing_date)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Llegada de Carga</p>
                            <p className="text-lg font-semibold">{formatDateTime(offer.cargo_arrival_date)}</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Costo por Kg</p>
                            <p className="text-lg font-semibold">${parseFloat(offer.cost_per_kg_usd).toLocaleString('es-CL', { minimumFractionDigits: 2 })} USD</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Estado</p>
                            <Badge variant="outline">{offer.status_offer?.status_name || 'N/A'}</Badge>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">Tiempo de Tránsito</p>
                            <p className="text-lg font-semibold">{offer.transit_time} horas</p>
                        </div>
                    </div>

                    <Separator />

                    {/* Detalles Adicionales */}
                    <div>
                        <h4 className="text-lg font-semibold mb-3">Información Adicional</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                                <p><strong>Condiciones de Cancelación:</strong></p>
                                <p className="text-muted-foreground">{offer.cancellation_conditions || 'No especificadas'}</p>
                            </div>
                            <div>
                                <p><strong>AWB Temporal:</strong></p>
                                <p className="text-muted-foreground">{offer.temp_awb || 'No disponible'}</p>
                            </div>
                            <div>
                                <p><strong>Fecha de Creación:</strong></p>
                                <p className="text-muted-foreground">{formatDate(offer.creation_date)}</p>
                            </div>
                            {offer.update_at && (
                                <div>
                                    <p><strong>Última Actualización:</strong></p>
                                    <p className="text-muted-foreground">{formatDateTime(offer.update_at)}</p>
                                </div>
                            )}
                        </div>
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
