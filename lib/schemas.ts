/* eslint-disable @typescript-eslint/no-explicit-any */
import { z } from 'zod';

export const formSchema = (t: any) =>
  z
    .object({
      airline_id: z.number({ error: t('errors.required') }).min(1, t('errors.required')),
      origin_id: z.number({ error: t('errors.required') }).min(1, t('errors.required')),
      destination_id: z.number({ error: t('errors.required') }).min(1, t('errors.required')),

      flight_departure_date: z.date({ error: t('errors.required') }),
      flight_landing_date: z.date({ error: t('errors.required') }),
      cargo_arrival_date: z.date({ error: t('errors.required') }),
      
      cargo_type_id: z.number({ error: t('errors.required') }).min(1, t('errors.required')),

      capacity_total: z.number({ error: t('errors.required') }).positive(t('errors.positiveNumber')),
      capacity_unit: z.enum(['Kg', 'Pallets', 'PMC'], { error: t('errors.required') }),
      unit_to_kg: z.number({ error: t('errors.required') }).optional(),

      cost_per_kg_usd: z.number({ error: t('errors.required') }).positive(t('errors.positiveNumber')),

      temp_awb: z.string().min(1, t('errors.required')),
      cancellation_conditions: z.string().optional(),

      // flight_departure_time: z.string().min(1, t('errors.required')),
      // flight_landing_time: z.string().min(1, t('errors.required')),

      offer_status: z.string().optional()
    })
    .refine(
      (data) => {
        if (data.capacity_unit !== 'Kg' && (data.unit_to_kg === undefined || data.unit_to_kg <= 0)) {
          return false;
        }
        return true;
      },
      {
        message: t('errors.required'),
        path: ['unit_to_kg'],
      }
    );



export const offerFilterSchema = z.object({
  origin_id: z.number().optional(),
  destination_id: z.number().optional(),

  max_price: z.number().positive("El precio debe ser positivo").optional(),

  airline_id: z.number().optional(),

  cargo_type_id: z.number().optional(),

  min_capacity_kg: z.number().positive("La capacidad debe ser positiva").optional(),

  departure_date: z.date().optional(),

});

export type OfferFilterValues = z.infer<typeof offerFilterSchema>;

export const requestFilterSchema = z.object({
  origin_id: z.number().optional(),

  destination_id: z.number().optional(),

  departure_date: z.date().optional(),

  cargo_type_id: z.number().optional(),
});


export type RequestFilterValues = z.infer<typeof requestFilterSchema>;


export const offerForRequestSchema = z.object({
  airline_id: z.number().min(1, "Aerolínea es requerida."),
  flight_departure_date: z.date({ error: "Fecha de salida es requerida." }),
  cargo_arrival_date: z.date({ error: "Fecha de arribo de carga es requerida." }),
  flight_landing_date: z.date({ error: "Fecha de aterrizaje es requerida." }),
  capacity_total: z.number().positive("Capacidad debe ser un número positivo."),
  capacity_unit: z.enum(["Kg", "Pallet", "PMC"]),
  unit_to_kg: z.number().optional(),
  cost_per_kg_usd: z.number().positive("Costo debe ser un número positivo."),
  temp_awb: z.string().min(1, "AWB provisional es requerido."),
  cancellation_conditions: z.string().optional(),
}).refine(data => {
    if (data.capacity_unit !== 'Kg' && (data.unit_to_kg === undefined || data.unit_to_kg <= 0)) {
      return false;
    }
    return true;
  }, {
    message: "La equivalencia en kilos es requerida para Pallets o PMC.",
    path: ["unit_to_kg"],
});

export type OfferForRequestValues = z.infer<typeof offerForRequestSchema>;

export const counterOfferSchema = z.object({
  airline_id: z.number().min(1, "Debes seleccionar una aerolínea."),
  origin_id: z.number().min(1, "Debes seleccionar un origen."),
  destination_id: z.number().min(1, "Debes seleccionar un destino."),
  flight_departure_date: z.date({ error: "La fecha de salida es requerida." }),
  cargo_arrival_date: z.date({ error: "La fecha de arribo de la carga es requerida." }),
  flight_landing_date: z.date({ error: "La fecha de aterrizaje es requerida." }),
  cargo_type_id: z.number().min(1, "Debes seleccionar un tipo de carga."),
  capacity_total: z.number().positive("La capacidad debe ser un número positivo."),
  capacity_unit: z.enum(["Kg", "Pallet", "PMC"]),
  unit_to_kg: z.number().optional(),
  cost_per_kg_usd: z.number().positive("El costo debe ser un número positivo."),
  temp_awb: z.string().min(1, "El AWB provisional es requerido."),
  cancellation_conditions: z.string().optional(),
}).refine(data => {
    // Si la unidad no es 'Kg', la equivalencia es obligatoria
    if (data.capacity_unit !== 'Kg' && (data.unit_to_kg === undefined || data.unit_to_kg <= 0)) {
      return false;
    }
    return true;
}, {
    message: "La equivalencia en kilos es requerida para esta unidad.",
    path: ["unit_to_kg"],
});

export type CounterOfferValues = z.infer<typeof counterOfferSchema>;

export const requestSchema = z.object({
  origin_id: z.number().min(1, "Origen es requerido."),
  destination_id: z.number().min(1, "Destino es requerido."),
  departure_date: z.date({ error: "Fecha de salida es requerida." }),
  
  capacity_requested: z.number().positive("Capacidad debe ser un número positivo."),
  cargo_type_id: z.number().min(1, "Tipo de carga es requerido."),
  product_description: z.string().min(1, "Descripción del producto es requerida."),
  required_temperature: z.string().optional(),
  volumetric_dimensions: z.string().min(1, "Dimensiones son requeridas."),
  max_cost_usd: z.number().positive("Costo máximo debe ser un número positivo."),
  special_requests: z.string().optional(),
});

export type RequestValues = z.infer<typeof requestSchema>;