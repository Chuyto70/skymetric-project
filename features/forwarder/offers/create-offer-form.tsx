/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CreateOffer, Promotion } from "@/lib/types";
import { createOffer } from "@/lib/offers.actions";


// Definimos un esquema de Zod para validar los campos del formulario.
// Este esquema se basa en los inputs del formulario, no en la interfaz completa de la API.
const formSchema = (t: any) => z.object({
  id_aerolinea: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  id_origen: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  id_destino: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  
  fecha_vuelo: z.date({ error: t("errors.required") }),
  fecha_arribo_destino: z.date({ error: t("errors.required") }),

  id_tipo_carga: z.number({ error: t("errors.required") }).min(1, t("errors.required")),
  
  capacidad_total: z.number({ error: t("errors.required") }).positive(t("errors.positiveNumber")),
  unidad_medida_capacidad: z.enum(["Kg", "Pallet", "PMC"], { error: t("errors.required") }),
  equivalencia_kilos: z.number({ error: t("errors.required") }).optional(),
  
  costo_por_kilo_usd: z.number({ error: t("errors.required") }).positive(t("errors.positiveNumber")),
  
  awb_provisional: z.string().min(1, t("errors.required")),
  condiciones_cancelacion: z.string().optional(),
}).refine(data => {
  // Validación condicional: si la unidad no es 'Kg', 'equivalencia_kilos' es obligatorio
  if (data.unidad_medida_capacidad !== 'Kg' && (data.equivalencia_kilos === undefined || data.equivalencia_kilos <= 0)) {
    return false;
  }
  return true;
}, {
  message: t("errors.required"),
  path: ["equivalencia_kilos"],
});


export function CreateOfferForm({ setOpen, dataPromotion }: { setOpen: (open: boolean) => void, dataPromotion: Promotion }) {

  const t = useTranslations("MyOffers");
  const schema = formSchema(t);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      unidad_medida_capacidad: "Kg",
      condiciones_cancelacion: "",
      awb_provisional: "",
      id_aerolinea: dataPromotion.airlines[0]?.id_aerolinea,
      id_origen: dataPromotion.airports[0]?.id_aeropuerto,
      id_destino: dataPromotion.airports[0]?.id_aeropuerto,
      id_tipo_carga: dataPromotion.cargo_types[0]?.id_tipo_carga,
      capacidad_total: 1, // Cambiado a 1 para pasar la validación .positive()
      costo_por_kilo_usd: 0.01, // Cambiado a 0.01 para pasar la validación .positive()
      equivalencia_kilos: 1, // Valor por defecto
      fecha_vuelo: new Date(),
      fecha_arribo_destino: new Date(),
    },
    mode: "onChange",
  });

  const capacityUnit = form.watch("unidad_medida_capacidad");

  async function onSubmit(values: z.infer<typeof schema>) {
    // Construimos el payload de la API utilizando la interfaz CreateOffer.
    // 'fecha_arribo_aeropuerto_mercancia' se asigna al mismo valor que 'fecha_arribo_destino'
    const payload: CreateOffer = {
      awb_provisional: values.awb_provisional,
      id_aerolinea: values.id_aerolinea,
      id_destino: values.id_destino,
      id_origen: values.id_origen,
      id_tipo_carga: values.id_tipo_carga,
      unidad_medida_capacidad: values.unidad_medida_capacidad,
      capacidad_total: values.capacidad_total,
      costo_por_kilo_usd: values.costo_por_kilo_usd,
      // Usamos el valor por defecto de 0 si no se ingresa nada y la unidad es 'Kg'
      equivalencia_kilos: values.equivalencia_kilos || 0, 
      fecha_arribo_aeropuerto_mercancia: values.fecha_arribo_destino,
      fecha_arribo_destino: values.fecha_arribo_destino,
      fecha_vuelo: values.fecha_vuelo,
      condiciones_cancelacion: values.condiciones_cancelacion || ""
    };
    

    const respone = await createOffer(payload);
    console.log("Respuesta de la API", respone);
    

    if (respone.ok) {
      // Si la respuesta es OK, cerramos el modal
      setOpen(false);
    } else {
      // Si la respuesta no es OK, mostramos un mensaje de error
      alert("Error al crear oferta: " + respone.error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
        {/* Aerolínea */}
        <FormField
          control={form.control}
          name="id_aerolinea"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.airline')}</FormLabel>
              <Select onValueChange={value => field.onChange(Number(value))} defaultValue={String(field.value)}>
                <FormControl className="w-full">
                  <SelectTrigger>
                    <SelectValue placeholder={t('form.selectAirline')} />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {dataPromotion.airlines.map(airline =>
                    <SelectItem key={airline.id_aerolinea} value={String(airline.id_aerolinea)}>{airline.nombre}</SelectItem>
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-2 gap-4">
            {/* Origen y Destino */}
            <FormField name="id_origen" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>{t('form.origin')}</FormLabel>
                    <Select onValueChange={value => field.onChange(Number(value))} defaultValue={String(field.value)}>
                        <FormControl className="w-full"><SelectTrigger><SelectValue placeholder="Selecciona origen"/></SelectTrigger></FormControl>
                        <SelectContent>
                            {dataPromotion.airports.map(airport =>
                                <SelectItem key={airport.id_aeropuerto} value={String(airport.id_aeropuerto)}>{airport.nombre}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )}/>
            <FormField name="id_destino" control={form.control} render={({ field }) => (
                <FormItem>
                    <FormLabel>{t('form.destination')}</FormLabel>
                     <Select onValueChange={value => field.onChange(Number(value))} defaultValue={String(field.value)}>
                        <FormControl className="w-full"><SelectTrigger><SelectValue placeholder="Selecciona destino"/></SelectTrigger></FormControl>
                        <SelectContent>
                            {dataPromotion.airports.map(airport =>
                                <SelectItem key={airport.id_aeropuerto} value={String(airport.id_aeropuerto)}>{airport.nombre}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                </FormItem>
            )}/>
            {/* ETD y ETA */}
            <FormField control={form.control} name="fecha_vuelo" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('form.etd')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP") : <span>Elige una fecha</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={form.control} name="fecha_arribo_destino" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('form.eta')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP") : <span>Elige una fecha</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}/>
        </div>
        
        {/* Tipo de Carga */}
        <FormField control={form.control} name="id_tipo_carga" render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.cargoType')}</FormLabel>
              <Select onValueChange={value => field.onChange(Number(value))} defaultValue={String(field.value)}>
                  <FormControl className="w-full"><SelectTrigger><SelectValue placeholder={t('form.selectCargoType')}/></SelectTrigger></FormControl>
                  <SelectContent>
                      {dataPromotion.cargo_types.map(type =>
                          <SelectItem key={type.id_tipo_carga} value={String(type.id_tipo_carga)}>{type.nombre}</SelectItem>
                      )}
                  </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
        )}/>

        {/* Capacidad y Costo */}
        <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="unidad_medida_capacidad" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.capacityUnit')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl className="w-full"><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                      <SelectContent>
                          <SelectItem value="Kg">Kilos</SelectItem>
                          <SelectItem value="Pallet">Pallets</SelectItem>
                          <SelectItem value="PMC">PMC</SelectItem>
                      </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
            )}/>
            <FormField
              control={form.control}
              name="capacidad_total"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.totalCapacity')}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {capacityUnit !== 'Kg' && (
                <FormField
                  name="equivalencia_kilos"
                  control={form.control}
                  render={({ field }) => (
                    <FormItem className="col-span-2">
                      <FormLabel>{t('form.kiloEquivalence')}</FormLabel>
                      <Input
                        type="number"
                        placeholder={t('form.kiloEquivalencePlaceholder')}
                        onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                        value={field.value || ""}
                      />
                      <FormMessage />
                    </FormItem>
                )}/>
            )}
        </div>
        
      <FormField
          name="costo_por_kilo_usd"
          control={form.control}
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.costPerKg')}</FormLabel>
              <FormControl>
                <Input
                  type="number"
                  step="0.01"
                  min={0.01}
                  onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                  value={field.value || ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField name="awb_provisional" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>{t('form.provisionalAWB')}</FormLabel><Input {...field} /><FormMessage /></FormItem>
        )}/>
        <FormField name="condiciones_cancelacion" control={form.control} render={({ field }) => (
            <FormItem><FormLabel>{t('form.cancellationConditions')}</FormLabel>
            <Textarea placeholder="..." {...field} /><FormMessage /></FormItem>
        )}/>
        
        <div className="flex justify-end">
            <Button type="submit">{t('form.submit')}</Button>
        </div>
      </form>
    </Form>
  );
}
