/* eslint-disable @next/next/no-img-element */
// OfferCard.tsx
// Reemplaza tu componente con este código.

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Offer, Airline, Airport, CargoType } from "@/lib/types";
import { CircleQuestionMark, Send } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

// Pequeño componente auxiliar (sin cambios)
const InfoBlock = ({ title, value }: { title: string; value: React.ReactNode }) => (
  <div>
    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
    <p className="font-medium text-card-foreground">{value}</p>
  </div>
);

// Función auxiliar para formatear la fecha (sin cambios)
function formatFlightDate(dateString: string): string {
  if (!dateString) return "N/A";
  return new Intl.DateTimeFormat('es-ES', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(new Date(dateString)).replace('.', '');
}

// Props del componente (sin cambios)
interface OfferCardProps {
  offer: Offer;
  airlines: Airline[];
  airports: Airport[];
  cargoTypes: CargoType[];
}

export function OfferCard({
  offer,
  airlines,
  airports,
  cargoTypes,
}: OfferCardProps) {
  
  // Lógica para buscar datos (sin cambios)
  const displayData = useMemo(() => {
    const airline = airlines?.find(a => a.airline_id === offer.airline_id);
    const origin = airports?.find(a => a.airport_id === offer.origin_id);
    const destination = airports?.find(a => a.airport_id === offer.destination_id);
    const cargoType = cargoTypes?.find(c => c.cargo_type_id === offer.cargo_type_id);

    return {
      airlineName: airline?.name ?? `ID: ${offer.airline_id}`,
      airlineLogo: airline?.logo_url,
      originCode: origin?.iata_code ?? `ID: ${offer.origin_id}`,
      destinationCode: destination?.iata_code ?? `ID: ${offer.destination_id}`,
      cargoTypeName: cargoType?.name ?? `ID: ${offer.cargo_type_id}`,
    };
  }, [offer, airlines, airports, cargoTypes]);

  // Conversión de datos (sin cambios)
  const costPerKg = parseFloat(offer.cost_per_kg_usd);
  const totalCapacity = parseFloat(offer.capacity_total);

  return (
    // CAMBIO: Se cambió "bg-gray-300" por "bg-card" para usar el color de fondo por defecto de shadcn.
    <div className="w-full max-w-sm rounded-lg border bg-card text-card-foreground shadow-sm p-6 font-sans flex flex-col justify-between">
      
      {/* Encabezado: Logo, nombres y precio */}
      <div className="flex justify-between items-start mb-4"> {/* CAMBIO: 'items-start' para alinear todo arriba */}
        <div className="flex items-center"> {/* CAMBIO: Contenedor flex para el logo y los nombres */}
          
          {/* CAMBIO: Contenedor dedicado para el logo. Esto resuelve el problema de visibilidad. */}
          <div className="flex-shrink-0 h-14 w-14 rounded-full bg-black/40 border shadow-sm flex items-center justify-center mr-4">
            <img 
              src={displayData.airlineLogo || '/placeholder-logo.png'} // Usar un placeholder genérico si no hay logo
              alt={`Logo de ${displayData.airlineName}`} 
              className="h-8 w-auto object-contain" // Ajuste de tamaño para que quepa bien en el círculo
            />
          </div>

          <div>
            <h2 className="text-xl font-bold">{displayData.airlineName}</h2>
            <p className="text-sm text-muted-foreground">Forwarder name</p>
          </div>
        </div>
        
        {/* CAMBIO: Se movió el precio aquí para que quede alineado a la derecha del todo */}
        <span className="text-lg font-bold text-blue-600 whitespace-nowrap">{`${costPerKg.toFixed(2)}/kg`}</span>
      </div>

      {/* Cuadrícula de Información (sin cambios) */}
      <div className="grid grid-cols-2 gap-y-5 gap-x-6 mb-6 border-t border-b py-4">
        <InfoBlock title="RUTA" value={`${displayData.originCode} → ${displayData.destinationCode}`} />
        <InfoBlock title="FLIGHT DATE" value={formatFlightDate(offer.flight_departure_date)} />
        <InfoBlock title="TRANSIT TIME" value={`${offer.transit_time} hours`} />
        <InfoBlock title="CARGO TYPES" value={displayData.cargoTypeName} />
      </div>

      {/* Pie de página: Barra de capacidad y Popover (sin cambios) */}
      <div>
        <Popover>
            <PopoverTrigger asChild>
                <div className="flex justify-between items-center mb-1 text-sm cursor-help">
                    <span className="text-muted-foreground flex items-center gap-2">Capacity <CircleQuestionMark size={18} /> </span>
                    <span className="font-medium">
                        {`${totalCapacity.toLocaleString()} ${offer.capacity_unit}`}
                    </span>
                </div>
            </PopoverTrigger>
            <PopoverContent>
                <div className="space-y-2">
                    <h4 className="font-medium leading-none">Available Space</h4>
                    <p className="text-sm text-muted-foreground">
                        This offer has {totalCapacity.toLocaleString()} {offer.capacity_unit} of available space.
                    </p>
                </div>
            </PopoverContent>
        </Popover>
      </div>

      {/* Botón de acción (sin cambios) */}
      <div className="mt-6 flex w-full">
        <Button asChild className="w-full">
          <Link href={`/exporter/requests/from-offer/${offer.offer_id}`}>
            <Send className="mr-2 h-4 w-4" />
            Solicitar
          </Link>
        </Button>
      </div>
    </div>
  );
}