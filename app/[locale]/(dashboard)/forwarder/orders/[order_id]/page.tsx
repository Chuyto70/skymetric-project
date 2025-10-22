"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { mockOrders } from "@/data/mockdata";
import { Order, OrderState } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
    CheckCircle,
    Clock,
    FileText,
    Truck,
    Package,
    Plane,
    MapPin,
    MessageCircle,
    AlertTriangle,
    RefreshCw,
    Upload,
    Eye,
    Download
} from "lucide-react";
import {
    confirmTruckArrival,
    registerUnload,
    submitForwarderDocuments,
    sendPreAlert,
    confirmCargoLoaded,
    cancelOrder
} from "@/lib/order-state.actions";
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

export default function OrderManagementPage() {
    const params = useParams();
    const orderId = params.order_id as string;
    const [order, setOrder] = useState<Order | null>(null);
    const [documents, setDocuments] = useState<OrderDocument[]>([]);
    const [loading, setLoading] = useState<Record<string, boolean>>({});
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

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
                setError('Error al cargar la orden. Mostrando datos de demostración.');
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

    const getCurrentStepIndex = () => {
        if (!order) return 0;
        return timelineSteps.findIndex(step => step.key === order.estado.status_name);
    };

    const getNextAction = () => {
        if (!order) return null;
        const currentState = order.estado.status_name as OrderState;

        switch (currentState) {
            case 'DocumentsSubmitted':
                return {
                    label: 'Confirmar Arribo a Aeropuerto',
                    action: () => handleAction(
                        () => confirmTruckArrival(order.order_id),
                        'Arribo confirmado',
                        'truckArrival'
                    ),
                    loading: loading.truckArrival
                };
            case 'TruckAtAirport':
                return {
                    label: 'Registrar Descarga del Camión',
                    action: () => {
                        const verifiedCapacity = parseFloat(prompt('Capacidad verificada (Kg):') || '0');
                        if (verifiedCapacity > 0) {
                            handleAction(
                                () => registerUnload(order.order_id, verifiedCapacity),
                                'Descarga registrada',
                                'unload'
                            );
                        }
                    },
                    loading: loading.unload
                };
            case 'TruckUnloaded':
                return {
                    label: 'Subir Documentos Forwarder',
                    action: () => handleAction(
                        () => submitForwarderDocuments(order.order_id, { hawb: true, manifest: true }),
                        'Documentos subidos',
                        'documents'
                    ),
                    loading: loading.documents
                };
            case 'ForwarderDocumentsEmitted':
                return {
                    label: 'Enviar Prealerta',
                    action: () => handleAction(
                        () => sendPreAlert(order.order_id),
                        'Prealerta enviada',
                        'preAlert'
                    ),
                    loading: loading.preAlert
                };
            case 'PreAlertSent':
                return {
                    label: 'Confirmar Carga Volada',
                    action: () => handleAction(
                        () => confirmCargoLoaded(order.order_id),
                        'Carga confirmada como volada',
                        'cargoLoaded'
                    ),
                    loading: loading.cargoLoaded
                };
            default:
                return null;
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
                                            {nextAction.loading && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                                            {nextAction.label}
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    {/* Order Details */}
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
                                    {/* Document Upload Section for Forwarder */}
                                    {order.estado.status_name === 'TruckUnloaded' && (
                                        <div className="space-y-3">
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                                <div className="text-center">
                                                    <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                                    <p className="text-sm text-gray-600 mb-2">HAWB</p>
                                                    <Button size="sm" variant="outline">
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Subir Archivo
                                                    </Button>
                                                </div>
                                            </div>
                                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                                                <div className="text-center">
                                                    <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                                                    <p className="text-sm text-gray-600 mb-2">Manifest</p>
                                                    <Button size="sm" variant="outline">
                                                        <Upload className="mr-2 h-4 w-4" />
                                                        Subir Archivo
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Documents List from API */}
                                    {documents.length > 0 && (
                                        <div className="space-y-2">
                                            <h4 className="text-sm font-medium text-gray-700">Documentos Subidos</h4>
                                            {documents.map((doc) => (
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
                                                    <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Packing List</span>
                                                {order.documents?.packing_list ? (
                                                    <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">HAWB</span>
                                                {order.documents?.hawb ? (
                                                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                                                ) : (
                                                    <Badge variant="secondary">Pendiente</Badge>
                                                )}
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm">Manifest</span>
                                                {order.documents?.manifest ? (
                                                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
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
                                                handleAction(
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