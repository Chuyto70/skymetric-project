"use client";

import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useOrderData } from "@/hooks/useOrderData";
import { useShipmentActions } from "@/hooks/useShipmentActions";
import { ShipmentProgress } from "@/components/shipment/ShipmentProgress";
import { ShipmentTimeline } from "@/components/shipment/ShipmentTimeline";
import { ShipmentDetails } from "@/components/shipment/ShipmentDetails";
import { DocumentsSection } from "@/components/shipment/DocumentsSection";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    MessageCircle,
    RefreshCw,
    AlertTriangle
} from "lucide-react";
import { cancelOrder } from "@/lib/order-state.actions";
import { Order, OrderState } from "@/lib/types";
import { useState } from "react";

export default function OrderManagementPage() {
    const params = useParams();
    const orderId = params.order_id as string;
    const [loading, setLoading] = useState<Record<string, boolean>>({});

    const { order, documents, loading: pageLoading, error } = useOrderData(orderId);
    const { handleAction, getNextAction } = useShipmentActions(order);

    const handleContingencyAction = async (action: () => Promise<{ ok: boolean; error?: string }>, successMessage: string, actionKey: string) => {
        setLoading(prev => ({ ...prev, [actionKey]: true }));
        try {
            const result = await action();
            if (result.ok) {
                toast.success(successMessage);
                setTimeout(() => window.location.reload(), 1000);
            } else {
                toast.error(result.error || 'Error en la acción');
            }
        } catch (error) {
            toast.error('Error inesperado');
        } finally {
            setLoading(prev => ({ ...prev, [actionKey]: false }));
        }
    };

    if (pageLoading) {
        return (
            <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Cargando orden...</p>
            </div>
        );
    }

    if (!order) {
        return <div className="p-8 text-center">Orden no encontrada</div>;
    }

    if (error) {
        toast.error(error);
    }

    const nextAction = getNextAction();

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Gestionar Embarque {order.awb}
                            </h1>
                            <p className="mt-1 text-gray-600">
                                Exportador: {order.exporter_name}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" size="sm">
                                <MessageCircle className="mr-2 h-4 w-4" />
                                Abrir Chat
                            </Button>
                            <Button variant="outline" size="sm">
                                <RefreshCw className="mr-2 h-4 w-4" />
                                Actualizar
                            </Button>
                        </div>
                    </div>
                </div>

                <ShipmentProgress order={order} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Documents Section - Now Primary */}
                    <div className="lg:col-span-2">
                        <DocumentsSection order={order} documents={documents} />
                    </div>

                    {/* Timeline & Order Details - Secondary */}
                    <div className="space-y-6">
                        <ShipmentTimeline order={order} nextAction={nextAction} />
                        <ShipmentDetails order={order} />

                        {/* Contingency Actions */}
                        {(order.estado.status_name === 'DocumentsSubmitted' ||
                          order.estado.status_name === 'TruckAtAirport' ||
                          order.estado.status_name === 'TruckUnloaded' ||
                          order.estado.status_name === 'ForwarderDocumentsEmitted' ||
                          order.estado.status_name === 'PreAlertSent') && (
                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-orange-600">Acciones de Contingencia</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full text-orange-600 border-orange-200 hover:bg-orange-50"
                                        onClick={() => {
                                            const reason = prompt('Razón del No Show:');
                                            if (reason) {
                                                handleContingencyAction(
                                                    () => cancelOrder(order.order_id, reason),
                                                    'Orden marcada como No Show',
                                                    'noShow'
                                                );
                                            }
                                        }}
                                        disabled={loading.noShow}
                                    >
                                        <AlertTriangle className="mr-2 h-4 w-4" />
                                        Marcar como No Show
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="w-full"
                                        onClick={() => alert('Funcionalidad de cambio de booking próximamente')}
                                    >
                                        Cambiar Reserva
                                    </Button>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}