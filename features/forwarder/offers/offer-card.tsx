// OfferCard.tsx
// Reemplaza tu componente con este código.

import { Progress } from "@/components/ui/progress"; // De shadcn/ui
import type { Offer, Airline, Airport, CargoType } from "@/lib/types"; // Importa tus tipos
import { useMemo } from "react";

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
  // Este dato no viene en el objeto `Offer`, así que debe pasarse por separado.
  // Podría ser un valor calculado o un dato fijo. Mira la nota abajo.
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
  console.log("OfferCard render", offer);
  
  
  // Usamos useMemo para evitar recalcular estos datos en cada render.
  // Esto busca los nombres correspondientes a los IDs de la oferta.
  const displayData = useMemo(() => {
    const airline = airlines?.find(a => a.id_aerolinea === offer.id_aerolinea);
    const origin = airports?.find(a => a.id_aeropuerto === offer.id_origen);
    const destination = airports?.find(a => a.id_aeropuerto === offer.id_destino);
    const cargoType = cargoTypes?.find(c => c.id_tipo_carga === offer.id_tipo_carga);

    return {
      airlineName: airline?.nombre ?? `ID: ${offer.id_aerolinea}`,
      originCode: origin?.codigo_iata ?? `ID: ${offer.id_origen}`,
      destinationCode: destination?.codigo_iata ?? `ID: ${offer.id_destino}`,
      cargoTypeName: cargoType?.nombre ?? `ID: ${offer.id_tipo_carga}`,
    };
  }, [offer, airlines, airports, cargoTypes]);

  // Convertimos los strings de la API a números para usarlos en cálculos y formato.
  const costPerKg = parseFloat(offer.costo_por_kilo_usd);
  const totalCapacity = parseFloat(offer.capacidad_total);
  const capacityPercentage = ( Number(offer.capacidad_total) / totalCapacity) * 100;

  return (
    <div className="w-full max-w-sm rounded-lg border bg-card text-card-foreground shadow-sm p-6 font-sans">
      
      {/* Encabezado: Nombre de la aerolínea y precio */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">{displayData.airlineName}</h2>
        <span className="text-lg font-bold text-blue-600">{`$${costPerKg.toFixed(2)}/kg`}</span>
      </div>

      {/* Cuadrícula de Información (2x2) */}
      <div className="grid grid-cols-2 gap-y-5 gap-x-6 mb-6 border-t border-b py-4">
        <InfoBlock title="RUTA" value={`${displayData.originCode} → ${displayData.destinationCode}`} />
        <InfoBlock title="FLIGHT DATE" value={formatFlightDate(offer.fecha_vuelo)} />
        <InfoBlock title="TRANSIT TIME" value={`${offer.tiempo_transito_horas} hours`} />
        <InfoBlock title="CARGO TYPES" value={displayData.cargoTypeName} />
      </div>

      {/* Pie de página: Barra de capacidad */}
      <div>
        <div className="flex justify-between items-center mb-1 text-sm">
          <span className="text-muted-foreground">Capacity</span>
          <span className="font-medium">
            {`${offer.capacidad_total} / ${totalCapacity.toLocaleString()} ${offer.unidad_medida_capacidad}`}
          </span>
        </div>
        <Progress value={capacityPercentage} className="h-2" />
      </div>
    </div>
  );
}