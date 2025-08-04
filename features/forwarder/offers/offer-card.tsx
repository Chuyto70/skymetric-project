import { ArrowRight, Box, DollarSign, Plane, PlaneLanding, PlaneTakeoff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardInfoItem } from "@/components/cards/card-info-item";
import { InfoCard } from "@/components/cards/info-card";
import type { Offer } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { useTranslations } from "next-intl";

interface OfferCardProps {
  offer: Offer;
}

export function OfferCard({ offer }: OfferCardProps) {
  const t = useTranslations('OfferCard');
 return (
 <InfoCard
      title={
        <div className="flex items-center gap-2">
          {/* ANTES: offer.route.origin */}
          <span>{offer.originName}</span>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          {/* ANTES: offer.route.destination */}
          <span>{offer.destinationName}</span>
        </div>
      }
      action={
        <Button size="sm">{t('OfferCard.detailsButton')}</Button>
      }
    >
      {/* ANTES: offer.airline.name */}
      <CardInfoItem icon={Plane} label={offer.airlineName} />
      
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t pt-3 mt-2">
        <CardInfoItem
            icon={PlaneTakeoff}
            // Aseguramos que `etd` sea un objeto Date para formatear
            label={`${t('OfferCard.departure')}: ${formatDateTime(new Date(offer.etd))}`}
        />
        <CardInfoItem
            icon={PlaneLanding}
            label={`${t('OfferCard.arrival')}: ${formatDateTime(new Date(offer.eta))}`}
        />
      </div>

      <CardInfoItem
        icon={Box}
        // ANTES: offer.availableCapacity.value y .unit
        label={`${offer.totalCapacity} ${offer.capacityUnit.toUpperCase()}`}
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