import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Download } from "lucide-react";
import { Order } from "@/lib/types";

interface LegacyDocumentStatusProps {
  order: Order;
}

export function LegacyDocumentStatus({ order }: LegacyDocumentStatusProps) {
  return (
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
  );
}