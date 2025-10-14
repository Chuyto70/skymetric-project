/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable react-hooks/exhaustive-deps */
"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import { CalendarIcon, XCircle } from "lucide-react";

import { Offer, Promotion } from "@/lib/types";
import { getOffersWithParams } from "@/lib/offers.actions";

import { useDebounce } from "@/hooks/use-debounce"; 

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
import { useSearchParams } from "next/navigation";
import { OfferCardSkeleton } from "@/features/forwarder/offers/OfferCardSkeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { RequestCreationSidebar } from "@/features/exporter/request-creation-sidebar";
import { FeaturedOfferCard } from "@/features/forwarder/offers/FeaturedOfferCard";

interface SearchOffersProps {
  initialOffers: Offer[];
  featuredOffers: Offer[]; 
  masterData: Promotion;
}

const parseQueryParams = (params: URLSearchParams): OfferFilterValues => {
  const filters: any = {};
  if (params.get("origin")) filters.origin_id = Number(params.get("origin"));
  if (params.get("destination")) filters.destination_id = Number(params.get("destination"));
  if (params.get("departure_date")) filters.departure_date = parseISO(params.get("departure_date")!);
  if (params.get("cargo")) filters.min_capacity_kg = Number(params.get("cargo"));
  if (params.get("max_price")) filters.max_price = Number(params.get("max_price"));
  if (params.get("cargo_type_id")) filters.cargo_type_id = Number(params.get("cargo_type_id"));
  if (params.get("airline_id")) filters.airline_id = Number(params.get("airline_id"));
  return filters;
};


export function SearchOffers({ initialOffers, masterData, featuredOffers }: SearchOffersProps) {
  const t = useTranslations("SearchOffers");
  const searchParams = useSearchParams(); 
  const initialFilters = useMemo(() => parseQueryParams(searchParams), [searchParams]);

  const [filteredOffers, setFilteredOffers] = useState<Offer[]>(initialOffers);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  const form = useForm<OfferFilterValues>({
    resolver: zodResolver(offerFilterSchema),
    defaultValues: initialFilters,
  });

  const handleRequestClick = (offer: Offer) => {
    setSelectedOffer(offer);
    setIsSidebarOpen(true);
  };

  const watchedFilters = form.watch(); 
  const debouncedFilters = useDebounce(watchedFilters, 500);

  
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
  
  useEffect(() => {
   if (JSON.stringify(debouncedFilters) === JSON.stringify(initialFilters)) return;
   if (Object.values(debouncedFilters).every(v => v === undefined || !v)) return;

   fetchFilteredOffers(debouncedFilters);
 }, [JSON.stringify(debouncedFilters)]);
  useEffect(() => {
    if (Object.keys(initialFilters).length > 0) {
      fetchFilteredOffers(initialFilters);
    }
  }, []);

  return (
    <div className="space-y-8">
      <div className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-primary">{t('filtersTitle')}</h2>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
              <XCircle className="mr-2 h-4 w-4" />
              {t('clearFilters')}
            </Button>
            <Button onClick={() => {
              setIsSidebarOpen(true)
              setSelectedOffer(null)
              }
            }>Nueva Solicitud</Button>
          </div>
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
       <div className="space-y-4">
         <h2 className="text-xl font-semibold">{t('featuredOffersTitle')}</h2>
            {featuredOffers.map((offer) => (
              <FeaturedOfferCard
                key={`featured-${offer.offer_id}`}
                offer={offer}
                airports={masterData.airports}
                airlines={masterData.airlines}
                onRequestClick={handleRequestClick}
              />
            ))}
          </div>
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('resultsTitle')} ({filteredOffers.length})</h2>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"> <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{t('featuredOffersTitle')}</h2>
          </div>
            {Array.from({ length: 8 }).map((_, index) => (
              <OfferCardSkeleton key={index} />
            ))}
          </div>
        ) : filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredOffers.map((offer) => (
              <OfferCard key={offer.offer_id} offer={offer} airlines={masterData.airlines} airports={masterData.airports} cargoTypes={masterData.cargo_types} onRequestClick={handleRequestClick} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground"><p>{t('noResults')}</p></div>
        )}
      </div>
      <RequestCreationSidebar open={isSidebarOpen} setOpen={setIsSidebarOpen} dataPromotion={masterData} offer={selectedOffer} />
    </div>
  );
}