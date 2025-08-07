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
import AirlineSelectContent from "./airline-select-content";
import AirlineCombobox from "./airline-select-content";
import AirportCombobox from "./airport-select-content";



type CreateOfferFormProps = {
  setOpen: (open: boolean) => void;
  dataPromotion: Promotion;
};


export function CreateOfferForm({ setOpen, dataPromotion }:CreateOfferFormProps) {
  const [loading, setLoading] = useState(false);
  const [searchAirline, setSearchAirline] = useState("");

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
      capacidad_total: 1,
      costo_por_kilo_usd: 0.01,
      equivalencia_kilos: 1,
      fecha_vuelo: undefined,
      fecha_arribo_destino: undefined,
      fecha_salida_aeropuerto: undefined,
      hora_salida_aeropuerto: "00:00",
      fecha_llegada_aeropuerto: undefined,
      hora_llegada_aeropuerto: "00:00",
    },
    mode: "onChange",
  });

  const capacityUnit = form.watch("unidad_medida_capacidad");

  async function onSubmit(values: z.infer<typeof schema>) {
    setLoading(true);
    const payload: CreateOffer = {
      awb_provisional: values.awb_provisional,
      id_aerolinea: values.id_aerolinea,
      id_destino: values.id_destino,
      id_origen: values.id_origen,
      id_tipo_carga: values.id_tipo_carga,
      unidad_medida_capacidad: values.unidad_medida_capacidad,
      capacidad_total: values.capacidad_total,
      costo_por_kilo_usd: values.costo_por_kilo_usd,
      equivalencia_kilos: values.equivalencia_kilos || 0, 
      fecha_arribo_aeropuerto_mercancia: values.fecha_arribo_destino,
      fecha_arribo_destino: values.fecha_arribo_destino,
      fecha_vuelo: values.fecha_vuelo,
      condiciones_cancelacion: values.condiciones_cancelacion || ""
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
  const filteredAirlines = dataPromotion.airlines.filter(airline =>
      airline.nombre.toLowerCase().includes(searchAirline.toLowerCase())
    );
  console.log("dataPromotion", dataPromotion);
  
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
            <FormField name="id_origen" control={form.control} render={({ field }) => (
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
            <FormField name="id_destino" control={form.control} render={({ field }) => (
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
                  <FormField control={form.control} name="fecha_salida_aeropuerto" render={({ field }) => (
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
                  <FormField control={form.control} name="hora_salida_aeropuerto" render={({ field }) => (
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
                <FormField control={form.control} name="fecha_llegada_aeropuerto" render={({ field }) => (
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
                <FormField control={form.control} name="hora_llegada_aeropuerto" render={({ field }) => (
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
            <FormField control={form.control} name="fecha_vuelo" render={({ field }) => (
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
            <FormField control={form.control} name="fecha_arribo_destino" render={({ field }) => (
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
                          <SelectItem value="Pallets">Pallets</SelectItem>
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
