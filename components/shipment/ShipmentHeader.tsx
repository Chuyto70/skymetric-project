import { Button } from "@/components/ui/button";
import { MessageCircle, Eye } from "lucide-react";
import { Order } from "@/lib/types";

interface ShipmentHeaderProps {
  order: Order;
  onTrackShipment: () => void;
  trackingLoading: boolean;
}

export function ShipmentHeader({ order, onTrackShipment, trackingLoading }: Readonly<ShipmentHeaderProps>) {
  return (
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
            onClick={onTrackShipment}
            disabled={trackingLoading}
          >
            <Eye className="mr-2 h-4 w-4" />
            {trackingLoading ? 'Cargando...' : 'Rastrear Carga'}
          </Button>
        </div>
      </div>
    </div>
  );
}