"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { mockOrders } from "@/data/mockdata";
import { Order, OrderState } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
    CheckCircle,
    Clock,
    FileText,
    Truck,
    Package,
    Plane,
    MapPin,
    MessageCircle,
    Eye,
    Download,
    Upload,
    Check,
    RefreshCw
} from "lucide-react";
import { confirmDelivery, submitDocuments } from "@/lib/order-state.actions";
import { getOrderById, getOrderDocuments, OrderDocument } from "@/lib/order-detail.actions";
import { mockOrderDocuments } from "@/data/mockdata";
import { toast } from "sonner";

const timelineSteps = [
    { key: 'Created', label: 'Documentos del Exportador', icon: FileText },
    { key: 'DocumentsSubmitted', label: 'Arribo a Aeropuerto', icon: Truck },
    { key: 'TruckAtAirport', label: 'Camión Descargado', icon: Package },
    { key: 'TruckUnloaded', label: 'Documentos del Forwarder', icon: FileText },
    { key: 'ForwarderDocumentsEmitted', label: 'Envío de Prealerta', icon: Plane },
    { key: 'PreAlertSent', label: 'Carga Volada', icon: Plane },
    { key: 'CargoLoaded', label: 'Carga Arribada a Destino', icon: MapPin },
    { key: 'Delivered', label: 'Auditado', icon: CheckCircle },
];

export default function ShipmentDetailPage() {
    const params = useParams();
    const orderId = params.order_id as string;
    const [order, setOrder] = useState<Order | null>(null);
    const [documents, setDocuments] = useState<OrderDocument[]>([]);
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [trackingData, setTrackingData] = useState<{
        status: string;
        location: string;
        lastUpdate: string;
        events: Array<{
            date: string;
            description: string;
            location: string;
        }>;
    } | null>(null);

    useEffect(() => {
        const fetchOrderAndDocuments = async () => {
            setPageLoading(true);
            setError(null);

            try {
                // Fetch order data
                const orderResult = await getOrderById(orderId);

                if (orderResult.ok && orderResult.data) {
                    setOrder(orderResult.data);
                } else {
                    // Fallback to mock data for demo purposes
                    console.warn('Order API call failed, using mock data');
                    const foundOrder = mockOrders.find(o => o.order_id === orderId) || mockOrders[0];
                    setOrder(foundOrder);
                }

                // Fetch documents data
                const documentsResult = await getOrderDocuments(orderId);

                if (documentsResult.ok && documentsResult.data) {
                    setDocuments(documentsResult.data);
                } else {
                    // Fallback to mock documents for demonstration
                    console.warn('Documents API call failed, using mock data');
                    setDocuments(mockOrderDocuments);
                }
            } catch (err) {
                console.error('Error fetching order and documents:', err);
                // Fallback to mock data
                const foundOrder = mockOrders.find(o => o.order_id === orderId) || mockOrders[0];
                setOrder(foundOrder);
                setDocuments(mockOrderDocuments);
                setError('Error al cargar el embarque. Mostrando datos de demostración.');
            } finally {
                setPageLoading(false);
            }
        };

        fetchOrderAndDocuments();
    }, [orderId]);

    const handleAction = async (action: () => Promise<{ ok: boolean; error?: string }>, successMessage: string, actionKey: string) => {
        setLoading(prev => ({ ...prev, [actionKey]: true }));
        try {
            const result = await action();
            if (result.ok) {
                toast.success(successMessage);
                // Refresh order data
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

    const handleTrackShipment = async () => {
        // Mock tracking API call
        setLoading(prev => ({ ...prev, tracking: true }));

        // Simulate API delay
        setTimeout(() => {
            setTrackingData({
                status: "En tránsito",
                location: "Miami International Airport (MIA)",
                lastUpdate: new Date().toISOString(),
                events: [
                    { date: "2025-10-22T08:00:00Z", description: "Carga recibida en aeropuerto origen", location: "SCL" },
                    { date: "2025-10-22T10:30:00Z", description: "Despegue del vuelo", location: "SCL" },
                    { date: "2025-10-22T14:15:00Z", description: "Aterrizaje en MIA", location: "MIA" },
                    { date: "2025-10-22T15:45:00Z", description: "Carga descargada y en tránsito aduanal", location: "MIA" }
                ]
            });
            setLoading(prev => ({ ...prev, tracking: false }));
        }, 1500);
    };

    const getCurrentStepIndex = () => {
        if (!order) return 0;
        return timelineSteps.findIndex(step => step.key === order.estado.status_name);
    };

    const getNextAction = () => {
        if (!order) return null;
        const currentState = order.estado.status_name as OrderState;

        switch (currentState) {
            case 'Created':
                return {
                    label: 'Subir Documentos',
                    action: () => handleAction(
                        () => submitDocuments(order.order_id, { invoice: true, packing_list: true }),
                        'Documentos subidos exitosamente',
                        'documents'
                    ),
                    loading: loading.documents
                };
            case 'CargoLoaded':
                return {
                    label: 'Confirmar Recepción',
                    action: () => handleAction(
                        () => confirmDelivery(order.order_id),
                        'Recepción confirmada',
                        'delivery'
                    ),
                    loading: loading.delivery
                };
            default:
                return null;
        }
    };

    if (pageLoading) {
        return (
            <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
                <p className="mt-4 text-gray-600">Cargando embarque...</p>
            </div>
        );
    }

    if (!order) {
        return <div className="p-8 text-center">Embarque no encontrado</div>;
    }

    if (error) {
        toast.error(error);
    }

    const currentStepIndex = getCurrentStepIndex();
    const nextAction = getNextAction();

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto p-6">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">
                                Ver Embarque {order.awb}
                            </h1>
                            <p className="mt-1 text-gray-600">
                                Forwarder: {order.exporter_name}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <Button variant="outline" size="sm">
                                <MessageCircle className="mr-2 h-4 w-4" />
                                Abrir Chat
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleTrackShipment}
                                disabled={loading.tracking}
                            >
                                <Eye className="mr-2 h-4 w-4" />
                                {loading.tracking ? 'Cargando...' : 'Rastrear Carga'}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Progress Overview */}
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>Progreso del Embarque</CardTitle>
                        <CardDescription>
                            Paso {currentStepIndex + 1} de {timelineSteps.length}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Progress value={(currentStepIndex + 1) / timelineSteps.length * 100} className="mb-4" />
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>{timelineSteps[currentStepIndex]?.label}</span>
                            <span>{Math.round((currentStepIndex + 1) / timelineSteps.length * 100)}% completado</span>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Timeline */}
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Línea de Tiempo</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {timelineSteps.map((step, index) => {
                                        const isCompleted = index <= currentStepIndex;
                                        const isCurrent = index === currentStepIndex;
                                        const Icon = step.icon;

                                        return (
                                            <div key={step.key} className="flex items-center gap-4">
                                                <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                                                    isCompleted
                                                        ? 'bg-green-100 text-green-600'
                                                        : isCurrent
                                                            ? 'bg-blue-100 text-blue-600'
                                                            : 'bg-gray-100 text-gray-400'
                                                }`}>
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                                <div className="flex-1">
                                                    <p className={`font-medium ${
                                                        isCompleted ? 'text-green-600' :
                                                        isCurrent ? 'text-blue-600' : 'text-gray-500'
                                                    }`}>
                                                        {step.label}
                                                    </p>
                                                    {isCurrent && (
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            Estado actual
                                                        </p>
                                                    )}
                                                </div>
                                                {isCompleted && (
                                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Next Action */}
                                {nextAction && (
                                    <div className="mt-8 pt-6 border-t">
                                        <h3 className="font-semibold mb-4">Próxima Acción</h3>
                                        <Button
                                            onClick={nextAction.action}
                                            disabled={nextAction.loading}
                                            className="w-full"
                                        >
                                            {nextAction.loading && <Clock className="mr-2 h-4 w-4 animate-spin" />}
                                            {nextAction.label}
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Tracking Information */}
                        {trackingData && (
                            <Card className="mt-6">
                                <CardHeader>
                                    <CardTitle>Información de Rastreo</CardTitle>
                                    <CardDescription>
                                        Última actualización: {new Date(trackingData.lastUpdate).toLocaleString('es-CL')}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">Estado actual:</span>
                                            <Badge variant="secondary">{trackingData.status}</Badge>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="font-medium">Ubicación:</span>
                                            <span>{trackingData.location}</span>
                                        </div>
                                        <Separator />
                                        <div>
                                            <h4 className="font-medium mb-3">Historial de Eventos</h4>
                                            <div className="space-y-3">
                                                {trackingData.events.map((event, index: number) => (
                                                    <div key={index} className="flex gap-3">
                                                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium">{event.description}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {new Date(event.date).toLocaleString('es-CL')} - {event.location}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>

                    {/* Order Details & Documents */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>Detalles del Embarque</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <label className="text-sm font-medium text-gray-500">AWB</label>
                                    <p className="text-lg font-semibold">{order.awb}</p>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Estado</label>
                                    <Badge variant="secondary" className="mt-1">
                                        {order.estado.status_name}
                                    </Badge>
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Capacidad</label>
                                    <p>{order.capacity_ordered} {order.capacity_unit}</p>
                                    {order.verified_capacity && (
                                        <p className="text-sm text-gray-600">
                                            Verificada: {order.verified_capacity} kg
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-500">Fecha de Creación</label>
                                    <p>{new Date(order.creation_date).toLocaleDateString('es-CL')}</p>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Documents */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Documentos</CardTitle>
                                <CardDescription>
                                    {documents.length > 0 ? `${documents.length} documento(s) subido(s)` : 'No hay documentos subidos'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-3">
                                    {/* Document Upload Section for Created state */}
                                    {order.estado.status_name === 'Created' && (
                                        <div className="space-y-3">
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                                <div className="text-center">
                                                    <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                                    <p className="text-sm text-gray-600 mb-2">Factura Comercial</p>
                                                    <Button size="sm" variant="outline">
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Subir Archivo
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                                <div className="text-center">
                                                    <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                                    <p className="text-sm text-gray-600 mb-2">Packing List</p>
                                                    <Button size="sm" variant="outline">
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Subir Archivo
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Document Upload Section for Exporter */}
                                    {order.estado.status_name === 'created' && (
                                        <div className="space-y-3">
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                                <div className="text-center">
                                                    <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                                    <p className="text-sm text-gray-600 mb-2">Factura</p>
                                                    <Button size="sm" variant="outline">
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Subir Archivo
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                                <div className="text-center">
                                                    <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                                    <p className="text-sm text-gray-600 mb-2">Packing List</p>
                                                    <Button size="sm" variant="outline">
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Subir Archivo
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Documents List from API */}
                                    {mockOrderDocuments && (
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-medium text-gray-700">Documentos Subidos</h4>
                                            {mockOrderDocuments.map((doc) => (
                                                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                                    <div className="flex items-center gap-3">
                                                        <FileText className="h-4 w-4 text-gray-500" />
                                                        <div>
                                                            <p className="text-sm font-medium">{doc.file_path.split('/').pop()}</p>
                                                            <p className="text-xs text-gray-500">
                                                                {doc.document_type.name} • Subido {new Date(doc.uploaded_at).toLocaleDateString('es-CL')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="secondary" className={
                                                            doc.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                        }>
                                                            {doc.is_active ? 'Activo' : 'Inactivo'}
                                                        </Badge>
                                                        <Button size="sm" variant="ghost">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* Legacy Document Status Display (fallback) */}
                                    {documents.length === 0 && (
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Factura</span>
                                                {order.documents?.invoice ? (
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                                                        <Button size="sm" variant="ghost">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Packing List</span>
                                                {order.documents?.packing_list ? (
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                                                        <Button size="sm" variant="ghost">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">HAWB</span>
                                                {order.documents?.hawb ? (
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                                                        <Button size="sm" variant="ghost">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Manifest</span>
                                                {order.documents?.manifest ? (
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                                                        <Button size="sm" variant="ghost">
                                                            <Eye className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="sm" variant="ghost">
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Prealerta</span>
                                                {order.pre_alert_sent ? (
                                                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">✓</Badge>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Audit Report (when available) */}
                        {order.estado.status_name === 'Delivered' && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>Reporte de Auditoría</CardTitle>
                                    <CardDescription>
                                        SkyAudit - Comparativo de costos
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="bg-green-50 p-4 rounded-lg">
                                            <div className="flex items-center justify-between">
                                                <span className="font-medium">Costo Facturado</span>
                                                <span className="text-lg font-bold text-green-600">$2,450</span>
                                            </div>
                                            <div className="flex items-center justify-between mt-2">
                                                <span className="font-medium">Costo Esperado</span>
                                                <span className="text-lg font-bold">$2,400</span>
                                            </div>
                                            <div className="mt-2 text-sm text-green-700">
                                                ✅ Dentro del rango esperado (+2.1%)
                                            </div>
                                        </div>
                                        <Button className="w-full">
                                            <Check className="mr-2 h-4 w-4" />
                                            Aceptar y Cerrar Embarque
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}