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
import { CalendarIcon, ChevronDownIcon, LoaderIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CreateOffer, Promotion } from "@/lib/types";
import {  createOfferAndRevalidate } from "@/lib/offers.actions";
import { formSchema } from "@/lib/schemas";
import { useState } from "react";
import { toast } from "sonner";
import { es } from 'date-fns/locale';
import AirlineCombobox from "./airline-select-content";
import AirportCombobox from "./airport-select-content";



type CreateOfferFormProps = {
  setOpen: (open: boolean) => void;
  dataPromotion: Promotion;
};


export function CreateOfferForm({ setOpen, dataPromotion }:CreateOfferFormProps) {
  const [loading, setLoading] = useState(false);

  const t = useTranslations("MyOffers");
  const schema = formSchema(t);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      capacity_unit: "Kg",
      cancellation_conditions: "",
      temp_awb: "",
      airline_id: dataPromotion.airlines[0]?.airline_id,
      origin_id: dataPromotion.airports[0]?.airport_id,
      destination_id: dataPromotion.airports[0]?.airport_id,
      cargo_type_id: dataPromotion.cargo_types[0]?.cargo_type_id,
      capacity_total: 1,
      cost_per_kg_usd: 0.01,
      unit_to_kg: 1,
      flight_departure_date: undefined,
      flight_landing_date: undefined,
      cargo_arrival_date: undefined,
      flight_departure_time: "00:00",
      flight_landing_time: "00:00",
    },
    mode: "onChange",
  });

  const capacityUnit = form.watch("capacity_unit");

  async function onSubmit(values: z.infer<typeof schema>) {
    setLoading(true);
    const payload: CreateOffer = {
      temp_awb: values.temp_awb,
      airline_id: values.airline_id,
      destination_id: values.destination_id,
      origin_id: values.origin_id,
      cargo_type_id: values.cargo_type_id,
      capacity_unit: values.capacity_unit,
      capacity_total: values.capacity_total,
      cost_per_kg_usd: values.cost_per_kg_usd,
      unit_to_kg: values.unit_to_kg || 0,
      cargo_arrival_date: values.cargo_arrival_date,
      flight_landing_date: values.cargo_arrival_date,
      flight_departure_date: values.flight_departure_date,
      cancellation_conditions: values.cancellation_conditions || ""
    };
    
    try {
      
      const respone = await createOfferAndRevalidate(payload);
      console.log("Respuesta de la API", respone);
      
  
      if (respone.ok) {
        // Si la respuesta es OK, cerramos el modal
        toast.success("Oferta creada correctamente");
        setOpen(false);
      } else {
        // Si la respuesta no es OK, mostramos un mensaje de error
        if (typeof respone.error === 'string') {
          toast.error(respone.error);
        } else {
          toast.error("Error al crear oferta");
        }
      }
    } catch (error) {
      console.log("Error al crear oferta", error);
      
    }finally {
      setLoading(false);
    }
  }
  // const filteredAirlines = dataPromotion.airlines.filter(airline =>
  //     airline.name.toLowerCase().includes(searchAirline.toLowerCase())
  //   );
  console.log("dataPromotion", dataPromotion);
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-6">
        {/* Aerolínea */}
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
        
        <div className="grid grid-cols-2 gap-4">
            {/* Origen y Destino */}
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

            <div className="flex gap-4">
                <div className="flex flex-col gap-3 flex-1">
                  <FormField control={form.control} name="flight_departure_date" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="px-1">Fecha de salida aeropuerto</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className="w-32 justify-between font-normal"
                          >
                            {field.value ? format(field.value, "MM/dd/yyyy", { locale: es }) : "Fecha"}
                            <ChevronDownIcon />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                          <Calendar
                            mode="single"
                            locale={es}
                            selected={field.value}
                            onSelect={field.onChange}
                            captionLayout="dropdown"
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}/>
                </div>
                <div className="flex flex-col gap-3 flex-1">
                  <FormField control={form.control} name="flight_departure_time" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="px-1">Hora de salida aeropuerto</FormLabel>
                      <Input
                        type="time"
                        step="60"
                        className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                        {...field}
                      />
                      <FormMessage />
                    </FormItem>
                  )}/>
                </div>
            </div>

            {/* Fecha y hora de llegada aeropuerto */}
            <div className="flex gap-4">
              <div className="flex flex-col gap-3 flex-1">
                <FormField control={form.control} name="flight_landing_date" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="px-1">Fecha de llegada aeropuerto</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          className="w-32 justify-between font-normal"
                        >
                          {field.value ? format(field.value, "MM/dd/yyyy", { locale: es }) : "Fecha"}
                          <ChevronDownIcon />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                        <Calendar
                          mode="single"
                          locale={es}
                          selected={field.value}
                          onSelect={field.onChange}
                          captionLayout="dropdown"
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
              <div className="flex flex-col gap-3 flex-1">
                <FormField control={form.control} name="flight_landing_time" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="px-1">Hora de llegada aeropuerto</FormLabel>
                    <Input
                      type="time"
                      step="60"
                      className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                      {...field}
                    />
                    <FormMessage />
                  </FormItem>
                )}/>
              </div>
            </div>
            {/* ETD y ETA */}
            <FormField control={form.control} name="flight_departure_date" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('form.etd')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" locale={es} selected={field.value} onSelect={field.onChange}  />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}/>
            <FormField control={form.control} name="cargo_arrival_date" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('form.eta')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" locale={es} selected={field.value} onSelect={field.onChange}  />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}/>
        </div>
        
        {/* Tipo de Carga */}
        <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.cargoType')}</FormLabel>
              <Select onValueChange={value => field.onChange(Number(value))} defaultValue={String(field.value)}>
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

        {/* Capacidad y Costo */}
        <div className="grid grid-cols-2 gap-4">
            <FormField control={form.control} name="capacity_unit" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.capacityUnit')}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                      value={field.value || ""}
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
                  value={field.value || ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField name="temp_awb" control={form.control} render={({ field }) => (
              <FormItem><FormLabel>{t('form.provisionalAWB')}</FormLabel><Input {...field} /><FormMessage /></FormItem>
        )}/>
        <FormField name="cancellation_conditions" control={form.control} render={({ field }) => (
            <FormItem><FormLabel>{t('form.cancellationConditions')}</FormLabel>
            <Textarea placeholder="..." {...field} /><FormMessage /></FormItem>
        )}/>
        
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
  );
}
