// src/lib/types.ts

export interface IUser {
  acess_token: string;
  email: string;
  name: string;
  role: string;
}

export interface Offer {
  offer_id: string;
  forwarder_id: string;
  airline_id: number;
  origin_id: number;
  destination_id: number;
  cargo_type_id: number;
  flight_departure_date: string;
  flight_landing_date: string;
  cargo_arrival_date: string;
  creation_date: string;
  update_at: string | null;
  transit_time: number;
  capacity_total: string;
  capacity_unit: 'Kg' | 'Pallets' | 'PMC';
  unit_to_kg: string;
  cost_per_kg_usd: string;
  temp_awb: string;
  cancellation_conditions: string;
  offer_status: string;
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
    airline_id:                number;
    origin_id:                 number;
    destination_id:            number;
    flight_departure_date:     string;
    cargo_arrival_date:        string;
    flight_landing_date:       string;
    cargo_type_id:             number;
    capacity_total:            number;
    capacity_unit:             string;
    unit_to_kg:                number;
    cost_per_kg_usd:           number;
    temp_awb:                  string;
    cancellation_conditions:   string;
}

export interface EditOffer {
    airline_id:                number;
    origin_id:                 number;
    destination_id:            number;
    flight_departure_date:     string;
    cargo_arrival_date:        string;
    flight_landing_date:       string;
    cargo_type_id:             number;
    capacity_total:            number;
    capacity_unit:             string;
    unit_to_kg:                number;
    cost_per_kg_usd:           number;
    temp_awb:                  string;
    cancellation_conditions:   string;
    offer_status:              string;
}


export interface Promotion {
    airlines:    Airline[];
    airports:    Airport[];
    cargo_types: CargoType[];
}

export interface Airline {
    chile_operation: boolean;
    airline_id:   number;
    name:         string;
    iata_code:    string;
}

export interface Airport {
    city_id:        string;
    airport_id:   number;
    name:        string;
    iata_code:   string;
    country:          string;
}

export interface CargoType {
    name:        string;
    cargo_type_id: number;
    description:   string;
}

export interface IRequest {
  id: string;
  airlineId: number;
  origin: string;      // Ej: 'CCS'
  destination: string; // Ej: 'MIA'
  departure: string;   // Ej: '2024-08-04T02:08:00Z'
  arrival: string;     // Ej: '2024-08-04T02:08:00Z'
  availableWeight: number;
  weightUnit: 'KG' | 'LB';
  availableVolume?: number;
  volumeUnit?: 'PMC' | 'CBM';
  pricePerKg: number;
}

export interface PendingBookingRequest {
  id: string; 
  exporterName: string;
  proposedAwb: string;
  weightKg: number;
  productDescription: string;
  requestedFlight: {
    origin: string;
    destination: string;
    date: Date;
  };
  status: 'Pendiente';
}

export interface ActiveShipment {
  awb: string;
  status: 'En Progreso' | 'Confirmado' | 'Volado'; // Puedes expandir los estados
  exporterName: string;
  route: {
    origin: string;
    destination: string;
  };
  etd: Date;
  weightKg: number;
  productDescription: string;
}


