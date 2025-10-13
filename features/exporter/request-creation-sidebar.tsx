"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, LoaderIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Offer, Promotion, CreateRequest } from "@/lib/types";
import { createRequest, createRequestFromOffer } from "@/lib/requests.actions";
import { requestSchema, RequestValues } from "@/lib/schemas";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { es } from 'date-fns/locale';
import AirportCombobox from "@/features/forwarder/offers/airport-select-content";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type RequestCreationSidebarProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  dataPromotion: Promotion;
  offer?: Offer | null;
};

export function RequestCreationSidebar({ open, setOpen, dataPromotion, offer }: RequestCreationSidebarProps) {
  const [loading, setLoading] = useState(false);
  const t = useTranslations("RequestForm");

  const isFromOffer = !!offer;

  const form = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
    mode: "onChange",
  });

  useEffect(() => {
    if (isFromOffer && offer) {
      form.reset({
        origin_id: offer.origin_id,
        destination_id: offer.destination_id,
        cargo_type_id: offer.cargo_type_id,
        departure_date: new Date(offer.flight_departure_date),
        capacity_requested: undefined,
        product_description: "",
        required_temperature: "",
        volumetric_dimensions: "",
        max_cost_usd: undefined,
        special_requests: "",
      });
    } else {
      form.reset({
        origin_id: dataPromotion.airports[0]?.airport_id,
        destination_id: dataPromotion.airports[0]?.airport_id,
        cargo_type_id: dataPromotion.cargo_types[0]?.cargo_type_id,
        departure_date: new Date(),
        capacity_requested: 1,
        product_description: "",
        required_temperature: "",
        volumetric_dimensions: "",
        max_cost_usd: 0.01,
        special_requests: "",
      });
    }
  }, [isFromOffer, offer, form, dataPromotion]);

  async function onSubmit(values: RequestValues) {
    setLoading(true);
    try {
      let result;
      if (isFromOffer && offer) {
        const payload = {
          offer_id: offer.offer_id,
          origin_id: offer.origin_id,
          destination_id: offer.destination_id,
          departure_date: offer.flight_departure_date,
          capacity_requested: values.capacity_requested,
          product_description: values.product_description,
          cargo_type_id: values.cargo_type_id,
          max_cost_usd: values.max_cost_usd,
          required_temperature: values.required_temperature,
          volumetric_dimensions: values.volumetric_dimensions,
          special_requests: values.special_requests,
        };
        result = await createRequestFromOffer(payload);
      } else {
        const destinationAirport = dataPromotion.airports.find(a => a.airport_id === values.destination_id);
        const payload: CreateRequest = {
            origin_id: values.origin_id,
            destination_id: values.destination_id,
            destination_city: destinationAirport ? destinationAirport.city_id : 1,
            departure_date: values.departure_date.toISOString().replace("Z", ""),
            capacity_requested: values.capacity_requested,
            cargo_type_id: values.cargo_type_id,
            product_description: values.product_description,
            required_temperature: values.required_temperature,
            volumetric_dimensions: values.volumetric_dimensions || "",
            max_cost_usd: values.max_cost_usd,
            special_requests: values.special_requests,
        }
        result = await createRequest(payload);
      }

      if (result.ok) {
        toast.success("Solicitud creada con éxito");
        setOpen(false);
      } else {
        toast.error(result.error?.message || "Error al crear la solicitud");
      }
    } catch (error) {
      console.log("Error al crear la solicitud", error);
      toast.error("Error al crear la solicitud");
    } finally {
      setLoading(false);
    }
  }

  const originName = isFromOffer && offer ? dataPromotion.airports.find(a => a.airport_id === offer.origin_id)?.name : '';
  const destinationName = isFromOffer && offer ? dataPromotion.airports.find(a => a.airport_id === offer.destination_id)?.name : '';
  const cargoTypeName = isFromOffer && offer ? dataPromotion.cargo_types.find(c => c.cargo_type_id === offer.cargo_type_id)?.name : '';

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="w-full md:w-3/4 lg:w-1/2 xl:w-1/3 overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isFromOffer ? "Crear Solicitud Personalizada" : "Crear Solicitud Pública"}</SheetTitle>
          <SheetDescription>
            {isFromOffer && offer ? `Creando solicitud basada en la oferta ${offer.offer_id}` : "Crea una solicitud que será visible para todos los forwarders."}
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-6 py-4 p-6">
            {isFromOffer && offer ? (
              <>
                <FormItem>
                  <FormLabel>{t('origin')}</FormLabel>
                  <Input value={originName} disabled />
                </FormItem>
                <FormItem>
                  <FormLabel>{t('destination')}</FormLabel>
                  <Input value={destinationName} disabled />
                </FormItem>
              </>
            ) : (
              <>
                <FormField name="origin_id" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('origin')}</FormLabel>
                        <AirportCombobox
                          airports={dataPromotion.airports}
                          value={String(field.value)}
                          onSelect={(id) => field.onChange(Number(id))}
                          placeholder={t('selectOrigin')}
                        />
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField name="destination_id" control={form.control} render={({ field }) => (
                    <FormItem>
                        <FormLabel>{t('destination')}</FormLabel>
                        <AirportCombobox
                          airports={dataPromotion.airports}
                          value={String(field.value)}
                          onSelect={(id) => field.onChange(Number(id))}
                          placeholder={t('selectDestination')}
                        />
                        <FormMessage />
                    </FormItem>
                )}/>
              </>
            )}

            <FormField
              control={form.control}
              name="departure_date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>{t('departureDate')}</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")} disabled={isFromOffer}>
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? format(field.value, "PPP", { locale: es }) : <span>Elige una fecha</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        locale={es}
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={{ before: new Date() }}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('cargoType')}</FormLabel>
                  {isFromOffer ? (
                    <Input value={cargoTypeName} disabled />
                  ) : (
                    <Select onValueChange={value => field.onChange(Number(value))} value={String(field.value)}>
                        <FormControl className="w-full"><SelectTrigger><SelectValue placeholder={t('selectCargoType')}/></SelectTrigger></FormControl>
                        <SelectContent>
                            {dataPromotion.cargo_types.map(type =>
                                <SelectItem key={type.cargo_type_id} value={String(type.cargo_type_id)}>{type.name}</SelectItem>
                            )}
                        </SelectContent>
                    </Select>
                  )}
                  <FormMessage />
                </FormItem>
            )}/>

            <FormField
              control={form.control}
              name="capacity_requested"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('capacityRequested')}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      min={1}
                      placeholder={isFromOffer && offer ? `Máximo: ${offer.capacity_total} kg` : ''}
                      onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
              <FormField
              name="max_cost_usd"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('maxCostUsd')}</FormLabel>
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

            <FormField
              control={form.control}
              name="product_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('productDescription')}</FormLabel>
                  <FormControl>
                    <Textarea placeholder="..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="volumetric_dimensions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('volumetricDimensions')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="required_temperature"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('requiredTemperature')}</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="special_requests"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('specialRequests')}</FormLabel>
                  <FormControl>
                    <Textarea placeholder="..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="flex justify-end">
                <Button type="submit" disabled={loading}>
                  {
                    loading ?
                    <LoaderIcon className="mr-2" /> :
                    t('submit')
                  }
                </Button>
            </div>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}