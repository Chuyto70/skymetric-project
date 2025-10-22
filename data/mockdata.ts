
import type { Offer, Airline, Airport, CargoType, PendingBookingRequest, ActiveShipment, Request, IRequest, ForwarderOffer, ReceivedRequest, Order } from "@/lib/types"; // Ajusta la ruta a tus tipos
import type { OrderDocument } from "@/lib/order-detail.actions";

// --- Datos Maestros ---

export const mockAirlines: Airline[] = [
  { airline_id: 1, name: "AeroCarga Express", iata_code: "ACE", chile_operation: true, logo_url: "/latam_cargo.webp" },
  { airline_id: 2, name: "Global Wings Logistics", iata_code: "GWL", chile_operation: false, logo_url: "/latam_cargo.webp" },
  { airline_id: 3, name: "SkyLink Freight", iata_code: "SKF", chile_operation: true, logo_url: "/latam_cargo.webp" },
];

export const mockAirports: Airport[] = [
  { airport_id: 101, name: "El Dorado International", iata_code: "BOG", city_id: "Bogotá", country: "Colombia" },
  { airport_id: 102, name: "Miami International", iata_code: "MIA", city_id: "Miami", country: "Estados Unidos" },
  { airport_id: 103, name: "Tocumen International", iata_code: "PTY", city_id: "Panamá", country: "Panamá" },
  { airport_id: 104, name: "Jorge Chávez International", iata_code: "LIM", city_id: "Lima", country: "Perú" },
];

export const mockCargoTypes: CargoType[] = [
  { cargo_type_id: 1, name: "General Cargo", description: "Carga general sin requisitos especiales." },
  { cargo_type_id: 2, name: "Perecederos", description: "Productos que requieren condiciones especiales de transporte." },
  { cargo_type_id: 3, name: "Carga Peligrosa", description: "Materiales que presentan riesgos para la salud o seguridad." },
];


// --- Lista de Ofertas de Prueba ---



export const mockOrders: Order[] = [
  {
    order_id: 'a1b2c3d4-e5f6-7890-1234-567890abcdef',
    awb: 'SKY-12345678',
    creation_date: '2025-09-05T10:30:00.000Z',
    exporter_name: 'FreshFruits S.A.',
    estado: { status_id: 1, step: 1, status_name: 'Created', description: 'Orden creada, esperando documentos del exportador.' },
    original_request: { origin_id: 1, destination_city: 2 },
    original_offer: { airline_id: 101, flight_departure_date: '2025-09-10T22:00:00.000Z' },
    capacity_order: '1200',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: false, packing_list: false },
  },
  {
    order_id: 'b2c3d4e5-f6a7-8901-2345-67890abcdef1',
    awb: 'SKY-87654321',
    creation_date: '2025-09-04T15:00:00.000Z',
    exporter_name: 'Andes Salmon Corp.',
    estado: { status_id: 2, step: 2, status_name: 'DocumentsSubmitted', description: 'Documentos del exportador subidos.' },
    original_request: { origin_id: 3, destination_city: 4 },
    original_offer: { airline_id: 102, flight_departure_date: '2025-09-08T18:30:00.000Z' },
    capacity_order: '500',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true },
  },
  {
    order_id: 'c3d4e5f6-a7b8-9012-3456-7890abcdef2',
    awb: 'SKY-11223344',
    creation_date: '2025-09-03T09:00:00.000Z',
    exporter_name: 'Flores del Valle',
    estado: { status_id: 3, step: 3, status_name: 'TruckAtAirport', description: 'Forwarder confirma llegada del camión.' },
    original_request: { origin_id: 1, destination_city: 4 },
    original_offer: { airline_id: 103, flight_departure_date: '2025-09-05T12:00:00.000Z' },
    capacity_order: '3000',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true },
  },
  {
    order_id: 'd4e5f6a7-b8c9-0123-4567-890abcdef3',
    awb: 'SKY-55667788',
    creation_date: '2025-09-02T18:45:00.000Z',
    exporter_name: 'Vinos de Chile Ltd.',
    estado: { status_id: 4, step: 4, status_name: 'TruckUnloaded', description: 'Forwarder registra descarga del camión.' },
    original_request: { origin_id: 2, destination_city: 3 },
    original_offer: { airline_id: 101, flight_departure_date: '2025-09-04T23:50:00.000Z' },
    capacity_order: '850',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true },
    verified_capacity: 850,
  },
  {
    order_id: 'e5f6a7b8-c9d0-1234-5678-90abcdef4',
    awb: 'SKY-99887766',
    creation_date: '2025-09-01T12:00:00.000Z',
    exporter_name: 'Tech Components Inc.',
    estado: { status_id: 5, step: 5, status_name: 'ForwarderDocumentsEmitted', description: 'Forwarder sube documentos HAWB y manifest.' },
    original_request: { origin_id: 4, destination_city: 1 },
    original_offer: { airline_id: 102, flight_departure_date: '2025-09-03T10:00:00.000Z' },
    capacity_order: '200',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true, hawb: true, manifest: true },
    verified_capacity: 200,
  },
  {
    order_id: 'f6a7b8c9-d0e1-2345-6789-0abcdef5',
    awb: 'SKY-44556677',
    creation_date: '2025-08-30T14:20:00.000Z',
    exporter_name: 'Organic Farms Ltd.',
    estado: { status_id: 6, step: 6, status_name: 'PreAlertSent', description: 'Forwarder envía pre-alerta.' },
    original_request: { origin_id: 1, destination_city: 2 },
    original_offer: { airline_id: 101, flight_departure_date: '2025-09-02T08:00:00.000Z' },
    capacity_order: '1500',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true, hawb: true, manifest: true },
    verified_capacity: 1500,
    pre_alert_sent: true,
  },
  {
    order_id: 'g7b8c9d0-e1f2-3456-7890-abcdef6',
    awb: 'SKY-77889900',
    creation_date: '2025-08-28T11:15:00.000Z',
    exporter_name: 'Seafood Exports Inc.',
    estado: { status_id: 7, step: 7, status_name: 'CargoLoaded', description: 'Forwarder confirma carga en avión.' },
    original_request: { origin_id: 3, destination_city: 4 },
    original_offer: { airline_id: 102, flight_departure_date: '2025-08-31T16:45:00.000Z' },
    capacity_order: '2200',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true, hawb: true, manifest: true },
    verified_capacity: 2200,
    pre_alert_sent: true,
  },
  {
    order_id: 'h8c9d0e1-f2a3-4567-8901-bcdef7',
    awb: 'SKY-11224455',
    creation_date: '2025-08-25T09:30:00.000Z',
    exporter_name: 'Wine Producers Co.',
    estado: { status_id: 8, step: 8, status_name: 'Delivered', description: 'Exportador confirma recepción.' },
    original_request: { origin_id: 2, destination_city: 3 },
    original_offer: { airline_id: 103, flight_departure_date: '2025-08-28T20:30:00.000Z' },
    capacity_order: '950',
    capacity_unit: 'Kg',
    is_cancelled: false,
    documents: { invoice: true, packing_list: true, hawb: true, manifest: true },
    verified_capacity: 950,
    pre_alert_sent: true,
  },
  {
    order_id: 'i9d0e1f2-a3b4-5678-9012-cdef8',
    awb: 'SKY-33445566',
    creation_date: '2025-08-20T16:45:00.000Z',
    exporter_name: 'Electronics Corp.',
    estado: { status_id: 99, step: 99, status_name: 'Cancelled', description: 'Orden cancelada por exportador.' },
    original_request: { origin_id: 4, destination_city: 1 },
    original_offer: { airline_id: 101, flight_departure_date: '2025-08-25T12:00:00.000Z' },
    capacity_order: '400',
    capacity_unit: 'Kg',
    is_cancelled: true,
    documents: { invoice: false, packing_list: false },
    cancellation_reason: 'Cambio en planes de exportación',
    cancelled_by: 'exportador',
    cancelled_at: '2025-08-22T10:00:00.000Z',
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

export const MOCK_RECEIVED_REQUESTS: ReceivedRequest[] = [
  {
    requestId: 'REQ-EXP-A01',
    exporterName: 'Frutas del Sur S.A.',
    productDescription: 'Cerezas Frescas de Exportación',
    capacityRequestedKg: 2500,
    status: 'Pendiente',
  },
  {
    requestId: 'REQ-EXP-B02',
    exporterName: 'Andes Harvest',
    productDescription: 'Arándanos Premium',
    capacityRequestedKg: 1500,
    status: 'Pendiente',
  },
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

export const MOCK_RAW_REQUESTS = [
  {
    origin_id: 101, // SCL
    destination_id: 102, // MIA
    departure_date: "2025-09-20T10:00:00Z",
    capacity_requested: "5000",
    cargo_type_id: 1, // Fruta Fresca
    product_description: "Cajas de arándanos frescos",
    request_id: "a1b2c3d4-e5f6-7890-1234-567890abcdef",
    exporter_id: "exp-001",
    request_status: "Abierta",
    created_date: "2025-08-16T16:50:45.077Z",
  },
  {
    origin_id: 101, // SCL
    destination_id: 103, // JFK
    departure_date: "2025-09-22T15:30:00Z",
    capacity_requested: "800",
    cargo_type_id: 2, // Electrónicos
    product_description: "Componentes de alta sensibilidad",
    request_id: "b2c3d4e5-f6a7-8901-2345-67890abcdef1",
    exporter_id: "exp-001",
    request_status: "Cerrada",
    created_date: "2025-08-15T11:20:00.000Z",
  }
];

export const MOCK_FORWARDER_OFFERS: ForwarderOffer[] = [
  {
    offerId: 'OFF-FWD-001',
    forwarderName: 'Agencia Global',
    costPerKg: 2.45,
    airline: 'LATAM Cargo',
    etd: new Date('2025-09-20T10:00:00Z'),
    eta: new Date('2025-09-21T08:30:00Z'),
    totalCapacityOfferedKg: 5000,
    notes: 'Tarifa válida por 24 horas. Incluye todos los cargos locales en origen.'
  },
  {
    offerId: 'OFF-FWD-002',
    forwarderName: 'Cargo Express',
    costPerKg: 2.55,
    airline: 'Atlas Air',
    etd: new Date('2025-09-20T14:00:00Z'),
    eta: new Date('2025-09-21T12:00:00Z'),
    totalCapacityOfferedKg: 5000,
  },
  {
    offerId: 'OFF-FWD-003',
    forwarderName: 'Logística Rápida',
    costPerKg: 2.30,
    airline: 'Avianca Cargo',
    etd: new Date('2025-09-21T09:00:00Z'),
    eta: new Date('2025-09-22T07:00:00Z'),
    totalCapacityOfferedKg: 3000, // Oferta parcial
    notes: 'Ofrecemos 3000kg en este vuelo. Podemos cubrir el resto en un vuelo posterior.'
  }
];

// --- Mock Documents for Demonstration ---
export const mockOrderDocuments: OrderDocument[] = [
  {
    id: 'doc-001',
    file_path: '/documents/invoice-2025-001.pdf',
    uploaded_at: '2025-10-20T10:30:00.000Z',
    is_active: true,
    document_type: {
      id: 1,
      name: 'Factura'
    }
  },
  {
    id: 'doc-002',
    file_path: '/documents/packing-list-2025-001.pdf',
    uploaded_at: '2025-10-20T10:35:00.000Z',
    is_active: true,
    document_type: {
      id: 2,
      name: 'Packing List'
    }
  },
  {
    id: 'doc-003',
    file_path: '/documents/hawb-2025-001.pdf',
    uploaded_at: '2025-10-21T14:20:00.000Z',
    is_active: true,
    document_type: {
      id: 3,
      name: 'HAWB'
    }
  },
  {
    id: 'doc-004',
    file_path: '/documents/manifest-2025-001.pdf',
    uploaded_at: '2025-10-21T14:25:00.000Z',
    is_active: true,
    document_type: {
      id: 4,
      name: 'Manifest'
    }
  },
  {
    id: 'doc-005',
    file_path: '/documents/health-certificate-2025-001.pdf',
    uploaded_at: '2025-10-19T16:45:00.000Z',
    is_active: false,
    document_type: {
      id: 5,
      name: 'Certificado Sanitario'
    }
  }
];