"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CreateRequest, ExporterRequest, IRequest_V2, Promotion } from "@/lib/types";
import { es } from "date-fns/locale";
import { Separator } from "@/components/ui/separator";
import { useRouter } from "next/navigation";
import AirportCombobox from "../forwarder/offers/airport-select-content";
import { DateInput } from "@/components/date-input";
import { DateTimePicker } from "@/components/date-time-picker";
import { createRequest, updateRequest } from "@/lib/requests.actions";
import { toast } from "sonner";
import { useState } from "react";

// --- PROPS Y ESQUEMA ---

interface RequestFormProps {
  masterData: Promotion;
  initialData?: IRequest_V2 | null; // Si se provee, el form está en modo "editar"
}

// Esquema de Zod que coincide con el payload del backend
const formSchema = z.object({
  origin_id: z.number().min(1, "Este campo es requerido."),
  destination_id: z.number().min(1, "Este campo es requerido."),
  departure_date: z.date({ error: "Debe seleccionar una fecha." }),
  capacity_requested: z.number().positive("Debe ser un número positivo."),
  cargo_type_id: z.number().min(1, "Debe seleccionar un tipo de carga."),
  product_description: z.string().min(1, "La descripción es requerida."),
  required_temperature: z.string().optional(),
  volumetric_dimensions: z.string().optional(),
  max_cost_usd: z.number().positive().optional(),
  special_requests: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

// --- COMPONENTE DEL FORMULARIO ---

export function RequestForm({ masterData, initialData }: RequestFormProps) {
  const [loading, setLoading] = useState(false)

  const t = useTranslations();
  const router = useRouter();
  const isEditMode = !!initialData;
  console.log("isEditMode:", isEditMode);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: isEditMode
      ? {
          origin_id: initialData.origin_id,
          destination_id: initialData.destination_id,
          departure_date: new Date(initialData.departure_date),
          capacity_requested: Number(initialData.capacity_requested),
          cargo_type_id: initialData.cargo_type_id,
          product_description: initialData.product_description,
          required_temperature: initialData.required_temperature || "",
          volumetric_dimensions: initialData.volumetric_dimensions || "",
          max_cost_usd: Number(initialData.max_cost_usd),
          special_requests: initialData.special_requests || "",
        }
      : {
            origin_id: undefined,
            destination_id: undefined,
            departure_date: new Date(),
            capacity_requested: 0,
            cargo_type_id: undefined,
            product_description: "",
            required_temperature: "",
            volumetric_dimensions: "",
            max_cost_usd: undefined,
            special_requests: "",
        },
  });

  async function onSubmit(values: FormValues) {
    const payload: CreateRequest = {
      capacity_requested: values.capacity_requested,
      cargo_type_id: values.cargo_type_id,
      destination_id: values.destination_id,
      max_cost_usd: values.max_cost_usd,
      origin_id: values.origin_id,
      product_description: values.product_description,
      required_temperature: values.required_temperature,
      special_requests: values.special_requests,
      volumetric_dimensions: values.volumetric_dimensions || "",
      departure_date: values.departure_date.toISOString().replace("Z", ""),
      // El backend espera destination_city, lo mapeamos desde el ID
      destination_city:
        masterData.airports.find((a) => a.airport_id === values.destination_id)
          ?.city_id || 1,
    };

    try {
      setLoading(true);
      if (isEditMode) {
        // Lógica para llamar a la API de UPDATE
        const response = await updateRequest(initialData.request_id, payload);
        if(response.ok) {
          toast.success("Solicitud actualizada con éxito");
          router.push("/exporter/requests"); 
        } else {
          console.log("Error updating request:", response.error);
          
          toast.error("Error al actualizar la solicitud");
        }
      } else {
        
        // Lógica para llamar a la API de CREATE
        const response = await createRequest(payload);
        if(response.ok) {
          toast.success("Solicitud creada con éxito");
          router.push("/exporter/requests"); 
        } else {
          console.log("Error creating request:", response.error);
          
          toast.error("Error al crear la solicitud");
        }
      }
      
    } catch (error) {
      console.log("error", error);
      toast.error("Error al crear la solicitud");
    }finally{
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-6 mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="origin_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Origen</FormLabel>
                <AirportCombobox
                 onSelect={(id) => field.onChange(Number(id))}
                  airports={masterData.airports}
                  placeholder="Selecciona un origen"
                  value={String(field.value || "")}
                />
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="destination_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Destino</FormLabel>
                <AirportCombobox
                  onSelect={(id) => field.onChange(Number(id))}
                  airports={masterData.airports}
                  placeholder="Selecciona un destino"
                  value={String(field.value || "")}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
        <FormField
          control={form.control}
          name="departure_date"
          render={({ field }) => (
             <DateTimePicker
                field={field}
                label="Fecha de Salida Deseada"
              />
          )}
        />
         <FormField
            control={form.control}
            name="max_cost_usd"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Presupuesto Máximo (USD/kg)</FormLabel>
                <Input
                  type="number"
                  step="0.01"
                  min={0}
                  placeholder="Ej: 2.50"
                  {...field}
                  onChange={(e) => {
                    field.onChange(Number(e.target.value));
                  }}
                />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="capacity_requested"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Peso Requerido (Kg)</FormLabel>
                <Input type="number" min={0} placeholder="Ej: 5000" {...field} onChange={(e) => {
              field.onChange(Number(e.target.value));
            }}
  />
                <FormMessage className="h-10" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="cargo_type_id"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo de Carga</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number(value))}
                  defaultValue={String(field.value || "")}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona un tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {masterData.cargo_types.map((c) => (
                      <SelectItem
                        key={c.cargo_type_id}
                        value={String(c.cargo_type_id)}
                      >
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="product_description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descripción del Producto</FormLabel>
              <Textarea
                placeholder="Describe tu producto, ej: Cajas de arándanos frescos, pallets de 100x120cm..."
                {...field}
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <Separator />
        <h3 className="text-lg font-medium text-muted-foreground">
          Detalles Opcionales
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="required_temperature"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Temperatura Requerida</FormLabel>
                <Input placeholder="Ej: 2-5°C" {...field} />
                <FormMessage />
              </FormItem>
            )}
          />
         
          <FormField control={form.control} name="volumetric_dimensions" render={({ field }) => (
                <FormItem className=""><FormLabel>Dimensiones Volumétricas</FormLabel><Input placeholder="Ej: 120x100x80 cm" {...field} /><FormMessage /></FormItem>
            )}/>
        </div>
        <FormField
          control={form.control}
          name="special_requests"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Requerimientos Especiales</FormLabel>
              <Textarea
                placeholder="Cualquier instrucción adicional para el forwarder..."
                {...field}
              />
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={form.formState.isSubmitting || loading} className="disabled:opacity-50">
            {isEditMode ? "Guardar Cambios" : "Publicar Solicitud"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
