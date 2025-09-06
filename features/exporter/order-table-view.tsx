import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Airport, Order } from "@/lib/types";
import { Edit, FileText, MoreHorizontal, Send } from "lucide-react";

export const OrdersTableView = ({ orders, airports }: { orders: Order[], airports: Airport[] }) => {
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
                        <TableHead className="text-right">Acciones</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {orders.length > 0 ? (
                        orders.map((order) => {
                            const origin = airports.find(a => a.airport_id === order.original_request.origin_id)?.iata_code || 'N/A';
                            const destination = airports.find(a => a.airport_id === order.original_request.destination_city)?.iata_code || 'N/A';
                            const etd = new Date(order.original_offer.flight_departure_date);

                            return (
                                <TableRow key={order.order_id}>
                                    <TableCell className="font-medium text-gray-800">{order.awb}</TableCell>
                                    <TableCell>{order.exporter_name}</TableCell>
                                    <TableCell className="whitespace-nowrap">{origin} → {destination}</TableCell>
                                    <TableCell>{etd.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
                                    <TableCell>{order.capacity_order} {order.capacity_unit}</TableCell>
                                    <TableCell><StatusBadge statusName={order.estado.status_name} /></TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Abrir menú</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => alert(`Gestionar embarque ${order.awb}`)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    <span>Gestionar Embarque</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => alert(`Enviar prealerta para ${order.awb}`)}>
                                                    <Send className="mr-2 h-4 w-4" />
                                                    <span>Enviar Prealerta</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => alert(`Ver documentos de ${order.awb}`)}>
                                                    <FileText className="mr-2 h-4 w-4" />
                                                    <span>Ver Documentos</span>
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    ) : (
                        <TableRow>
                            <TableCell colSpan={7} className="h-24 text-center">
                                No se encontraron resultados.
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

