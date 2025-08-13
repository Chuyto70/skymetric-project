"use client";

import { useForm } from "react-hook-form";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Promotion, IRequest } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { CalendarIcon, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { RequestCard } from "@/features/exporter/request-card";
import AirportCombobox from "../offers/airport-select-content";
import { MOCK_REQUESTS } from "@/data/mockdata";

// Tipos para las props del componente
interface DemandsViewProps {
  initialDemands: IRequest[];
  masterData: Promotion;
}

// Esquema de validación para los filtros
const filterSchema = z.object({
  origin_id: z.number().optional(),
  destination_id: z.number().optional(),
  flight_departure_date: z.date().optional(),
  cargo_type_id: z.number().optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

export default function DemandsView({ initialDemands, masterData }: DemandsViewProps) {
  const t = useTranslations("SearchOffers"); // Reutilizamos traducciones de la búsqueda
  const [filteredDemands, setFilteredDemands] = useState<IRequest[]>(initialDemands);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
  });

  const filters = form.watch();

  // Lógica de filtrado
  useEffect(() => {
    let demands = [...initialDemands];

    if (filters.origin_id) {
      const originName = masterData.airports.find(a => a.airport_id === filters.origin_id)?.name;
      demands = demands.filter(req => req.origin === originName);
    }
    if (filters.destination_id) {
      const destName = masterData.airports.find(a => a.airport_id === filters.destination_id)?.name;
      demands = demands.filter(req => req.destination === destName);
    }
    if (filters.flight_departure_date) {
      demands = demands.filter(req =>
          new Date(req.arrival).toDateString() === filters.flight_departure_date?.toDateString()
      );
    }
    // NOTA: El filtro por tipo de carga requeriría añadir ese campo a la interfaz de Request.
    // Lo omitimos por ahora para ser consistentes con la interfaz actual.

    setFilteredDemands(demands);
  }, []);

  return (
    <div className="space-y-8">
      {/* Sección de Filtros */}
      <div className="p-6 border rounded-lg bg-card text-card-foreground">
        <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{t('filtersTitle')}</h2>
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
                <AirportCombobox
                  airports={masterData.airports}
                  onSelect={field.onChange}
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
                    onSelect={field.onChange}
                    placeholder={t('placeholders.any')}
                    value={String(field.value || '')}
                 />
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
             <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.cargoType')}</FormLabel>
                <Select onValueChange={field.onChange} value={String(field.value || '')}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue placeholder={t('placeholders.any')} /></SelectTrigger></FormControl>
                  <SelectContent>{masterData.cargo_types.map((c, index) => <SelectItem key={index} value={String(c.cargo_type_id)}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </FormItem>
            )}/>
          </form>
        </Form>
      </div>

      {/* Sección de Resultados */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Demandas de Espacio ({filteredDemands?.length})</h2>
        {MOCK_REQUESTS.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {MOCK_REQUESTS.map((request, index) => (
              <RequestCard key={index} request={request} />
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
