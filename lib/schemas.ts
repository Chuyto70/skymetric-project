import z from "zod";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const formSchema = (t: any) => z.object({
  id_aerolinea: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  id_origen: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  id_destino: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  
  fecha_vuelo: z.date({ error: t("errors.required") }),
  fecha_arribo_destino: z.date({ error: t("errors.required") }),

  id_tipo_carga: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  
  capacidad_total: z.number({ error: t("errors.required") }).positive(t("errors.positiveNumber")),
  unidad_medida_capacidad: z.enum(["Kg", "Pallets", "PMC"], { error: t("errors.required") }),
  equivalencia_kilos: z.number({ error: t("errors.required") }).optional(),
  
  costo_por_kilo_usd: z.number({ error: t("errors.required") }).positive(t("errors.positiveNumber")),
  
  awb_provisional: z.string().min(1, t("errors.required")),
  condiciones_cancelacion: z.string().optional(),

  fecha_salida_aeropuerto: z.date({ error: t("errors.required") }),
  hora_salida_aeropuerto: z.string().min(1, t("errors.required")),
  fecha_llegada_aeropuerto: z.date({ error: t("errors.required") }),
  hora_llegada_aeropuerto: z.string().min(1, t("errors.required")),
}).refine(data => {
  if (data.unidad_medida_capacidad !== 'Kg' && (data.equivalencia_kilos === undefined || data.equivalencia_kilos <= 0)) {
    return false;
  }
  return true;
}, {
  message: t("errors.required"),
  path: ["equivalencia_kilos"],
});
