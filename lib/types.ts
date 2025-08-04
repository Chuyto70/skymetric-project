// src/lib/types.ts

export interface Offer {
  id: string;                         // from: id_oferta
  forwarderId: string;                // from: id_forwarder
  
  airlineName: string;                // from: id_aerolinea (requiere mapeo)
  originName: string;                 // from: id_origen (requiere mapeo)
  destinationName: string;            // from: id_destino (requiere mapeo)
  
  etd: string | Date;                 // from: fecha_vuelo
  eta: string | Date;                 // from: fecha_arribo_destino
  
  cargoType: string;                  // from: id_tipo_carga (requiere mapeo)
  
  totalCapacity: number;              // from: capacidad_total (convertir a número)
  capacityUnit: 'Kg' | 'Pallet' | 'PMC'; // from: unidad_medida_capacidad
  kiloEquivalence?: number;           // from: equivalencia_kilos (convertir a número)
  costPerKg: number;                  // from: costo_por_kilo_usd (convertir a número)
  
  provisionalAwb: string;             // from: awb_provisional
  cancellationConditions?: string;    // from: condiciones_cancelacion
  offerState: string;                 // from: estado_oferta

  route: { origin: string; destination: string; };
  airline: { name: string; };
  availableCapacity: { value: number; unit: string; };
}

export interface Request {
  id: string;
  exporterName: string;
  route: {
    origin: string;
    destination:string;
  };
  desiredEtd: Date;
  desiredEta?: Date;

  product: {
    description: string; // ej."Arándanos frescos" [cite: 101]
    weightKg: number;    // ej.5000 [cite: 99]
    temperature?: 'refrigerado' | 'ambiente';// [cite: 100]
  };
  maxBudgetPerKg?: number;// Presupuesto máximo [cite: 100]
  forwardersBidding: number;// Cuántos forwarders han ofertado [cite: 110]
}

export interface CreateOffer {
    id_aerolinea:                      number;
    id_origen:                         number;
    id_destino:                        number;
    fecha_vuelo:                       Date;
    fecha_arribo_aeropuerto_mercancia: Date;
    fecha_arribo_destino:              Date;
    id_tipo_carga:                     number;
    capacidad_total:                   number;
    unidad_medida_capacidad:           string;
    equivalencia_kilos:                number;
    costo_por_kilo_usd:                number;
    awb_provisional:                   string;
    condiciones_cancelacion:           string;
}

export interface Promotion {
    airlines:    Airline[];
    airports:    Airport[];
    cargo_types: CargoType[];
}

export interface Airline {
    opera_en_chile: boolean;
    id_aerolinea:   number;
    nombre:         string;
    codigo_iata:    string;
}

export interface Airport {
    ciudad:        string;
    id_aeropuerto: number;
    nombre:        string;
    codigo_iata:   string;
    pais:          string;
}

export interface CargoType {
    nombre:        string;
    id_tipo_carga: number;
    descripcion:   string;
}