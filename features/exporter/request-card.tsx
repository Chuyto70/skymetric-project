import { ArrowRight, Calendar, Scale, Thermometer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardInfoItem } from "@/components/cards/card-info-item";
import { InfoCard } from "@/components/cards/info-card";
import type { Request } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface RequestCardProps {
  request: Request;
}

export function RequestCard({ request }: RequestCardProps) {
  return (
    <InfoCard
      title={
        <div className="flex items-center gap-2">
          <span>{request.route.origin}</span>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <span>{request.route.destination}</span>
        </div>
      }
      action={
        <Button size="sm" variant="outline">Ofertar</Button>
      }
    >
        <p className="text-sm font-medium">{request.product.description}</p>
        <div className="grid grid-cols-2 gap-3 pt-2">
            <CardInfoItem icon={Scale} label={`${request.product.weightKg} kg`} />
            <CardInfoItem
              icon={Calendar}
              label={request.desiredDate.toLocaleDateString('es-CL', { month: 'short', day: 'numeric' })}
            />
            {request.product.temperature && (
                <CardInfoItem
                icon={Thermometer}
                label={
                    <Badge variant="secondary" className="capitalize">{request.product.temperature}</Badge>
                }
                />
            )}
            <CardInfoItem
                icon={Users}
                label={`${request.forwardersBidding} Ofertas`}
            />
        </div>
    </InfoCard>
  );
}