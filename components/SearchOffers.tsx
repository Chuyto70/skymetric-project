/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useState, useMemo } from "react";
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

// Esquema de validación para los filtros (todos opcionales)
// const filterSchema = z.object({
//   origin_id: z.number().optional(),
//   destination_id: z.number().optional(),
//   flight_departure_date: z.date().optional(),
//   // Nuevo campo para el peso solicitado
//   peso_solicitado: z.preprocess(
//     (val) => (val === "" ? undefined : Number(val)),
//     z.number().optional()
//   ),
//   // Nuevo campo para el presupuesto máximo
//   presupuesto_maximo_usd: z.preprocess(
//     (val) => (val === "" ? undefined : Number(val)),
//     z.number().optional()
//   ),
//   // Nuevo campo para el tipo de carga
//   cargo_type_id: z.number().optional(),
//   // Nuevo campo para la temperatura
//   temperatura: z.enum(['refrigerado', 'ambiente']).optional(),
//   // Nuevos campos para dimensiones, no hay una interfaz clara en `Offer`
//   // por lo que los dejamos como opcionales, probablemente para el backend
//   largo: z.number().optional(),
//   ancho: z.number().optional(),
//   alto: z.number().optional(),
// });
const filterSchema = z.object({
  origin_id: z.number().optional(),
  destination_id: z.number().optional(),
  flight_departure_date: z.date().optional(),
  peso_solicitado: z.number().optional(),
  cargo_type_id: z.number().optional(),
  presupuesto_maximo_usd: z.number().optional(),
  temperatura: z.enum(['refrigerado', 'ambiente']).optional(),
  largo: z.number().optional(),
  ancho: z.number().optional(),
  alto: z.number().optional(),
});


type FilterValues = z.infer<typeof filterSchema>;

export function SearchOffers({ initialOffers, masterData }: SearchOffersProps) {
  const t = useTranslations("SearchOffers");
  const [filteredOffers, setFilteredOffers] = useState<Offer[]>(initialOffers);
  const [filters, setFilters] = useState<FilterValues>({});
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: {
      origin_id: undefined,
      destination_id: undefined,
      flight_departure_date: undefined,
      peso_solicitado: undefined,
      cargo_type_id: undefined,
      temperatura: undefined,
      largo: undefined,
      ancho: undefined,
      alto: undefined,
    },
  });

   useEffect(() => {
    console.log("Valores del formulario:", form.getValues());

    const subscription = form.watch((value) => {
      setFilters(value);
    });

    return () => subscription.unsubscribe();
  }, [form]);

  useEffect(() => {
    console.log("Filtros aplicados:", filters);

    const fetchFilteredOffers = async () => {
      setIsLoading(true);

      // Simula una llamada a la API
      await new Promise(resolve => setTimeout(resolve, 500));

      const offers = initialOffers.filter(offer => {
        if (filters.origin_id && offer.origin_id !== filters.origin_id) return false;
        if (filters.destination_id && offer.destination_id !== filters.destination_id) return false;
        if (filters.flight_departure_date) {
          const offerDate = new Date(offer.flight_departure_date).toDateString();
          const filterDate = filters.flight_departure_date.toDateString();
          if (offerDate !== filterDate) return false;
        }
        if (filters.peso_solicitado) {
          const equivalenciaKilos = parseFloat(offer.unit_to_kg);
          if (equivalenciaKilos < filters.peso_solicitado) return false;
        }
        if (filters.presupuesto_maximo_usd) {
          const costoPorKilo = parseFloat(offer.cost_per_kg_usd);
          if (costoPorKilo > filters.presupuesto_maximo_usd) return false;
        }
        if (filters.cargo_type_id && offer.cargo_type_id !== filters.cargo_type_id) return false;
        
        
        return true;
      });

      setFilteredOffers(offers);
      setIsLoading(false);
    };

    fetchFilteredOffers();
  }, [filters]);

 return (
    <div className="space-y-8">
      {/* Sección de Filtros */}
      <div className="p-6 border rounded-lg bg-card text-card-foreground">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-primary">{t('filtersTitle')}</h2>
          <Button variant="ghost" size="sm" onClick={() => form.reset()}>
            <XCircle className="mr-2 h-4 w-4"/>
            {t('clearFilters')}
          </Button>
        </div>
        <Form {...form}>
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
            <FormField control={form.control} name="flight_departure_date" render={({ field }) => (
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
                    <Calendar 
                      mode="single" 
                      selected={field.value} 
                      onSelect={field.onChange}
                      disabled={{
                        before: new Date()
                      }}
                       />
                  </PopoverContent>
                </Popover>
              </FormItem>
            )}/>
            <FormField control={form.control} name="peso_solicitado" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.weight')}</FormLabel>
                <Input type="number" placeholder="Ej: 5000" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}/>
              </FormItem>
            )}/>
            {/* Nuevo campo: Presupuesto Máximo */}
            <FormField control={form.control} name="presupuesto_maximo_usd" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.maxBudget')}</FormLabel>
                <Input type="number" placeholder="Ej: 5.5" {...field} value={field.value ?? ''} onChange={(e) => field.onChange(parseFloat(e.target.value) || undefined)}/>
              </FormItem>
            )}/>
            {/* Nuevo campo: Tipo de Carga */}
            <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.cargoType')}</FormLabel>
                <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString()}>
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
            {/* Nuevo campo: Temperatura */}
            <FormField control={form.control} name="temperatura" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.temperature')}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t('placeholders.any')} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="ambiente">{t('temperatureOptions.ambient')}</SelectItem>
                    <SelectItem value="refrigerado">{t('temperatureOptions.refrigerated')}</SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}/>
          </form>
        </Form>
      </div>

      {/* Sección de Resultados */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('resultsTitle')} ({filteredOffers.length})</h2>
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>{t('loading')}</p>
          </div>
        ) : filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredOffers.map((offer) => (
              <OfferCard key={offer.offer_id} offer={offer} airlines={masterData.airlines} airports={masterData.airports} cargoTypes={masterData.cargo_types} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>{t('noResults')}</p>
          </div>
        )}
      </div>
    </div>
  );
}
