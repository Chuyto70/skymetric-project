/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import * as z from "zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { IRequest_V2, Promotion } from "@/lib/types";
import { toast } from "sonner";
import { DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
import { counterOfferSchema, CounterOfferValues } from "@/lib/schemas";
import AirlineCombobox from "@/features/forwarder/offers/airline-select-content";
import AirportCombobox from "@/features/forwarder/offers/airport-select-content";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { cn } from "@/lib/utils";
import { Calendar1, Loader2 } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { createCounterOffer } from "@/lib/offers.actions";
// ====================================================================
// FORMULARIO DE CONTRAOFERTA (Sin cambios)
// ====================================================================

export function CounterOfferForm({
  request,
  masterData,
  setOpen,
}: {
  request: IRequest_V2;
  masterData: Promotion;
  setOpen: (open: boolean) => void;
}) {
  const form = useForm<CounterOfferValues>({
    resolver: zodResolver(counterOfferSchema),
    defaultValues: {
      origin_id: request.origin_id,
      destination_id: request.destination_id,
      cargo_type_id: request.cargo_type_id,
      capacity_unit: "Kg",
      cancellation_conditions: "",
      temp_awb: "",
      cost_per_kg_usd: 0.05,
      capacity_total: 0,
    },
  });

interface FormErrors {
        [key: string]: any;
}

const onError = (errors: FormErrors): void => {
        console.error("Errores de validación:", errors);
        toast.error("Por favor, revisa los campos del formulario.");
};

  async function onSubmit(values: CounterOfferValues) {
    console.log("Valores enviados:", values);
    const payload = {
      ...values,
      flight_departure_date: values.flight_departure_date.toISOString(),
      cargo_arrival_date: values.cargo_arrival_date.toISOString(),
      flight_landing_date: values.flight_landing_date.toISOString(),
    };
   try {
    const result = await createCounterOffer(request.request_id, payload);
    if(result.ok) {
      toast.success("Contraoferta enviada con éxito.");
      setOpen(false);
    }
    else {
        console.log("Error al enviar la contraoferta:", result.error);
        
      toast.error(result.error?.message || "Error al enviar la contraoferta.");
    }
  } catch (error) {
    toast.error("Error al enviar la contraoferta.");
  }

  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, onError)}
        className="space-y-4 max-h-[70vh] overflow-y-auto pr-6"
      >
        <FormField
          control={form.control}
          name="airline_id"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Aerolínea</FormLabel>
              <AirlineCombobox
                airlines={masterData.airlines}
                onSelect={(val) => field.onChange(Number(val))}
                value={field.value?.toString()}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="origin_id"
            render={({ field }) => (
              <FormItem className="flex flex-col relative">
                <FormLabel>Origen</FormLabel>
                <AirportCombobox
                  airports={masterData.airports}
                  onSelect={(val) => field.onChange(Number(val))}
                  value={field.value?.toString()}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="destination_id"
            render={({ field }) => (
              <FormItem className="flex flex-col relative">
                <FormLabel>Destino</FormLabel>
                <AirportCombobox
                  airports={masterData.airports}
                  onSelect={(val) => field.onChange(Number(val))}
                  value={field.value?.toString()}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
         <FormField
            control={form.control}
            name="flight_departure_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Salida (ETD)</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "justify-start text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      <Calendar1 className="mr-2 h-4 w-4" />
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Elige fecha</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
         
          <FormField
            control={form.control}
            name="cargo_arrival_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Arribo Carga</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "justify-start text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      <Calendar1 className="mr-2 h-4 w-4" />
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Elige fecha</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="flight_landing_date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Aterrizaje (ETA)</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "justify-start text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      <Calendar1 className="mr-2 h-4 w-4" />
                      {field.value ? (
                        format(field.value, "PPP")
                      ) : (
                        <span>Elige fecha</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          
        <FormField
        control={form.control}
        name="capacity_total"
        render={({ field }) => (
        <FormItem>
        <FormLabel>Capacidad Total (Kg)</FormLabel>
        <Input
                type="number"
                placeholder="Ej: 1000"
                {...field}
                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
        />
        <FormMessage />
        </FormItem>
        )}
        />
          <FormField
            control={form.control}
            name="cost_per_kg_usd"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Costo (USD/kg)</FormLabel>
                <Input
                  type="number"
                  step="0.01"
                  {...field}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
            control={form.control}
            name="cargo_type_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Carga</FormLabel>
                <Select
                  onValueChange={(val) => field.onChange(Number(val))}
                  defaultValue={field.value?.toString()}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona un tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    {masterData.cargo_types.map((type) => (
                      <SelectItem
                        key={type.cargo_type_id}
                        value={String(type.cargo_type_id)}
                      >
                        {type.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        <FormField
          control={form.control}
          name="temp_awb"
          render={({ field }) => (
            <FormItem>
              <FormLabel>AWB Provisional</FormLabel>
              <Input {...field} />
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="pt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Enviar Contraoferta
          </Button>
        </div>
      </form>
    </Form>
  );
}
