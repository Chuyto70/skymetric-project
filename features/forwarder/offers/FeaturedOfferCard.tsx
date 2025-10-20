// src/features/forwarder/offers/FeaturedOfferCard.tsx

import { RequestCreationSidebar } from "@/features/exporter/request-creation-sidebar";
import { Offer } from "@/lib/types";
import { format, parseISO } from "date-fns";
import { Clock } from "lucide-react";
import { useState } from "react";

// Suponiendo que tienes estos tipos en alguna parte
interface Airport {
  airport_id: number;
  iata_code: string;
  name: string;
}

interface Airline {
  airline_id: number;
  name: string;
  // logo_url: string; // Idealmente tendrías una URL para el logo
}

interface FeaturedOfferCardProps {
  offer: Offer;
  airports: Airport[];
  airlines: Airline[];
    onRequestClick: (offer: Offer) => void;
}

// Función auxiliar para formatear la duración
const formatTransitTime = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h} h ${m} min`;
};

export function FeaturedOfferCard({ offer, airports, airlines, onRequestClick }: FeaturedOfferCardProps) {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const originAirport = airports.find(a => a.airport_id === offer.origin_id);
  const destinationAirport = airports.find(a => a.airport_id === offer.destination_id);
  const airline = airlines.find(a => a.airline_id === offer.airline_id);

  const departureTime = format(parseISO(offer.flight_departure_date), "HH:mm");
  const arrivalTime = format(parseISO(offer.flight_landing_date), "HH:mm");

  return (
    <div className="border rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4 w-full shadow-sm hover:shadow-md transition-shadow">
      {/* Sección de Tags (Opcional) */}
      {/* <div className="absolute top-2 left-2">
        <span className="bg-yellow-400 text-yellow-900 text-xs font-semibold mr-2 px-2.5 py-0.5 rounded">Recomendado</span>
      </div> */}
      
      {/* Detalles del Vuelo */}
      <div className="flex flex-1 items-center gap-4 w-full">
        {/* Origen */}
        <div className="text-center">
          <p className="text-2xl font-bold">{departureTime}</p>
          <p className="text-muted-foreground font-semibold">{originAirport?.iata_code || 'N/A'}</p>
        </div>

        {/* Información central */}
        <div className="flex-1 text-center text-sm text-muted-foreground">
          <div className="flex items-center justify-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{formatTransitTime(offer.transit_time)}</span>
          </div>
          <div className="w-full h-[1px] bg-border my-2" />
          <p className="font-medium text-primary">1 parada (dato de ejemplo)</p>
          <p className="mt-1">Operado por <span className="font-semibold">{airline?.name || 'N/A'}</span></p>
        </div>

        {/* Destino */}
        <div className="text-center">
          <p className="text-2xl font-bold">{arrivalTime}</p>
          <p className="text-muted-foreground font-semibold">{destinationAirport?.iata_code || 'N/A'}</p>
        </div>
      </div>

      {/* Separador vertical */}
      <div className="hidden sm:block w-[1px] h-20 bg-border mx-4" />
      <div className="block sm:hidden w-full h-[1px] bg-border my-4" />


      {/* Sección de Precio */}
      <div className="flex flex-col items-center sm:items-end text-center sm:text-right">
        <p className="text-sm text-muted-foreground">Por Kg desde</p>
        <p className="text-2xl font-bold text-primary">
          ${parseFloat(offer.cost_per_kg_usd).toFixed(2)} USD
        </p>
        <p className="text-xs text-muted-foreground">Incluye tasas e impuestos</p>
        <button 
          onClick={() => onRequestClick(offer)}
          className="mt-2 bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md text-sm font-semibold w-full sm:w-auto"
        >
          Solicitar
        </button>
      </div>

    </div>
  );
}