import { ArrowRight, Box, Calendar, DollarSign, Plane } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardInfoItem } from "@/components/cards/card-info-item";
import { InfoCard } from "@/components/cards/info-card";
import type { Offer } from "@/lib/types";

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
      <CardInfoItem
        icon={Calendar}
        label={offer.flightDate.toLocaleDateString('es-CL', {
          year: 'numeric', month: 'short', day: 'numeric'
        })}
      />
      <CardInfoItem
        icon={Box}
        label={`${offer.availableCapacity.value} ${offer.availableCapacity.unit.toUpperCase()}`}
      />
      <CardInfoItem
        icon={DollarSign}
        label={`${offer.costPerKg.toFixed(2)} USD / kg`}
        className="font-semibold text-primary"
      />
    </InfoCard>
  );
}