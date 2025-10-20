"use client";

import { useFieldArray, useForm } from "react-hook-form";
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
import { LoaderIcon, TrashIcon } from "lucide-react";
import { CreateOffer, IRequest_V2, Promotion } from "@/lib/types";
import { createOfferAndRevalidate, createOfferForRequest } from "@/lib/offers.actions";
import { offerForRequestSchema, OfferForRequestValues } from "@/lib/schemas";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import AirlineCombobox from "./airline-select-content";
import AirportCombobox from "./airport-select-content";
import { DateTimePicker } from "@/components/date-time-picker";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const stopSchema = z.object({
  airport_id: z.number().min(1, "Debe seleccionar un aeropuerto."),
  arrival_date: z.date({ error: "La fecha de llegada es obligatoria." }),
  departure_date: z.date({ error: "La fecha de salida es obligatoria." }),
});

// Schema for public offers, defined locally like in request-form.tsx
const publicOfferSchema = z.object({
  airline_id: z.number().min(1, "Debe seleccionar una aerolínea."),
  origin_id: z.number().min(1, "Debe seleccionar un origen."),
  destination_id: z.number().min(1, "Debe seleccionar un destino."),
  flight_departure_date: z.date({ error: "La fecha de salida es obligatoria." }),
  flight_landing_date: z.date({ error: "La fecha de aterrizaje es obligatoria." }),
  cargo_arrival_date: z.date({ error: "La fecha de llegada de la carga es obligatoria." }),
  cargo_type_id: z.number().min(1, "Debe seleccionar un tipo de carga."),
  capacity_unit: z.string().min(1, "La unidad es obligatoria."),
  capacity_total: z.number().positive("La capacidad debe ser mayor a 0."),
  unit_to_kg: z.number().optional(),
  cost_per_kg_usd: z.number().positive("El costo debe ser mayor a 0."),
  temp_awb: z.string(),
  cancellation_conditions: z.string().optional(),
  stops: z.array(stopSchema).optional(),
});

type PublicOfferValues = z.infer<typeof publicOfferSchema>;
type FormValues = OfferForRequestValues | PublicOfferValues;

type OfferCreationSidebarProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  dataPromotion: Promotion;
  request?: IRequest_V2 | null;
};

export function OfferCreationSidebar({ open, setOpen, dataPromotion, request }: Readonly<OfferCreationSidebarProps>) {
  const [loading, setLoading] = useState(false);
  const t = useTranslations("MyOffers");
  
  const isCustomOffer = !!request;

  const schema = isCustomOffer ? offerForRequestSchema : publicOfferSchema;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onChange",
    defaultValues: {
      stops: [],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "stops",
  });

  useEffect(() => {
    if (isCustomOffer && request) {
      form.reset({
        capacity_total: parseFloat(request.capacity_requested),
        capacity_unit: "Kg",
        cancellation_conditions: "",
        temp_awb: "",
        airline_id: undefined,
        flight_departure_date: undefined,
        flight_landing_date: undefined,
        cargo_arrival_date: undefined,
        cost_per_kg_usd: 0.01,
        unit_to_kg: 1,
        stops: [],
      });
    } else {
      form.reset({
        capacity_unit: "Kg",
        cancellation_conditions: "",
        temp_awb: "",
        airline_id: undefined,
        origin_id: undefined,
        destination_id: undefined,
        cargo_type_id: undefined,
        capacity_total: 1,
        cost_per_kg_usd: 0.01,
        unit_to_kg: 1,
        flight_departure_date: undefined,
        flight_landing_date: undefined,
        cargo_arrival_date: undefined,
        stops: [],
      });
    }
  }, [isCustomOffer, request, form, dataPromotion]);

  const capacityUnit = form.watch("capacity_unit");

  async function onSubmit(values: FormValues) {
    try {
      setLoading(true);
      if (isCustomOffer && request) {
        const formValues = values as OfferForRequestValues;
        const payload = {
          ...formValues,
          origin_id: request.origin_id,
          destination_id: request.destination_id,
          cargo_type_id: request.cargo_type_id,
          flight_departure_date: formValues.flight_departure_date.toISOString(),
          cargo_arrival_date: formValues.cargo_arrival_date.toISOString(),
          flight_landing_date: formValues.flight_landing_date.toISOString(),
        };
        const result = await createOfferForRequest(payload, request.request_id);
        if (result.ok) {
            toast.success("Oferta creada!");
            setOpen(false);
        } else {
            toast.error(result.error?.message.detail || "Error al crear la oferta");
        }
      } else {
        const formValues = values as PublicOfferValues;
        const payload: CreateOffer = {
          temp_awb: formValues.temp_awb,
          airline_id: formValues.airline_id,
          destination_id: formValues.destination_id,
          origin_id: formValues.origin_id,
          cargo_type_id: formValues.cargo_type_id,
          capacity_unit: formValues.capacity_unit,
          capacity_total: formValues.capacity_total,
          cost_per_kg_usd: formValues.cost_per_kg_usd,
          unit_to_kg: formValues.unit_to_kg || 0,
          cargo_arrival_date: formValues.cargo_arrival_date ? formValues.cargo_arrival_date.toISOString().replace('Z', '') : "",
          flight_landing_date: formValues.flight_landing_date ? formValues.flight_landing_date.toISOString().replace('Z', '') : "",
          flight_departure_date: formValues.flight_departure_date ? formValues.flight_departure_date.toISOString().replace('Z', '') : "",
          cancellation_conditions: formValues.cancellation_conditions || "",
          stops: formValues.stops?.map(stop => ({
            ...stop,
            arrival_date: stop.arrival_date.toISOString(),
            departure_date: stop.departure_date.toISOString(),
          }))
        };
        const respone = await createOfferAndRevalidate(payload);
        if (respone.ok) {
          toast.success("Oferta creada correctamente");
          setOpen(false);
        } else {
          if (typeof respone.error === 'string') {
            toast.error(respone.error);
          } else {
            toast.error("Error al crear oferta");
          }
        }
      }
    } catch (error) {
      console.log("Error al crear oferta", error);
    } finally {
      setLoading(false);
    }
  }

  const originName = isCustomOffer && request ? dataPromotion.airports.find(a => a.airport_id === request.origin_id)?.name : '';
  const destinationName = isCustomOffer && request ? dataPromotion.airports.find(a => a.airport_id === request.destination_id)?.name : '';
  const cargoTypeName = isCustomOffer && request ? dataPromotion.cargo_types.find(c => c.cargo_type_id === request.cargo_type_id)?.name : '';

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full md:w-3/4 lg:w-1/2 xl:w-1/3 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isCustomOffer ? "Crear Oferta Personalizada" : "Crear Oferta Pública"}</SheetTitle>
          <SheetDescription>
            {isCustomOffer && request ? `Creando oferta para la solicitud ${request.request_id}` : "Crea una oferta que será visible para todos los exportadores."}
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6 py-4 p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Vuelo y Fechas</h3>
              <Separator />
              <FormField
                control={form.control}
                name="airline_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.airline')}</FormLabel>
                    <AirlineCombobox
                      airlines={dataPromotion.airlines}
                      value={String(field.value)}
                      onSelect={(id) => field.onChange(Number(id))}
                      placeholder={t('form.selectAirline')}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {isCustomOffer && request ? (
                <>
                  <FormItem>
                    <FormLabel>{t('form.origin')}</FormLabel>
                    <Input value={originName} disabled />
                  </FormItem>
                  <FormItem>
                    <FormLabel>{t('form.destination')}</FormLabel>
                    <Input value={destinationName} disabled />
                  </FormItem>
                </>
              ) : (
                <>
                  <FormField name="origin_id" control={form.control} render={({ field }) => (
                      <FormItem>
                          <FormLabel>{t('form.origin')}</FormLabel>
                          <AirportCombobox
                            airports={dataPromotion.airports}
                            value={String(field.value)}
                            onSelect={(id) => field.onChange(Number(id))}
                            placeholder={t('form.selectOrigin')}
                          />
                          <FormMessage />
                      </FormItem>
                  )}/>
                  <FormField name="destination_id" control={form.control} render={({ field }) => (
                      <FormItem>
                          <FormLabel>{t('form.destination')}</FormLabel>
                          <AirportCombobox
                            airports={dataPromotion.airports}
                            value={String(field.value)}
                            onSelect={(id) => field.onChange(Number(id))}
                            placeholder={t('form.selectDestination')}
                          />
                          <FormMessage />
                      </FormItem>
                  )}/>
                </>
              )}

              <FormField
                control={form.control}
                name="flight_departure_date"
                render={({ field }) => (
                  <DateTimePicker
                    field={field}
                    label="Fecha y hora de salida aeropuerto"
                  />
                )}
              />

              <FormField control={form.control} name="flight_landing_date" 
                render={({ field }) => (
                  <DateTimePicker
                    field={field}
                    label="Fecha y hora de llegada aeropuerto"
                  />
                )}/>

              <FormField
                control={form.control}
                name="cargo_arrival_date"
                render={({ field }) => (
                  <DateTimePicker
                    field={field}
                    label="Fecha y hora de llegada de la carga"
                  />
                )}
              />
            </div>

            {!isCustomOffer && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Escalas</h3>
                <Separator />
                {fields.map((field, index) => (
                  <div key={field.id} className="p-4 border rounded-md space-y-4 relative">
                    <FormField
                      control={form.control}
                      name={`stops.${index}.airport_id`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Aeropuerto de Escala</FormLabel>
                          <AirportCombobox
                            airports={dataPromotion.airports}
                            value={String(field.value)}
                            onSelect={(id) => field.onChange(Number(id))}
                            placeholder="Seleccionar aeropuerto"
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`stops.${index}.arrival_date`}
                      render={({ field }) => (
                        <DateTimePicker field={field} label="Fecha y hora de llegada" />
                      )}
                    />
                    <FormField
                      control={form.control}
                      name={`stops.${index}.departure_date`}
                      render={({ field }) => (
                        <DateTimePicker field={field} label="Fecha y hora de salida" />
                      )}
                    />
                    <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => remove(index)}>
                      <TrashIcon className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => append({ airport_id: 0, arrival_date: new Date(), departure_date: new Date() })}
                >
                  Agregar Escala
                </Button>
              </div>
            )}
            
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Carga y Costos</h3>
              <Separator />
              {isCustomOffer ? (
                <FormItem>
                  <FormLabel>{t('form.cargoType')}</FormLabel>
                  <Input value={cargoTypeName} disabled />
                </FormItem>
              ) : (
                <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('form.cargoType')}</FormLabel>
                      <Select onValueChange={value => field.onChange(Number(value))} value={String(field.value)}>
                          <FormControl className="w-full"><SelectTrigger><SelectValue placeholder={t('form.selectCargoType')}/></SelectTrigger></FormControl>
                          <SelectContent>
                              {dataPromotion.cargo_types.map(type =>
                                  <SelectItem key={type.cargo_type_id} value={String(type.cargo_type_id)}>{type.name}</SelectItem>
                              )}
                          </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                )}/>
              )}

              <FormField control={form.control} name="capacity_unit" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.capacityUnit')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value as string}>
                        <FormControl className="w-full"><SelectTrigger><SelectValue/></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="Kg">Kilos</SelectItem>
                            <SelectItem value="Pallets">Pallets</SelectItem>
                            <SelectItem value="PMC">PMC</SelectItem>
                        </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
              )}/>
              <FormField
                control={form.control}
                name="capacity_total"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.totalCapacity')}</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={1}
                        onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                        value={field.value as number || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {capacityUnit !== 'Kg' && (
                  <FormField
                    name="unit_to_kg"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('form.kiloEquivalence')}</FormLabel>
                        <Input
                          type="number"
                          placeholder={t('form.kiloEquivalencePlaceholder')}
                          onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                          value={field.value as number || ""}
                        />
                        <FormMessage />
                      </FormItem>
                  )}/>
              )}
              
              <FormField
                name="cost_per_kg_usd"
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
                        value={field.value as number || ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Información Adicional</h3>
              <Separator />
              <FormField name="temp_awb" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>{t('form.provisionalAWB')}</FormLabel><Input {...field} /><FormMessage /></FormItem>
              )}/>
              <FormField name="cancellation_conditions" control={form.control} render={({ field }) => (
                  <FormItem><FormLabel>{t('form.cancellationConditions')}</FormLabel>
                  <Textarea placeholder="..." {...field} /><FormMessage /></FormItem>
              )}/>
            </div>
            
            <div className="flex justify-end">
                <Button type="submit" disabled={loading}>
                  {
                    loading ?
                    <LoaderIcon className="mr-2" /> :
                    t('form.submit')
                  }
                </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
