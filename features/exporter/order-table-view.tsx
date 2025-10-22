import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Airport, Order, OrderState } from "@/lib/types";
import { Edit, FileText, MoreHorizontal, Send, Upload, Truck, Package, Plane, CheckCircle, XCircle, Eye } from "lucide-react";
import { submitDocuments, confirmDelivery, cancelOrder } from "@/lib/order-state.actions";
import { toast } from "sonner";
import { useState } from "react";

export const OrdersTableView = ({ orders, airports }: { orders: Order[], airports: Airport[] }) => {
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

        // Exporter actions based on state
        if (state === 'Created') {
            actions.push({
                label: 'Subir Documentos',
                icon: Upload,
                action: () => handleAction(
                    order.order_id,
                    () => submitDocuments(order.order_id, { invoice: true, packing_list: true }),
                    'Documentos subidos exitosamente'
                )
            });
        }

        if (state === 'CargoLoaded') {
            actions.push({
                label: 'Confirmar Recepción',
                icon: CheckCircle,
                action: () => handleAction(
                    order.order_id,
                    () => confirmDelivery(order.order_id),
                    'Recepción confirmada'
                )
            });
        }

        // Cancel action available for certain states
        if (['Created', 'DocumentsSubmitted', 'TruckAtAirport', 'TruckUnloaded', 'ForwarderDocumentsEmitted'].includes(state)) {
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
                        <TableHead>Estado</TableHead>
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
                                    <TableCell>{order.exporter_name}</TableCell>
                                    <TableCell className="whitespace-nowrap">{origin} → {destination}</TableCell>
                                    <TableCell>{etd.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
                                    <TableCell>{order.capacity_ordered} {order.capacity_unit}</TableCell>
                                    <TableCell><StatusBadge statusName={order.estado.status_name} /></TableCell>
                                    <TableCell className="max-w-xs truncate" title={order.product_description}>
                                        {order.product_description}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex gap-1">
                                            {order.documents?.invoice && <span className="text-xs bg-green-100 text-green-800 px-1 rounded">INV</span>}
                                            {order.documents?.packing_list && <span className="text-xs bg-green-100 text-green-800 px-1 rounded">PL</span>}
                                            {order.documents?.hawb && <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">HAWB</span>}
                                            {order.documents?.manifest && <span className="text-xs bg-blue-100 text-blue-800 px-1 rounded">MAN</span>}
                                        </div>
                                        {order.pre_alert_sent && (
                                            <span className="text-xs bg-purple-100 text-purple-800 px-1 rounded ml-1">PRE</span>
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
                                                    onClick={() => window.open(`/exporter/shipments/${order.order_id}`, '_blank')}
                                                >
                                                    <Eye className="mr-2 h-4 w-4" />
                                                    <span>Ver Embarque</span>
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

