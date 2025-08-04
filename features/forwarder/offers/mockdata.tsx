import {  Request } from "@/lib/types";

// export const MOCK_OFFERS: Offer[] = [ 
//   {
//     id: '1',
//     airline: { name: 'LATAM Cargo' },
//     route: { origin: 'SCL', destination: 'MIA' },
//     eta: new Date('2025-08-16T10:00:00Z'),
//     etd: new Date('2025-08-16T10:00:00Z'),
//     availableCapacity: { value: 5000, unit: 'kg' },
//     costPerKg: 2.50,
//   },
//   {
//     id: '2',
//     airline: { name: 'Atlas Air' },
//     route: { origin: 'SCL', destination: 'JFK' },
//     eta: new Date('2025-08-16T10:00:00Z'),
//     etd: new Date('2025-08-16T10:00:00Z'),
//     availableCapacity: { value: 2, unit: 'pmc' },
//     costPerKg: 3.10,
//   },
// ];


export const MOCK_REQUESTS: Request[] = [
  {
    id: 'req_001',
    exporterName: 'Tropical Fruits Co.',
    route: {
      origin: 'Ecuador',
      destination: 'Países Bajos',
    },
    desiredEtd: new Date('2025-08-10T10:00:00Z'),
    desiredEta: new Date('2025-08-25T18:00:00Z'),
    product: {
      description: 'Arándanos frescos',
      weightKg: 8000,
      temperature: 'refrigerado',
    },
    maxBudgetPerKg: 1.5,
    forwardersBidding: 3,
  },
  {
    id: 'req_002',
    exporterName: 'Textiles del Sur',
    route: {
      origin: 'Perú',
      destination: 'Estados Unidos',
    },
    desiredEtd: new Date('2025-09-05T14:30:00Z'),
    desiredEta: new Date('2025-09-15T09:00:00Z'),
    product: {
      description: 'Prendas de algodón',
      weightKg: 2500,
      temperature: 'ambiente',
    },
    maxBudgetPerKg: 2.1,
    forwardersBidding: 1,
  },
  {
    id: 'req_003',
    exporterName: 'Coffee & Grains',
    route: {
      origin: 'Colombia',
      destination: 'Alemania',
    },
    desiredEtd: new Date('2025-08-20T08:00:00Z'),
    product: { // Este no tiene 'desiredEta', 'temperature' ni 'maxBudgetPerKg'
      description: 'Café tostado en grano',
      weightKg: 5000,
    },
    forwardersBidding: 5,
  },
  {
    id: 'req_004',
    exporterName: 'Acme Seafood Exports',
    route: {
      origin: 'Chile',
      destination: 'China',
    },
    desiredEtd: new Date('2025-09-01T12:00:00Z'),
    desiredEta: new Date('2025-09-28T05:00:00Z'),
    product: {
      description: 'Salmón congelado',
      weightKg: 10000,
      temperature: 'refrigerado',
    },
    forwardersBidding: 0, // Aún nadie ha ofertado
  },
  {
    id: 'req_005',
    exporterName: 'Automotive Parts Ltd.',
    route: {
      origin: 'México',
      destination: 'Canadá',
    },
    desiredEtd: new Date('2025-08-15T16:00:00Z'),
    product: {
      description: 'Repuestos para autos',
      weightKg: 3500,
      temperature: 'ambiente',
    },
    maxBudgetPerKg: 3.0,
    forwardersBidding: 2,
  },
];
