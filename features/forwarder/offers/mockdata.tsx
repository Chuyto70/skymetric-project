import { Offer } from "@/lib/types";

export const MOCK_OFFERS: Offer[] = [ 
  {
    id: '1',
    airline: { name: 'LATAM Cargo' },
    route: { origin: 'SCL', destination: 'MIA' },
    eta: new Date('2025-08-16T10:00:00Z'),
    etd: new Date('2025-08-16T10:00:00Z'),
    availableCapacity: { value: 5000, unit: 'kg' },
    costPerKg: 2.50,
  },
  {
    id: '2',
    airline: { name: 'Atlas Air' },
    route: { origin: 'SCL', destination: 'JFK' },
    eta: new Date('2025-08-16T10:00:00Z'),
    etd: new Date('2025-08-16T10:00:00Z'),
    availableCapacity: { value: 2, unit: 'pmc' },
    costPerKg: 3.10,
  },
];
