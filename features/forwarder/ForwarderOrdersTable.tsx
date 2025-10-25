"use client";

import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Airport, CargoType, Order, OrderState } from "@/lib/types";
import { MoreHorizontal, Truck, Package, FileText, Send, CheckCircle, XCircle, Edit, AlertTriangle } from "lucide-react";
import {
    confirmTruckArrival,
    registerUnload,
    submitForwarderDocuments,
    sendPreAlert,
    confirmCargoLoaded,
    cancelOrder
} from "@/lib/order-state.actions";
import { toast } from "sonner";
import { useState } from "react";

export const ForwarderOrdersTable = ({ orders, airports, cargoTypes }: { orders: Order[], airports: Airport[], cargoTypes: CargoType[] }) => {
    const [loadingActions, setLoadingActions] = useState<Record<string, boolean>>({});

    const handleAction = async (orderId: string, action: () => Promise<{ ok: boolean; error?: string }>, successMessage: string) => {
        setLoadingActions(prev => ({ ...prev, [orderId]: true }));
        try {
            const result = await action();
            if (result.ok) {
                toast.success(successMessage);
            } else {
                toast.error(result.error || 'Error en la acción');
            }
        } catch (error) {
            toast.error('Error inesperado');
        } finally {
            setLoadingActions(prev => ({ ...prev, [orderId]: false }));
        }
    };

    const getAvailableActions = (order: Order) => {
        const state = order.estado.status_name as OrderState;
        const actions = [];

        // Forwarder actions based on state
        if (state === 'DocumentsSubmitted') {
            actions.push({
                label: 'Confirmar Llegada Camión',
                icon: Truck,
                action: () => handleAction(
                    order.order_id,
                    () => confirmTruckArrival(order.order_id),
                    'Llegada del camión confirmada'
                )
            });
        }

        if (state === 'TruckAtAirport') {
            actions.push({
                label: 'Registrar Descarga',
                icon: Package,
                action: () => {
                    const verifiedCapacity = parseFloat(prompt('Capacidad verificada (Kg):') || '0');
                    if (verifiedCapacity > 0) {
                        handleAction(
                            order.order_id,
                            () => registerUnload(order.order_id, verifiedCapacity),
                            'Descarga registrada'
                        );
                    }
                }
            });
        }

        if (state === 'TruckUnloaded') {
            actions.push({
                label: 'Subir Documentos',
                icon: FileText,
                action: () => handleAction(
                    order.order_id,
                    () => submitForwarderDocuments(order.order_id, { hawb: true, manifest: true }),
                    'Documentos subidos'
                )
            });
        }

        if (state === 'ForwarderDocumentsEmitted') {
            actions.push({
                label: 'Enviar Pre-alerta',
                icon: Send,
                action: () => handleAction(
                    order.order_id,
                    () => sendPreAlert(order.order_id),
                    'Pre-alerta enviada'
                )
            });
        }

        if (state === 'PreAlertSent') {
            actions.push({
                label: 'Confirmar Carga',
                icon: CheckCircle,
                action: () => handleAction(
                    order.order_id,
                    () => confirmCargoLoaded(order.order_id),
                    'Carga confirmada'
                )
            });
        }

        // Cancel action available for certain states
        if (['DocumentsSubmitted', 'TruckAtAirport', 'TruckUnloaded', 'ForwarderDocumentsEmitted', 'PreAlertSent'].includes(state)) {
            actions.push({
                label: 'Cancelar Orden',
                icon: XCircle,
                action: () => {
                    const reason = prompt('Razón de cancelación:');
                    if (reason) {
                        handleAction(
                            order.order_id,
                            () => cancelOrder(order.order_id, reason),
                            'Orden cancelada'
                        );
                    }
                }
            });
        }

        // Always available actions
        actions.push(
            {
                label: 'Ver Documentos',
                icon: FileText,
                action: () => alert(`Ver documentos de ${order.awb}`)
            }
        );

        return actions;
    };

    return (
        <div className="border rounded-lg bg-white shadow-sm">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>AWB</TableHead>
                        <TableHead>Exportador</TableHead>
                        <TableHead>Ruta</TableHead>
                        <TableHead>ETD</TableHead>
                        <TableHead>Capacidad</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Paso Actual</TableHead>
                        <TableHead>Producto</TableHead>
                        <TableHead>Documentos</TableHead>
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.length > 0 ? (
                        orders.map((order) => {
                            const origin = airports.find(a => a.airport_id === order.origin_id)?.iata_code || 'N/A';
                            const destination = airports.find(a => a.airport_id === order.destination_id)?.iata_code || 'N/A';
                            const etd = new Date(order.flight_departure_date);
                            const availableActions = getAvailableActions(order);

                            return (
                                <TableRow key={order.order_id}>
                                    <TableCell className="font-medium text-gray-800">{order.awb}</TableCell>
                                    <TableCell>{order.exporter_name ??  order.exporter_id}</TableCell>
                                    <TableCell className="whitespace-nowrap">{origin} → {destination}</TableCell>
                                    <TableCell>{etd.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
                                    <TableCell>
                                        {order.capacity_ordered} {order.capacity_unit}
                                        {order.verified_capacity && (
                                            <span className="text-xs text-gray-500 ml-1">
                                                (Verif: {order.verified_capacity}kg)
                                            </span>
                                        )}
                                    </TableCell>
                                    <TableCell><StatusBadge statusName={order.estado.status_name} /></TableCell>
                                    <TableCell>{order.estado.step}</TableCell>
                                    <TableCell className="max-w-xs truncate" title={order.product_description}>
                                        {cargoTypes.find(cargoType => cargoType.cargo_type_id === order.cargo_type_id)?.name}
                                    </TableCell>
                                    <TableCell>
                                        {(!order.documents?.invoice && !order.documents?.packing_list && !order.documents?.hawb && !order.documents?.manifest) ? (
                                            <div className="flex items-center gap-1 text-orange-600 font-medium">
                                                <AlertTriangle className="h-4 w-4" />
                                                <span className="text-sm">Sin documentos</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="flex gap-1">
                                                    {order.documents?.invoice && <span className="text-xs bg-green-100 text-green-800 px-1 rounded">INV</span>}
                                                    {order.documents?.packing_list && <span className="text-xs bg-green-100 text-green-800 px-1 rounded">PL</span>}
                                                    {order.documents?.hawb && <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">HAWB</span>}
                                                    {order.documents?.manifest && <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">MAN</span>}
                                                </div>
                                                {order.pre_alert_sent && (
                                                    <span className="text-xs bg-purple-100 text-purple-800 px-1 rounded ml-1">PRE</span>
                                                )}
                                            </>
                                        )}
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    className="h-8 w-8 p-0"
                                                    disabled={loadingActions[order.order_id]}
                                                >
                                                    <span className="sr-only">Abrir menú</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {availableActions.map((actionItem, index) => (
                                                    <DropdownMenuItem
                                                        key={index}
                                                        onClick={actionItem.action}
                                                        disabled={loadingActions[order.order_id]}
                                                    >
                                                        <actionItem.icon className="mr-2 h-4 w-4" />
                                                        <span>{actionItem.label}</span>
                                                    </DropdownMenuItem>
                                                ))}
                                                <DropdownMenuItem
                                                    onClick={() => window.open(`/forwarder/orders/${order.order_id}`, '_blank')}
                                                >
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    <span>Gestionar Embarque</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    ) : (
                        <TableRow>
                            <TableCell colSpan={9} className="h-24 text-center">
                                No se encontraron resultados.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
};