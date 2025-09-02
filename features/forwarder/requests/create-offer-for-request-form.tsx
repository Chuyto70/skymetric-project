/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IRequest_V2, Promotion } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import { offerForRequestSchema, OfferForRequestValues } from "@/lib/schemas";
import AirlineCombobox from "../offers/airline-select-content";
import { createOfferForRequest } from "@/lib/offers.actions";
import { toast } from "sonner";

interface FormProps {
  request: IRequest_V2;
  masterData: Promotion;
}

export function CreateOfferForRequestForm({ request, masterData }: FormProps) {
  const router = useRouter();
  const form = useForm<OfferForRequestValues>({
    resolver: zodResolver(offerForRequestSchema),
    defaultValues: {
        capacity_total: parseFloat(request.capacity_requested),
        capacity_unit: "Kg",
        cancellation_conditions: "",
        temp_awb: "",
    },
  });

  const capacityUnit = form.watch("capacity_unit");

  async function onSubmit(values: OfferForRequestValues) {
    const payload = {
      ...values,
      origin_id: request.origin_id,
      destination_id: request.destination_id,
      cargo_type_id: request.cargo_type_id,
      flight_departure_date: values.flight_departure_date.toISOString(),
      cargo_arrival_date: values.cargo_arrival_date.toISOString(),
      flight_landing_date: values.flight_landing_date.toISOString(),
    };
    try {
        
        const result = await createOfferForRequest(payload, request.request_id);
        // Reedirigimos al usuario a la página de ofertas
        if (result.ok) {
            toast.success("Oferta creada!");
            router.push('/forwarder/offers');
        } else {
            console.log("Error al crear la oferta:", result.error);
            
            toast.error(result.error?.message.detail || "Error al crear la oferta");
        }
    } catch (error) {
        console.log("Error al crear la oferta:", error);
        toast.error(
          (typeof error === "object" && error !== null && "message" in error && typeof (error as any).message === "object" && "detail" in (error as any).message)
            ? (error as any).message.detail
            : "Error al crear la oferta"
        );
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 border p-6 rounded-lg bg-card">
        <FormField control={form.control} name="airline_id" render={({ field }) => (
            <FormItem>
                <FormLabel>Aerolínea</FormLabel>
                <AirlineCombobox
                    airlines={masterData.airlines}
                    onSelect={ (value) => field.onChange(Number(value))}
                    value={field.value?.toString()}
                />
                <FormMessage />
            </FormItem>
        )}/>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField control={form.control} name="flight_departure_date" render={({ field }) => (
              <FormItem className="flex flex-col"><FormLabel>Fecha de Salida (ETD)</FormLabel><Popover><PopoverTrigger asChild>
                <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Elige fecha</span>}
                </Button>
              </PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>
            )}/>
            <FormField control={form.control} name="cargo_arrival_date" render={({ field }) => (
              <FormItem className="flex flex-col"><FormLabel>Arribo de Carga</FormLabel><Popover><PopoverTrigger asChild>
                <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Elige fecha</span>}
                </Button>
              </PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>
            )}/>
            <FormField control={form.control} name="flight_landing_date" render={({ field }) => (
              <FormItem className="flex flex-col"><FormLabel>Aterrizaje (ETA)</FormLabel><Popover><PopoverTrigger asChild>
                <Button variant={"outline"} className={cn("justify-start text-left font-normal", !field.value && "text-muted-foreground")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "PPP") : <span>Elige fecha</span>}
                </Button>
              </PopoverTrigger><PopoverContent className="w-auto p-0"><Calendar mode="single" selected={field.value} onSelect={field.onChange} /></PopoverContent></Popover><FormMessage /></FormItem>
            )}/>
        </div>
        
        <Separator/>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField control={form.control} name="capacity_unit" render={({ field }) => (
                <FormItem><FormLabel>Unidad de Medida</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl><SelectTrigger className="w-full"><SelectValue/></SelectTrigger></FormControl>
                    <SelectContent>
                        <SelectItem value="Kg">Kilos</SelectItem>
                        <SelectItem value="Pallet">Pallets</SelectItem>
                        <SelectItem value="PMC">PMC</SelectItem>
                    </SelectContent>
                </Select><FormMessage /></FormItem>
            )}/>
            <FormField 
                name="capacity_total" 
                control={form.control} 
                render={({ field }) => (
                <FormItem><FormLabel>Capacidad Total</FormLabel>
                <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                <FormMessage />
                </FormItem>
            )}/>

              <FormField name="cost_per_kg_usd" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Costo por Kilo (USD)</FormLabel><Input type="number" step="0.01" {...field} onChange={(e) => field.onChange(Number(e.target.value))} /><FormMessage /></FormItem>
            )}/>
           
        </div>

        <div>
             {capacityUnit !== 'Kg' && (
                 <FormField name="unit_to_kg" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Equivalencia en Kilos</FormLabel>
                    <Input type="number" placeholder="Ej: 1 pallet = 700kg" {...field} /><FormMessage /></FormItem>
                )}/>
            )}
        </div>

        <div className="">
          
            <FormField name="temp_awb" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>AWB Provisional</FormLabel><Input {...field} /><FormMessage /></FormItem>
            )}/>
        </div>

        <FormField name="cancellation_conditions" control={form.control} render={({ field }) => (
            <FormItem><FormLabel>Condiciones de Cancelación (Opcional)</FormLabel>
            <Textarea placeholder="Describe las condiciones..." {...field} /><FormMessage /></FormItem>
        )}/>
        
        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={form.formState.isSubmitting}>Enviar Oferta</Button>
        </div>
      </form>
    </Form>
  );
}
