import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { MoreHorizontal, Edit, XCircle, Trash2 } from "lucide-react";
import type { Offer, Airline, Airport, CargoType } from "@/lib/types"; 
import { useMemo } from "react";
import Image from "next/image";


const InfoBlock = ({ title, value }: { title: string; value: React.ReactNode }) => (
  <div>
    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{title}</p>
    <p className="font-medium text-card-foreground">{value}</p>
  </div>
);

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

// --- Props del nuevo componente ---

interface OwnerOfferCardProps {
  offer: Offer;
  airlines: Airline[];
  airports: Airport[];
  cargoTypes: CargoType[];
  // Funciones para manejar las acciones del propietario
  onEdit: (offerId: string) => void;
  onCancel: (offerId: string) => void;
  onDelete: (offerId: string) => void;
}

// --- Componente principal ---

export function OwnerOfferCard({
  offer,
  airlines,
  airports,
  cargoTypes,
  onEdit,
  onCancel,
  onDelete,
}: OwnerOfferCardProps) {

  // El hook useMemo se mantiene igual para optimizar el rendimiento.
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

  // La lógica de cálculo también se mantiene.
  const costPerKg = parseFloat(offer.cost_per_kg_usd);
  const totalCapacity = parseFloat(offer.capacity_total);
  // Aseguramos que la capacidad actual sea un número para el cálculo.
  const currentCapacity = parseFloat(offer.capacity_total);
  const capacityPercentage = totalCapacity > 0 ? (currentCapacity / totalCapacity) * 100 : 0;

  return (
    <div className="w-full max-w-sm rounded-lg border bg-card text-card-foreground shadow-sm p-6 font-sans relative flex flex-col justify-between">
      
      {/* Encabezado: Nombre, precio y menú de acciones */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col">
          <Image 
            src={displayData.airlineLogo || '/public/latam_cargo.webp'}
            alt="Logo de la aerolínea" 
            className=" bg-gray-200 rounded-full mr-2 object-cover"
            height={48}
            width={48}
            />
           <h2 className="text-xl font-bold">{displayData.airlineName}</h2>
           <Badge variant="outline" className="w-fit mt-1">Vista de Propietario</Badge>
        </div>
        
        {/* --- MENÚ DE ACCIONES --- */}
        <div className="flex items-center space-x-2">
            <span className="text-lg font-bold text-blue-600">{`$${costPerKg.toFixed(2)}/kg`}</span>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Abrir menú</span>
                        <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => onEdit(offer.offer_id)}>
                        <Edit className="mr-2 h-4 w-4" />
                        <span>Editar</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => onCancel(offer.offer_id)}>
                        <XCircle className="mr-2 h-4 w-4" />
                        <span>Cancelar Oferta</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                        className="text-red-600 focus:text-red-600 focus:bg-red-50"
                        onClick={() => onDelete(offer.offer_id)}
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Eliminar</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </div>

      {/* Cuadrícula de Información (sin cambios) */}
      <div className="grid grid-cols-2 gap-y-5 gap-x-6 mb-6 border-t border-b py-4">
        <InfoBlock title="RUTA" value={`${displayData.originCode} → ${displayData.destinationCode}`} />
        <InfoBlock title="FLIGHT DATE" value={formatFlightDate(offer.flight_departure_date)} />
        <InfoBlock title="TRANSIT TIME" value={`${offer.transit_time} hours`} />
        <InfoBlock title="CARGO TYPES" value={displayData.cargoTypeName} />
      </div>

      {/* Pie de página: Barra de capacidad (sin cambios) */}
      <div>
        <div className="flex justify-between items-center mb-1 text-sm">
          <span className="text-muted-foreground">Capacity</span>
          <span className="font-medium">
            {`${currentCapacity.toLocaleString()} / ${totalCapacity.toLocaleString()} ${offer.capacity_unit}`}
          </span>
        </div>
        <Progress value={capacityPercentage} className="h-2" />
      </div>
    </div>
  );
}
