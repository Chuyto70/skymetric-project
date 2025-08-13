/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Offer, Promotion } from "@/lib/types";
import { OfferCard } from "@/features/forwarder/offers/offer-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { CalendarIcon, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import AirportCombobox from "@/features/forwarder/offers/airport-select-content";

// Tipos para las props del componente
interface SearchOffersProps {
  initialOffers: Offer[];
  masterData: Promotion;
}

// MODIFICADO: Esquema de validación adaptado a los parámetros de la API
const filterSchema = z.object({
  origin_id: z.number().optional(),
  destination_id: z.number().optional(),
  max_price: z.number().positive().optional(),
  airline_id: z.number().optional(), // NUEVO CAMPO: ID de Aerolínea
  load_type: z.number().optional(), // Corresponde a "cargo_type_id"
  required_capacity_kg: z.string(),
  departure_date: z.date().optional(), // Corresponde a "flight_departure_date"
});

type FilterValues = z.infer<typeof filterSchema>;

export function SearchOffers({ initialOffers, masterData }: SearchOffersProps) {
  const t = useTranslations("SearchOffers");
  const [filteredOffers, setFilteredOffers] = useState<Offer[]>(initialOffers);
  const [isLoading, setIsLoading] = useState(false);

  console.log("initial values:", initialOffers);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    // MODIFICADO: Valores por defecto actualizados
    defaultValues: {
      origin_id: undefined,
      destination_id: undefined,
      max_price: undefined,
      airline_id: undefined,
      load_type: undefined,
      required_capacity_kg: undefined,
      departure_date: undefined,
    },
  });

  // Este useEffect ahora solo observa cambios y dispara la búsqueda.
  useEffect(() => {
    const subscription = form.watch(() => {
      fetchFilteredOffers(form.getValues());
    });
    return () => subscription.unsubscribe();
  }, [form.watch]);

  // MODIFICADO: Lógica de fetch adaptada para construir una URL de API
  const fetchFilteredOffers = async (filters: FilterValues) => {
    setIsLoading(true);

    // 1. Construir los parámetros de la consulta dinámicamente
    const params = new URLSearchParams();
    
    // Se añaden los filtros a la URL solo si tienen un valor
    if (filters.origin_id) params.append("origin_id", filters.origin_id.toString());
    if (filters.destination_id) params.append("destination_id", filters.destination_id.toString());
    if (filters.max_price) params.append("max_price", filters.max_price.toString());
    if (filters.airline_id) params.append("airline_id", filters.airline_id.toString());
    if (filters.load_type) params.append("load_type", filters.load_type.toString());
    if (filters.required_capacity_kg) params.append("required_capacity_kg", filters.required_capacity_kg.toString());
    if (filters.departure_date) {
        // La API espera un string con formato YYYY-MM-DD
        params.append("departure_date", format(filters.departure_date, "yyyy-MM-dd"));
    }

    const queryString = params.toString();
    const apiUrl = `/api/v1/offers?${queryString}`;

    console.log("Llamando a la API:", apiUrl);

    try {

      await new Promise(resolve => setTimeout(resolve, 500)); 
      setFilteredOffers(initialOffers.filter(offer => {
        if (filters.origin_id && offer.origin_id !== filters.origin_id) return false;
        if (filters.destination_id && offer.destination_id !== filters.destination_id) return false;
        return true;
      }));

    } catch (error) {
      console.error("Error fetching offers:", error);
      // Opcional: manejar el estado de error en la UI
    } finally {
      setIsLoading(false);
    }
  };


  return (
    <div className="space-y-8">
      <div className="p-6 border rounded-lg bg-card text-card-foreground">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-primary">{t('filtersTitle')}</h2>
          <Button variant="ghost" size="sm" onClick={() => form.reset()}>
            <XCircle className="mr-2 h-4 w-4"/>
            {t('clearFilters')}
          </Button>
        </div>
        <Form {...form}>
          {/* MODIFICADO: Se ajustan los 'name' de los FormField y se añaden/eliminan campos */}
          <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <FormField control={form.control} name="origin_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.origin')}</FormLabel>
                <AirportCombobox onSelect={field.onChange} value={String(field.value || '')} placeholder={t('placeholders.any')} airports={masterData.airports}/>
              </FormItem>
            )}/>
            <FormField control={form.control} name="destination_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.destination')}</FormLabel>
                <AirportCombobox onSelect={field.onChange} value={String(field.value || '')} placeholder={t('placeholders.any')} airports={masterData.airports}/>
              </FormItem>
            )}/>
            <FormField control={form.control} name="departure_date" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.date')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP") : <span>{t('placeholders.selectDate')}</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={{ before: new Date() }} />
                  </PopoverContent>
                </Popover>
              </FormItem>
            )}/>
            <FormField control={form.control} name="required_capacity_kg" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.weight')}</FormLabel>
                <Input type="number" placeholder="Ej: 5000 KG" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}/>
              </FormItem>
            )}/>
            <FormField control={form.control} name="max_price" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.maxBudget')}</FormLabel>
                <Input type="number" placeholder="Precio máx por KG (Ej: 5.5)" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(e.target.value === '' ? undefined : parseFloat(e.target.value))}/>
              </FormItem>
            )}/>
            <FormField control={form.control} name="load_type" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.cargoType')}</FormLabel>
                <Select onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)} value={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('placeholders.any')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {masterData.cargo_types.map(cargoType => (
                      <SelectItem key={cargoType.cargo_type_id} value={cargoType.cargo_type_id.toString()}>
                        {cargoType.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}/>
            {/* NUEVO: Campo para filtrar por aerolínea */}
            <FormField control={form.control} name="airline_id" render={({ field }) => (
                <FormItem>
                    <FormLabel>{t('fields.airline')}</FormLabel> {/* Asegúrate de tener esta traducción */}
                    <Select onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)} value={field.value?.toString()}>
                        <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder={t('placeholders.any')} />
                            </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {masterData.airlines.map((airline) => (
                                <SelectItem key={airline.airline_id} value={airline.airline_id.toString()}>
                                    {airline.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormItem>
            )} />
            {/* El campo 'forwarder_id' no se incluyó en el formulario al ser un ID, pero está en el esquema por si se necesita. */}
            {/* El campo 'temperatura' se eliminó al no estar en la API. */}
          </form>
        </Form>
      </div>

      {/* Sección de Resultados (sin cambios) */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('resultsTitle')} ({filteredOffers.length})</h2>
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground"><p>{t('loading')}</p></div>
        ) : filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredOffers.map((offer) => (
              <OfferCard key={offer.offer_id} offer={offer} airlines={masterData.airlines} airports={masterData.airports} cargoTypes={masterData.cargo_types} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground"><p>{t('noResults')}</p></div>
        )}
      </div>
    </div>
  );
}
