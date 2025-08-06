// src/lib/types.ts

export interface IUser {
  acess_token: string;
  email: string;
  name: string;
  role: string;
}

export interface Offer {
  // Los siguientes campos se corresponden directamente con los de la API
  id_oferta: string;
  id_forwarder: string;
  id_aerolinea: number; // Mantenemos el ID, el mapeo a nombre de aerolínea se haría en otro lado
  id_origen: number; // Mantenemos el ID, el mapeo a nombre de origen se haría en otro lado
  id_destino: number; // Mantenemos el ID, el mapeo a nombre de destino se haría en otro lado
  id_tipo_carga: number; // Mantenemos el ID, el mapeo a nombre de tipo de carga se haría en otro lado

  fecha_vuelo: string; // La API devuelve un string, puedes manejar la conversión a Date en otro momento
  fecha_arribo_destino: string; // La API devuelve un string, puedes manejar la conversión a Date en otro momento
  
  capacidad_total: string; // La API devuelve un string, puedes convertirlo a número cuando sea necesario
  unidad_medida_capacidad: 'Kg' | 'Pallets' | 'PMC';
  equivalencia_kilos: string; // La API devuelve un string, puedes convertirlo a número cuando sea necesario
  costo_por_kilo_usd: string; // La API devuelve un string, puedes convertirlo a número cuando sea necesario
  
  awb_provisional: string;
  condiciones_cancelacion: string;
  estado_oferta: string;
  
  // Estos campos también vienen directamente de la API
  fecha_arribo_aeropuerto_mercancia: string;
  fecha_publicacion: string;
  fecha_actualizacion: string | null;
  tiempo_transito_horas: number;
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