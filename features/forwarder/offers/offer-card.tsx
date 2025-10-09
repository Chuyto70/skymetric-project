// OfferCard.tsx
// Reemplaza tu componente con este código.


import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress"; // De shadcn/ui
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { Offer, Airline, Airport, CargoType } from "@/lib/types"; // Importa tus tipos
import { CircleQuestionMark, Send } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import Image from "next/image";
import latamCargoLogo from "@/public/latam_cargo.webp";

// Pequeño componente auxiliar (sin cambios)
const InfoBlock = ({ title, value }: { title: string; value: React.ReactNode }) => (
  <div>
    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
    <p className="font-medium text-card-foreground">{value}</p>
  </div>
);

// Función auxiliar para formatear la fecha. Puedes moverla a un archivo de utilidades.
function formatFlightDate(dateString: string): string {
  if (!dateString) return "N/A";
  return new Intl.DateTimeFormat('es-ES', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hour12: true,
  }).format(new Date(dateString)).replace('.', ''); // "Jan 20, 4:00 PM"
}

// Las nuevas props que el componente espera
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
  
  
  // Esto busca los names correspondientes a los IDs de la oferta.
  const displayData = useMemo(() => {
    const airline = airlines?.find(a => a.airline_id === offer.airline_id);
    const origin = airports?.find(a => a.airport_id === offer.origin_id);
    const destination = airports?.find(a => a.airport_id === offer.destination_id);
    const cargoType = cargoTypes?.find(c => c.cargo_type_id === offer.cargo_type_id);

    return {
      airlineName: airline?.name ?? `ID: ${offer.airline_id}`,
      originCode: origin?.iata_code ?? `ID: ${offer.origin_id}`,
      destinationCode: destination?.iata_code ?? `ID: ${offer.destination_id}`,
      cargoTypeName: cargoType?.name ?? `ID: ${offer.cargo_type_id}`,
    };
  }, [offer, airlines, airports, cargoTypes]);

  // Convertimos los strings de la API a números para usarlos en cálculos y formato.
  const costPerKg = parseFloat(offer.cost_per_kg_usd);
  const totalCapacity = parseFloat(offer.capacity_total);
  const capacityPercentage = ( Number(offer.capacity_total) / totalCapacity) * 100;

  return (
    <div className="w-full max-w-sm rounded-lg border bg-card text-card-foreground shadow-sm p-6 font-sans flex flex-col justify-between">
      
      {/* Encabezado: name de la aerolínea y precio */}
      <div className="flex justify-between items-center mb-4">
        <div>
          <div className="flex flex-col items-start">
            {/* Airline Logo Placeholder */}
            <Image 
             src={latamCargoLogo}
             alt="Logo de la aerolínea" 
             className=" bg-gray-200 rounded-full mr-2 object-cover"
             height={48}
             />
            <h2 className="text-xl font-bold">{displayData.airlineName}</h2>
          </div>
            {/* Forwarder Logo Placeholder */}
          <div className="flex items-center mt-1">
            <p className="text-sm text-muted-foreground">Forwarde name</p>
          </div>
        </div>
        <span className="text-lg font-bold text-blue-600">{`${costPerKg.toFixed(2)}/kg`}</span>
      </div>

      {/* Cuadrícula de Información (2x2) */}
      <div className="grid grid-cols-2 gap-y-5 gap-x-6 mb-6 border-t border-b py-4">
        <InfoBlock title="RUTA" value={`${displayData.originCode} → ${displayData.destinationCode}`} />
        <InfoBlock title="FLIGHT DATE" value={formatFlightDate(offer.flight_departure_date)} />
        <InfoBlock title="TRANSIT TIME" value={`${offer.transit_time} hours`} />
        <InfoBlock title="CARGO TYPES" value={displayData.cargoTypeName} />
      </div>

      {/* Pie de página: Barra de capacidad */}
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