"use client";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { OrdersTableView } from "./order-table-view";
import { Airport, CargoType, Order } from "@/lib/types";

export default function ExporterOrdersPage({ orders, airports, cargoTypes }: Readonly<{ orders: Order[], airports: Airport[], cargoTypes: CargoType[] }>) {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('Todos');

    const allStatuses = useMemo(() => ['Todos', ...new Set(orders.map(order => order.estado.status_name))], []);

    const filteredOrders = useMemo(() => {
        return orders
            .filter(order =>
                order.awb.toLowerCase().includes(searchTerm.toLowerCase())
            )
            .filter(order =>
                statusFilter === 'Todos' || order.estado.status_name === statusFilter
            );
    }, [orders, searchTerm, statusFilter]);
    
    return (
        <div className="bg-gray-50 ">
            <div className="max-w-7xl mx-auto">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Mis Órdenes de Embarque</h1>
                    <p className="mt-1 text-gray-600">
                        Visualiza, filtra y gestiona todas tus órdenes activas e históricas.
                    </p>
                </header>

                <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Buscar por AWB..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                            />
                        </div>

                         <div className="relative">
                            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full appearance-none pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                            >
                                {allStatuses.map(status => (
                                    <option key={status} value={status}>{status}</option>
                                ))}
                            </select>
                         </div>
                    </div>
                </div>

                <OrdersTableView orders={filteredOrders} airports={airports}  cargoTypes={cargoTypes} />
            </div>
        </div>
    );
}