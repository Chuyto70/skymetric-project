import {  IRequest, Request } from "@/lib/types";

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


export const MOCK_REQUESTS: IRequest[] = [
  {
    id: 'req_001',
    airlineId: 101, // Added placeholder airlineId
    origin: 'Ecuador',
    destination: 'Países Bajos',
    departure: new Date('2025-08-10T10:00:00Z').toISOString(), // Converted Date to ISO string
    arrival: new Date('2025-08-25T18:00:00Z').toISOString(),   // Converted Date to ISO string
    availableWeight: 8000,
    weightUnit: 'KG', // Added weightUnit
    pricePerKg: 1.5,
  },
  {
    id: 'req_002',
    airlineId: 102,
    origin: 'Perú',
    destination: 'Estados Unidos',
    departure: new Date('2025-09-05T14:30:00Z').toISOString(),
    arrival: new Date('2025-09-15T09:00:00Z').toISOString(),
    availableWeight: 2500,
    weightUnit: 'KG',
    pricePerKg: 2.1,
  },
  {
    id: 'req_003',
    airlineId: 103,
    origin: 'Colombia',
    destination: 'Alemania',
    departure: new Date('2025-08-20T08:00:00Z').toISOString(),
    // 'desiredEta' was missing, so 'arrival' is omitted as per IRequest's optional property
    availableWeight: 5000,
    weightUnit: 'KG',
    pricePerKg: 0.0,
    arrival: ""
  },
  {
    id: 'req_004',
    airlineId: 104,
    origin: 'Chile',
    destination: 'China',
    departure: new Date('2025-09-01T12:00:00Z').toISOString(),
    arrival: new Date('2025-09-28T05:00:00Z').toISOString(),
    availableWeight: 10000,
    weightUnit: 'KG',
    pricePerKg: 0.0, // 'maxBudgetPerKg' was missing, set to 0.0 or another default
  },
  {
    id: 'req_005',
    airlineId: 105,
    origin: 'México',
    destination: 'Canadá',
    departure: new Date('2025-08-15T16:00:00Z').toISOString(),
    // 'desiredEta' was missing, so 'arrival' is omitted
    availableWeight: 3500,
    weightUnit: 'KG',
    pricePerKg: 3.0,
    arrival: ""
  },
];

