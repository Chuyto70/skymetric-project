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
          {/* Estos campos ya no existen, necesitas un mapeo externo para obtener los nombres */}
          {/* Por ahora, usaremos los IDs como placeholders */}
          <span>{offer.id_origen}</span>
          <ArrowRight className="h-4 w-4 text-muted-foreground" />
          <span>{offer.id_destino}</span>
        </div>
      }
      action={
        <Button size="sm">{t('detailsButton')}</Button>
      }
    >
      {/* Estos campos ya no existen, necesitas un mapeo externo para obtener los nombres */}
      {/* Por ahora, usaremos el ID de aerolínea como placeholder */}
      <CardInfoItem icon={Plane} label={`Aerolínea ID: ${offer.id_aerolinea}`} />
      
      <div className="grid grid-cols-2 gap-x-3 gap-y-2 border-t pt-3 mt-2">
        <CardInfoItem
            icon={PlaneTakeoff}
            // Usamos 'fecha_vuelo' en lugar de 'etd'
            label={`${t('departure')}: ${formatDateTime(new Date(offer.fecha_vuelo))}`}
        />
        <CardInfoItem
            icon={PlaneLanding}
            // Usamos 'fecha_arribo_destino' en lugar de 'eta'
            label={`${t('arrival')}: ${formatDateTime(new Date(offer.fecha_arribo_destino))}`}
        />
      </div>

      <CardInfoItem
        icon={Box}
        // Usamos 'capacidad_total' y 'unidad_medida_capacidad'
        label={`${offer.capacidad_total} ${offer.unidad_medida_capacidad.toUpperCase()}`}
        className="border-t pt-3 mt-2"
      />
      <CardInfoItem
        icon={DollarSign}
        // Usamos 'costo_por_kilo_usd' en lugar de 'costPerKg'
        label={`${offer.costo_por_kilo_usd} USD / kg`}
        className="font-semibold text-primary"
      />
    </InfoCard>
  );
}