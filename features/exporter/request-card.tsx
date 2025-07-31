import { ArrowRight, PlaneLanding, PlaneTakeoff, Scale, Thermometer, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardInfoItem } from "@/components/cards/card-info-item";
import { InfoCard } from "@/components/cards/info-card";
import type { Request } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";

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
            <CardInfoItem icon={Users} label={`${request.forwardersBidding} Ofertas`} />
            
            <CardInfoItem
              icon={PlaneTakeoff}
              label={`ETD: ${formatDateTime(request.desiredEtd)}`}
              className="col-span-2" // Ocupa todo el ancho
            />
            {request.desiredEta && (
              <CardInfoItem
                icon={PlaneLanding}
                label={`ETA: ${formatDateTime(request.desiredEta)}`}
                className="col-span-2"
              />
            )}

            {request.product.temperature && (
                <CardInfoItem
                  icon={Thermometer}
                  label={
                      <Badge variant="secondary" className="capitalize">{request.product.temperature}</Badge>
                  }
                />
            )}
        </div>
    </InfoCard>
  );
}