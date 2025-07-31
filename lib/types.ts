// src/lib/types.ts

export interface Offer {
  id: string;
  airline: {
    name: string;
    logoUrl?: string; // Opcional para el logo
  };
  route: {
    origin: string;      // ej. "SCL"
    destination: string; // ej. "MIA"
  };
  etd: Date; // Estimated Time of Departure
  eta: Date; // Estimated Time of Arrival
  availableCapacity: {
    value: number;
    unit: 'kg' | 'plt' | 'pmc';
  };
  costPerKg: number; 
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