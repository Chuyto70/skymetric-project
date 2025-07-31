import { ArrowRight, Box, DollarSign, Plane, PlaneLanding, PlaneTakeoff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardInfoItem } from "@/components/cards/card-info-item";
import { InfoCard } from "@/components/cards/info-card";
import type { Offer } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";

interface OfferCardProps {
  offer: Offer;
}

export function OfferCard({ offer }: OfferCardProps) {
 return (
    <InfoCard
      title={
        <div className="flex items-center gap-2">
          <span>{offer.route.origin}</span>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <span>{offer.route.destination}</span>
        </div>
      }
      action={
        <Button size="sm">Ver Detalles</Button>
      }
    >
      <CardInfoItem icon={Plane} label={offer.airline.name} />
      
      {/* --- INICIO DE CAMBIOS --- */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t pt-3 mt-2">
        <CardInfoItem
            icon={PlaneTakeoff}
            label={formatDateTime(offer.etd)}
        />
        <CardInfoItem
            icon={PlaneLanding}
            label={formatDateTime(offer.eta)}
        />
      </div>
      {/* --- FIN DE CAMBIOS --- */}

      <CardInfoItem
        icon={Box}
        label={`${offer.availableCapacity.value} ${offer.availableCapacity.unit.toUpperCase()}`}
        className="border-t pt-3 mt-2"
      />
      <CardInfoItem
        icon={DollarSign}
        label={`${offer.costPerKg.toFixed(2)} USD / kg`}
        className="font-semibold text-primary"
      />
    </InfoCard>
  );

}