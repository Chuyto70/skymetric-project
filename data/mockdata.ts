
import type { Offer, Airline, Airport, CargoType, PendingBookingRequest, ActiveShipment, Request, IRequest } from "@/lib/types"; // Ajusta la ruta a tus tipos

// --- Datos Maestros ---

export const mockAirlines: Airline[] = [
  { airline_id: 1, nombre: "AeroCarga Express", iata_code: "ACE", chile_operation: true },
  { airline_id: 2, nombre: "Global Wings Logistics", iata_code: "GWL", chile_operation: false },
  { airline_id: 3, nombre: "SkyLink Freight", iata_code: "SKF", chile_operation: true },
];

export const mockAirports: Airport[] = [
  { airport_id: 101, nombre: "El Dorado International", iata_code: "BOG", ciudad: "Bogotá", pais: "Colombia" },
  { airport_id: 102, nombre: "Miami International", iata_code: "MIA", ciudad: "Miami", pais: "Estados Unidos" },
  { airport_id: 103, nombre: "Tocumen International", iata_code: "PTY", ciudad: "Panamá", pais: "Panamá" },
  { airport_id: 104, nombre: "Jorge Chávez International", iata_code: "LIM", ciudad: "Lima", pais: "Perú" },
];

export const mockCargoTypes: CargoType[] = [
  { cargo_type_id: 1, nombre: "General Cargo", descripcion: "Carga general sin requisitos especiales." },
  { cargo_type_id: 2, nombre: "Perecederos", descripcion: "Productos que requieren condiciones especiales de transporte." },
  { cargo_type_id: 3, nombre: "Carga Peligrosa", descripcion: "Materiales que presentan riesgos para la salud o seguridad." },
];


// --- Lista de Ofertas de Prueba ---

export const mockOffers: Offer[] = [
  {
    offer_id: "OFFER-001",
    forwarder_id: "FWD-XYZ",
    airline_id: 1, // AeroCarga Express
    origin_id: 101, // BOG
    destination_id: 102, // MIA
    cargo_type_id: 1, // General Cargo
    flight_departure_date: "2024-10-25T16:00:00Z",
    flight_landing_date: "2024-10-25T20:00:00Z",
    capacity_total: "5000",
    capacity_unit: 'Kg',
    unit_to_kg: "5000",
    cost_per_kg_usd: "2.50",
    temp_awb: "AWB-789123",
    cancellation_conditions: "Cancelación con 48h de antelación sin penalidad.",
    offer_status: "Publicada",
    cargo_arrival_date: "2024-10-24T10:00:00Z",
    creation_date: "2024-10-01T09:00:00Z",
    transit_time: 4,
    update_at: null,
  },
    {
    offer_id: "OFFER-002",
    forwarder_id: "FWD-XYZ",
    airline_id: 1, // AeroCarga Express
    origin_id: 101, // BOG
    destination_id: 102, // MIA
    cargo_type_id: 1, // General Cargo
    flight_departure_date: "2024-10-25T16:00:00Z",
    flight_landing_date: "2024-10-25T20:00:00Z",
    capacity_total: "5000",
    capacity_unit: 'Kg',
    unit_to_kg: "5000",
    cost_per_kg_usd: "2.50",
    temp_awb: "AWB-789123",
    cancellation_conditions: "Cancelación con 48h de antelación sin penalidad.",
    offer_status: "Publicada",
    cargo_arrival_date: "2024-10-24T10:00:00Z",
    creation_date: "2024-10-01T09:00:00Z",
    transit_time: 4,
    update_at: null,
  },
  {
    offer_id: "OFFER-003",
    forwarder_id: "FWD-XYZ",
    airline_id: 1, // AeroCarga Express
    origin_id: 101, // BOG
    destination_id: 102, // MIA
    cargo_type_id: 1, // General Cargo
    flight_departure_date: "2024-10-25T16:00:00Z",
    flight_landing_date: "2024-10-25T20:00:00Z",
    capacity_total: "5000",
    capacity_unit: 'Kg',
    unit_to_kg: "5000",
    cost_per_kg_usd: "2.50",
    temp_awb: "AWB-789123",
    cancellation_conditions: "Cancelación con 48h de antelación sin penalidad.",
    offer_status: "Publicada",
    cargo_arrival_date: "2024-10-24T10:00:00Z",
    creation_date: "2024-10-01T09:00:00Z",
    transit_time: 4,
    update_at: null,
  },
];

export const MOCK_PENDING_REQUESTS: PendingBookingRequest[] = [
  {
    id: 'REQ001',
    exporterName: 'Frutas del Sur S.A.',
    proposedAwb: 'AWB99887766',
    weightKg: 1800,
    productDescription: 'Cerezas Frescas',
    requestedFlight: {
      origin: 'SCL',
      destination: 'MIA',
      date: new Date('2025-08-20T00:00:00Z'),
    },
    status: 'Pendiente',
  },
  // Puedes añadir más solicitudes aquí para probar
];


export const MOCK_ACTIVE_SHIPMENTS: ActiveShipment[] = [
  {
    awb: 'AWB12345678',
    status: 'En Progreso',
    exporterName: 'Pesquera del Pacífico S.A.',
    route: {
      origin: 'SCL',
      destination: 'MIA',
    },
    etd: new Date('2025-09-15T10:00:00Z'),
    weightKg: 1500,
    productDescription: 'Cerezas Frescas',
  },
  // ... puedes añadir más embarques aquí
];

export const MOCK_REQUESTS: IRequest[] = [
    {
      id: "REQ201",
      airlineId: 1,
      arrival: '2025-09-15T10:00:00Z',
      availableWeight: 1500,
      origin: "SCL",
      destination: "MIA",
      departure: "2025-09-15T08:00:00Z",
      weightUnit: "KG",
      pricePerKg: 2.5
    },
    {
      id: 'REQ202',
      airlineId: 0,
      origin: "SCL",
      destination: "MIA",
      departure: "2025-09-15T08:00:00Z",
      arrival: "2025-09-15T10:00:00Z",
      availableWeight: 1500,
      weightUnit: "KG",
      pricePerKg: 2.5
    }
];
