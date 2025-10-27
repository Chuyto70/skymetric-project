// src/lib/types.ts

export interface IUser {
  acess_token: string;
  email: string;
  name: string;
  role: string;
}

export interface IRequest_V2 {
    origin_id:             number;
    destination_id:        number;
    destination_city:      number;
    departure_date:        Date;
    capacity_requested:    string;
    cargo_type_id:         number;
    product_description:   string;
    required_temperature:  string;
    volumetric_dimensions: string;
    max_cost_usd:          string;
    special_requests:      string;
    request_id:            string;
    exporter_id:           string;
    exporter_name: string;
    status_request:        StatusRequest | undefined;
    created_date:          Date;
    updated_at:            Date;
    target_offer:          Offer | null;
    proposals:             Offer[];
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
  status_offer: StatusOffer | undefined;
  proposals: IRequest_V2[];
}

export interface ReceivedRequest {
  requestId: string;
  exporterName: string;
  productDescription: string;
  capacityRequestedKg: number;
  status: 'Pendiente';
}

export interface ExporterRequest {
  requestId: string;
  exporterId: string;
  
  // Mapearemos los IDs a nombres para la UI
  originName: string;
  destinationName: string;
  cargoTypeName: string;

  departureDate: string | Date;
  capacityRequested: number | string | undefined; // Permitir string para facilitar la edición en formularios
  productDescription: string;
  requestStatus: 'Abierta' | 'Cerrada' | 'Parcialmente Cubierta';
  
  // Este dato es crucial y probablemente vendrá de otro endpoint o un join.
  // Lo añadimos para que la UI funcione como se espera.
  offersCount: number; 
}



export interface StatusOffer {
    status_name: string;
    step:        number;
    description: string;
    status_id:   number;
}
export interface StatusRequest {
    status_name: string;
    step:        number;
    description: string;
    status_id:   number;
}



export interface CreateRequest {
    origin_id:             number;
    destination_id:        number;
    destination_city:      number | string;
    departure_date:        string;
    capacity_requested:    number;
    cargo_type_id:         number;
    product_description:   string;
    required_temperature:  string | undefined;
    volumetric_dimensions: string;
    max_cost_usd:          number | undefined;
    special_requests:      string | undefined;
    stops?:                Array<{ airport_id: number }>;
}

export interface RequestFromOfferPayload {
  offer_id: string;
  capacity_requested: number;
  product_description: string;
  required_temperature?: string;
  volumetric_dimensions?: string;
  special_requests?: string;
}


// Interfaz para la oferta específica de un forwarder a una solicitud
export interface ForwarderOffer {
  offerId: string;
  forwarderName: string;
  costPerKg: number;
  airline: string;
  etd: Date;
  eta: Date;
  totalCapacityOfferedKg: number; // Capacidad que ofrece para esta solicitud
  notes?: string; // Notas o condiciones del forwarder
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

export interface Stop {
  airport_id: number;
  arrival_date: string;
  departure_date: string;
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
    stops?: Stop[];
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
    logo_url:     string;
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

export interface IAuthUserRegister {
  user_type: 'exporter' | 'forwarder';
  rut: string;
  first_name: string;
  last_name: string;
  email: string;
  phone_number: string;
  password: string;
}

export interface ErrorApiResponse {
    status:   number;
    type:     string;
    title:    string;
    detail:   string;
    instance: string;
}

export interface SuccessApiResponse {
    success: true;
    // Agrega aquí cualquier otra propiedad que la API devuelva en caso de éxito
    message: string;
}

export interface FailureApiResponse {
    success: false;
    error?: ErrorApiResponse;
    message?: string;
}

// Un tipo combinado para la respuesta completa
export type RegisterUserResponse = SuccessApiResponse | FailureApiResponse;

// En /lib/types.ts

// ... tus otras interfaces ...

// Interfaz para la vista de "Mis Embarques" del Exportador
export interface ExporterShipment {
  id: string; // ID único del embarque/orden
  awb: string;
  forwarderName: string;
  route: {
    origin: string;
    destination: string;
  };
  etd: Date;
  status: 'Pendiente Documentos' | 'Documentos Cargados' | 'En Tránsito' | 'Aterrizado' | 'Auditado';
  documents: {
    invoice: boolean; // true si está cargado
    packingList: boolean;
    phytosanitaryCertificate?: boolean;
  };
}

// Datos Mock para simular la respuesta de la API
export const MOCK_EXPORTER_SHIPMENTS: ExporterShipment[] = [
  {
    id: 'ORD-001',
    awb: 'AWB12345678',
    forwarderName: 'Agencia Global',
    route: { origin: 'SCL', destination: 'MIA' },
    etd: new Date('2025-09-15T10:00:00Z'),
    status: 'Pendiente Documentos',
    documents: {
      invoice: true,
      packingList: false,
    }
  },
  {
    id: 'ORD-002',
    awb: 'AWB98765432',
    forwarderName: 'Cargo Express',
    route: { origin: 'SCL', destination: 'JFK' },
    etd: new Date('2025-09-18T15:30:00Z'),
    status: 'En Tránsito',
    documents: {
      invoice: true,
      packingList: true,
      phytosanitaryCertificate: true,
    }
  },
];


export interface OfferForRequestPayload {
  airline_id: number;
  origin_id: number;
  destination_id: number;
  flight_departure_date: string;
  cargo_arrival_date: string;
  flight_landing_date: string;
  cargo_type_id: number;
  capacity_total: number;
  capacity_unit: 'Kg' | 'Pallet' | 'PMC';
  unit_to_kg?: number;
  cost_per_kg_usd: number;
  temp_awb: string;
  cancellation_conditions?: string;
}

export type OrderStatus = {
  status_id: number;
  step: number;
  status_name: string;
  description: string;
};

export type OrderState =
  | 'created'
  | 'exporter_documents'
  | 'exporter_documents_confirmed'
  | 'airport_arrival'
  | 'truck_unloaded'
  | 'forwarder_documents_issued'
  | 'pre_alert_sent'
  | 'cargo_departed'
  | 'cargo_landed'
  | 'audited'
  | 'cancelled';

export type Order = {
  order_id: string;
  awb: string;
  origin_id: number;
  destination_id: number;
  flight_departure_date: string;
  flight_landing_date: string;
  cargo_type_id: number;
  product_description: string;
  capacity_ordered: string;
  capacity_unit: string;
  unit_to_kg: string;
  cost_per_kg_usd: string;
  special_requests: string;
  cancellation_conditions: string;
  no_show_reason: string | null;
  incident_type: string | null;
  is_cancelled: boolean;
  flow_origin: string;
  forwarder_id: string;
  exporter_id: string;
  creation_date: string;
  estado: OrderStatus;
  original_offer: {
    airline_id: number;
    origin_id: number;
    destination_id: number;
    flight_departure_date: string;
    cargo_arrival_date: string;
    flight_landing_date: string;
    cargo_type_id: number;
    capacity_total: string;
    capacity_unit: string;
    unit_to_kg: string;
    cost_per_kg_usd: string;
    temp_awb: string;
    cancellation_conditions: string;
    offer_id: string;
    forwarder_id: string;
    status_offer: OrderStatus;
    creation_date: string;
    update_at: string | null;
    transit_time: number;
    target_request: unknown;
    proposals: unknown[];
    is_public: boolean;
  };
  original_request: {
    origin_id: number;
    destination_id: number;
    destination_city: number;
    departure_date: string;
    capacity_requested: string;
    cargo_type_id: number;
    product_description: string;
    required_temperature: string;
    volumetric_dimensions: string;
    max_cost_usd: string;
    special_requests: string;
    request_id: string;
    exporter_id: string;
    status_request: OrderStatus;
    reject_reason: string | null;
    created_date: string;
    updated_at: string;
    target_offer: unknown;
    proposals: unknown[];
  };
  updated_at: string | null;
  // New fields for state management
  documents?: {
    invoice?: boolean;
    packing_list?: boolean;
    hawb?: boolean;
    manifest?: boolean;
  };
  verified_capacity?: number;
  pre_alert_sent?: boolean;
  cancellation_reason?: string;
  cancelled_by?: string;
  cancelled_at?: string;
  // Helper fields for UI
  exporter_name?: string;
  capacity_order?: string; // Alias for capacity_ordered
};

export interface CounterOfferPayload {
  airline_id: number;
  origin_id: number;
  destination_id: number;
  flight_departure_date: string; // ISO String
  cargo_arrival_date: string;    // ISO String
  flight_landing_date: string;   // ISO String
  cargo_type_id: number;
  capacity_total: number;
  capacity_unit: "Kg" | "Pallet" | "PMC";
  unit_to_kg?: number;
  cost_per_kg_usd: number;
  temp_awb: string;
  cancellation_conditions?: string;
}