/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, XCircle } from "lucide-react";

// ✨ MEJORA: Importaciones de tipos y esquemas desde sus propios archivos
import { Offer, Promotion } from "@/lib/types";
import { getOffersWithParams } from "@/lib/offers.actions";

// ✨ MEJORA: Importación del hook de debounce
import { useDebounce } from "@/hooks/use-debounce"; 

// ✨ MEJORA: Componentes UI centralizados
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { OfferCard } from "@/features/forwarder/offers/offer-card";
import AirportCombobox from "@/features/forwarder/offers/airport-select-content";
import { cn } from "@/lib/utils";
import { offerFilterSchema, OfferFilterValues } from "@/lib/schemas";
import AirlineCombobox from "@/features/forwarder/offers/airline-select-content";

interface SearchOffersProps {
  initialOffers: Offer[];
  masterData: Promotion;
}

export function SearchOffers({ initialOffers, masterData }: SearchOffersProps) {
  const t = useTranslations("SearchOffers");
  const [filteredOffers, setFilteredOffers] = useState<Offer[]>(initialOffers);
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<OfferFilterValues>({
    resolver: zodResolver(offerFilterSchema),
    // Los valores por defecto se infieren como `undefined` gracias a .optional() en Zod
    defaultValues: {},
  });

  const watchedFilters = form.watch(); 
  const debouncedFilters = useDebounce(watchedFilters, 500);

  useEffect(() => {
    if (Object.values(debouncedFilters).every(v => v === undefined || !v)) return;

    fetchFilteredOffers(debouncedFilters);
  }, [JSON.stringify(debouncedFilters)]);

  const fetchFilteredOffers = async (filters: OfferFilterValues) => {
    setIsLoading(true);
    
    const paramsToSend: Record<string, any> = { ...filters };
    if (filters.departure_date) {
      paramsToSend.departure_date = format(filters.departure_date, "yyyy-MM-dd");
    }

    try {
      const result = await getOffersWithParams(paramsToSend);

      if (result.ok) {
        setFilteredOffers(result.data);
      } else {
        console.error("Error fetching offers:", result.error);
      }
    } catch (error) {
      console.error("Critical error fetching offers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearFilters = () => {
    form.reset();
    setFilteredOffers(initialOffers);
  };

  return (
    <div className="space-y-8">
      <div className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-primary">{t('filtersTitle')}</h2>
          <Button variant="ghost" size="sm" onClick={handleClearFilters}>
            <XCircle className="mr-2 h-4 w-4" />
            {t('clearFilters')}
          </Button>
        </div>
        <Form {...form}>
          <form className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-6">
            <FormField control={form.control} name="origin_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.origin')}</FormLabel>
                <AirportCombobox onSelect={(value) => field.onChange(value ? Number(value) : undefined)} value={field.value?.toString()} placeholder={t('placeholders.any')} airports={masterData.airports}/>
              </FormItem>
            )}/>
            <FormField control={form.control} name="destination_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.destination')}</FormLabel>
                <AirportCombobox onSelect={(value) => field.onChange(value ? Number(value) : undefined)} value={field.value?.toString()} placeholder={t('placeholders.any')} airports={masterData.airports}/>
              </FormItem>
            )}/>
            
            <FormField control={form.control} name="departure_date" render={({ field }) => (
               <FormItem className="flex flex-col pt-[7px]">
                <FormLabel>{t('fields.date')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                       <Button variant="outline" className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                        {field.value ? format(field.value, "PPP") : <span>{t('placeholders.selectDate')}</span>}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={{ before: new Date() }} initialFocus />
                  </PopoverContent>
                </Popover>
              </FormItem>
            )}/>

            <FormField control={form.control} name="min_capacity_kg" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.minCapacity')}</FormLabel>
                <Input type="number" placeholder="Ej: 100" {...field} onChange={field.onChange} value={field.value ?? ''} />
              </FormItem>
            )}/>

            <FormField control={form.control} name="max_price" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.maxBudget')}</FormLabel>
                <Input type="number" placeholder="Ej: 5.5" {...field} onChange={field.onChange} value={field.value ?? ''} />
              </FormItem>
            )}/>

            <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.cargoType')}</FormLabel>
                <Select onValueChange={field.onChange} value={field.value?.toString()}>
                  <FormControl>
                    <SelectTrigger className="w-full"><SelectValue placeholder={t('placeholders.any')} /></SelectTrigger>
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

            <FormField control={form.control} name="airline_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.airline')}</FormLabel>
                <AirlineCombobox
                 airlines={masterData.airlines}
                 onSelect={field.onChange}
                 value={field.value?.toString()}
                 />
              </FormItem>
            )}/>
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