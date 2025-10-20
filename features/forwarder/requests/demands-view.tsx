/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { format, parseISO } from "date-fns";
import { CalendarIcon, XCircle } from "lucide-react";
import { Promotion, IRequest_V2, IUser } from "@/lib/types";
import { getRequestsWithParams } from "@/lib/requests.actions"; 
import { useDebounce } from "@/hooks/use-debounce"; 
import { requestFilterSchema, RequestFilterValues } from "@/lib/schemas";

// Componentes UI
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { RequestCard } from "@/features/exporter/request-card";
import AirportCombobox from "../offers/airport-select-content";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { OfferCreationSidebar } from "../offers/OfferCreationSidebar";


const parseQueryParams = (params: URLSearchParams): RequestFilterValues => {
  console.log("Params:", params);
  
  const filters: any = {};
  if (params.get("origin")) filters.origin_id = Number(params.get("origin"));
  if (params.get("destination")) filters.destination_id = Number(params.get("destination"));
  if (params.get("departure_date")) filters.departure_date = parseISO(params.get("departure_date")!);
  if (params.get("cargo_type_id")) filters.cargo_type_id = Number(params.get("cargo_type_id"));
  return filters;
};

interface DemandsViewProps {
  initialDemands: IRequest_V2[];
  masterData: Promotion;
  user: IUser;
}

export default function DemandsView({ initialDemands, masterData, user }: DemandsViewProps) {
  const t = useTranslations("SearchOffers");
  const searchParams = useSearchParams();
  const initialFilters = useMemo(() => parseQueryParams(searchParams), [searchParams]);
  

  const [filteredDemands, setFilteredDemands] = useState<IRequest_V2[]>(initialDemands);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<IRequest_V2 | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [open, setOpen] = useState(false);

  const handleCreateOffer = (request: IRequest_V2) => {
    setSelectedRequest(request);
    setIsSidebarOpen(true);
  };

  
  const form = useForm<RequestFilterValues>({
    resolver: zodResolver(requestFilterSchema),
    defaultValues: initialFilters,
  });

  const watchedFilters = form.watch();
  const debouncedFilters = useDebounce(watchedFilters, 500);

  useEffect(() => {
    
    if (Object.values(debouncedFilters).every(v => v === undefined || !v)) return;
    fetchFilteredDemands(debouncedFilters);
  }, [JSON.stringify(debouncedFilters)]);
  
  useEffect(() => {
    console.log("Initial demands :", initialDemands);
    
    if (Object.keys(initialFilters).length > 0) {
      fetchFilteredDemands(initialFilters);
      console.log("Initial filters ON IF:", initialFilters);
      
    }
  }, []);

  const fetchFilteredDemands = async (filters: RequestFilterValues) => {
    setIsLoading(true); 
    
    // Prepara los parámetros para la API, formateando la fecha si existe
    const paramsToSend: Record<string, any> = { ...filters };
    if (filters.departure_date) {
      paramsToSend.departure_date = format(filters.departure_date, "yyyy-MM-dd");
    }

    try {
      // Llama a tu server action para obtener los datos
      const result = await getRequestsWithParams(paramsToSend);
      if (result.ok) {
        setFilteredDemands(result.data);
      } else {
        console.error("Error fetching demands:", result.error);
      }
    } catch (error) {
      console.error("Critical error fetching demands:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearFilters = () => {
    form.reset();
    setFilteredDemands(initialDemands);
  };

  return (
    <div className="space-y-8">
      {/* Sección de Filtros */}
      <div className="p-6 border rounded-lg bg-card text-card-foreground">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{t('filtersTitle')}</h2>
            <div className="flex gap-2 items-center">

            <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                <XCircle className="mr-2 h-4 w-4"/>
                {t('clearFilters')}
            </Button>
            <div className="flex items-center justify-between">
              <Button onClick={() => setOpen(true)}>Crear oferta</Button>
              <OfferCreationSidebar open={open} setOpen={setOpen} dataPromotion={masterData} />
            </div>
            </div>
        </div>
        <Form {...form}>
          <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            <FormField control={form.control} name="origin_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.origin')}</FormLabel>
                <AirportCombobox
                  airports={masterData.airports}
                  onSelect={(value) => field.onChange(value ? Number(value) : undefined)}
                  placeholder={t('placeholders.any')}
                  value={String(field.value || '')}
                />
              </FormItem>
            )}/>
            <FormField control={form.control} name="destination_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.destination')}</FormLabel>
                <AirportCombobox
                  airports={masterData.airports}
                  onSelect={(value) => field.onChange(value ? Number(value) : undefined)}
                  placeholder={t('placeholders.any')}
                  value={String(field.value || '')}
                />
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
                    <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={{ before: new Date() }}/>
                  </PopoverContent>
                </Popover>
              </FormItem>
            )}/>
            <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.cargoType')}</FormLabel>
                <Select onValueChange={(value) => field.onChange(value ? Number(value) : undefined)} value={String(field.value || '')}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue placeholder={t('placeholders.any')}/></SelectTrigger></FormControl>
                  <SelectContent>{masterData.cargo_types.map((c) => <SelectItem key={c.cargo_type_id} value={String(c.cargo_type_id)}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </FormItem>
            )}/>
          </form>
        </Form>
      </div>

      {/* Sección de Resultados */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Demandas de Espacio ({filteredDemands?.length})</h2>
        {isLoading ? (
            <div className="text-center py-12 text-muted-foreground"><p>Buscando demandas...</p></div>
        ) : filteredDemands.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredDemands.map((request) => (
              <RequestCard key={request.request_id} request={request} masterData={masterData} onCreateOffer={handleCreateOffer} user={user} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>{t('noResults')}</p>
          </div>
        )}
      </div>
      {selectedRequest && (
        <OfferCreationSidebar
          open={isSidebarOpen}
          setOpen={setIsSidebarOpen}
          dataPromotion={masterData}
          request={selectedRequest}
        />
      )}
    </div>
  );
}
