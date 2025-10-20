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
import { CalendarIcon, SlidersHorizontal, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Textarea } from "@/components/ui/textarea";
import { es } from "date-fns/locale";
import { RequestCreationSidebar } from "@/features/exporter/request-creation-sidebar";

// Tipos para las props del componente
interface SearchOffersViewProps {
  initialOffers: Offer[];
  masterData: Promotion;
}

// Esquema de validación para los filtros (todos opcionales)
const filterSchema = z.object({
  id_origen: z.number().optional(),
  id_destino: z.number().optional(),
  fecha_vuelo: z.date().optional(),
  peso_solicitado: z.number().positive().optional(),
  presupuesto_max: z.number().positive().optional(),
});

type FilterValues = z.infer<typeof filterSchema>;

export function SearchOffersView({ initialOffers, masterData }: SearchOffersViewProps) {
  const t = useTranslations("SearchOffers");
  const [filteredOffers, setFilteredOffers] = useState<Offer[]>(initialOffers);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);

  const form = useForm<FilterValues>({
    resolver: zodResolver(filterSchema),
  });

  const handleRequestClick = (offer: Offer) => {
    setSelectedOffer(offer);
    setIsSidebarOpen(true);
  };

  const filters = form.watch();

  return (
    <div className="space-y-8">
      {/* Sección de Filtros */}
      <div className="p-6 border rounded-lg bg-card text-card-foreground shadow-sm">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
                <SlidersHorizontal className="h-5 w-5"/>
                {t('filtersTitle')}
            </h2>
            <Button variant="ghost" size="sm" onClick={() => form.reset()}>
                <XCircle className="mr-2 h-4 w-4"/>
                {t('clearFilters')}
            </Button>
        </div>
        <Form {...form}>
          <form className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <FormField control={form.control} name="id_origen" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.origin')}</FormLabel>
                <Select onValueChange={field.onChange} value={String(field.value || '')}>
                  <FormControl><SelectTrigger><SelectValue placeholder={t('placeholders.any')} /></SelectTrigger></FormControl>
                  <SelectContent>{masterData.airports.map(a => <SelectItem key={`origin-${a.airport_id}`} value={String(a.airport_id)}>{a.name}</SelectItem>)}</SelectContent>
                </Select>
              </FormItem>
            )}/>
            <FormField control={form.control} name="id_destino" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.destination')}</FormLabel>
                <Select onValueChange={field.onChange} value={String(field.value || '')}>
                  <FormControl><SelectTrigger><SelectValue placeholder={t('placeholders.any')} /></SelectTrigger></FormControl>
                  <SelectContent>{masterData.airports.map(a => <SelectItem key={`dest-${a.airport_id}`} value={String(a.airport_id)}>{a.name}</SelectItem>)}</SelectContent>
                </Select>
              </FormItem>
            )}/>
            <FormField control={form.control} name="fecha_vuelo" render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>{t('fields.date')}</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, "PPP", { locale: es }) : <span>{t('placeholders.selectDate')}</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent>
                </Popover>
              </FormItem>
            )}/>
            <FormField control={form.control} name="peso_solicitado" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.weight')}</FormLabel>
                <Input type="number" placeholder="Ej: 5000" {...field} value={field.value ?? ''} />
              </FormItem>
            )}/>
            <FormField control={form.control} name="presupuesto_max" render={({ field }) => (
              <FormItem>
                <FormLabel>{t('fields.maxBudget')}</FormLabel>
                <Input type="number" placeholder="Ej: 2.50" step="0.01" {...field} value={field.value ?? ''} />
              </FormItem>
            )}/>
            {/* Campos adicionales que no filtran pero se enviarían al crear una solicitud */}
            <div className="md:col-span-2 lg:col-span-3 xl:col-span-5 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t mt-4">
                <FormItem>
                    <FormLabel>{t('fields.productDescription')}</FormLabel>
                    <Textarea placeholder="Ej: Arándanos frescos, Cajas de 5kg..."/>
                </FormItem>
                 <FormItem>
                    <FormLabel>{t('fields.specialRequirements')}</FormLabel>
                    <Textarea placeholder="Ej: Carga necesita mantenerse a 5°C..."/>
                </FormItem>
            </div>
          </form>
        </Form>
      </div>

      {/* Sección de Resultados */}
      <div>
        <h2 className="text-xl font-semibold mb-4">{t('resultsTitle')} ({filteredOffers.length})</h2>
        {filteredOffers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredOffers.map((offer) => (
              <OfferCard key={offer.offer_id} offer={offer} airlines={masterData.airlines} airports={masterData.airports} cargoTypes={masterData.cargo_types} onRequestClick={handleRequestClick} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-muted-foreground bg-slate-50 rounded-lg">
            <p className="font-semibold">{t('noResults')}</p>
            <p className="text-sm">Intenta ajustar tus filtros o publicar una solicitud.</p>
          </div>
        )}
      </div>
      <RequestCreationSidebar open={isSidebarOpen} setOpen={setIsSidebarOpen} dataPromotion={masterData} offer={selectedOffer} />
    </div>
  );
}
