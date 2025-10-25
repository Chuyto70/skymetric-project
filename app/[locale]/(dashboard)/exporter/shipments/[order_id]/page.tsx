"use client";

import { useParams } from "next/navigation";
import { toast } from "sonner";
import { useOrderData } from "@/hooks/useOrderData";
import { useShipmentActions } from "@/hooks/useShipmentActions";
import { useTracking } from "@/hooks/useTracking";
import { ShipmentHeader } from "@/components/shipment/ShipmentHeader";
import { ShipmentProgress } from "@/components/shipment/ShipmentProgress";
import { ShipmentTimeline } from "@/components/shipment/ShipmentTimeline";
import { TrackingInfo } from "@/components/shipment/TrackingInfo";
import { ShipmentDetails } from "@/components/shipment/ShipmentDetails";
import { DocumentsSection } from "@/components/shipment/DocumentsSection";
import { AuditReport } from "@/components/shipment/AuditReport";

export default function ShipmentDetailPage() {
    const params = useParams();
    const orderId = params.order_id as string;

    const { order, documents, loading: pageLoading, error } = useOrderData(orderId);
    const { loading, getNextAction } = useShipmentActions(order);
    const { trackingData, loading: trackingLoading, handleTrackShipment } = useTracking();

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

    const nextAction = getNextAction();

    return (
        <div className="bg-gray-50 min-h-screen">
            <div className="max-w-7xl mx-auto p-6">
                <ShipmentHeader
                    order={order}
                    onTrackShipment={handleTrackShipment}
                    trackingLoading={trackingLoading}
                />

                <ShipmentProgress order={order} />

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Documents Section - Now Primary */}
                    <div className="lg:col-span-2">
                        <DocumentsSection order={order} documents={documents} />

                        {/* Tracking Information */}
                        {trackingData && <TrackingInfo trackingData={trackingData} />}
                    </div>

                    {/* Timeline & Order Details - Secondary */}
                    <div className="space-y-6">
                        <ShipmentTimeline order={order} nextAction={nextAction} />
                        <ShipmentDetails order={order} />
                        <AuditReport order={order} />
                    </div>
                </div>
            </div>
        </div>
    );
}