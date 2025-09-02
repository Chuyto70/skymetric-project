"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Offer, Promotion } from "@/lib/types";
import { useRouter } from "next/navigation";
import { createRequestFromOffer } from "@/lib/requests.actions";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface RequestFromOfferFormProps {
  offer: Offer;
  masterData: Promotion
}


export function RequestFromOfferForm({ offer, masterData }: RequestFromOfferFormProps) {
  const router = useRouter();

  const formSchema = z.object({
  capacity_requested: z.number().positive("La capacidad debe ser mayor a 0."),
  product_description: z.string().min(1, "La descripción es requerida."),
  cargo_type_id: z.number().min(1, "Debes seleccionar un tipo de carga."),
  max_cost_usd: z.number().positive("El presupuesto debe ser un número positivo."),
  required_temperature: z.string().optional(),
  volumetric_dimensions: z.string().optional(),
  special_requests: z.string().optional(),
}).refine(data => data.capacity_requested <= parseFloat(offer.capacity_total), {
    message: "La capacidad solicitada no puede exceder la disponible en la oferta.",
    path: ["capacity_requested"],
});

type FormValues = z.infer<typeof formSchema>;

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      capacity_requested: 0,
      product_description: "",
      cargo_type_id: 0,
      max_cost_usd: 0,
      required_temperature: "",
      volumetric_dimensions: "",
      special_requests: "",
    },
  });

  async function onSubmit(values: FormValues) {
    const payload = {
      offer_id: offer.offer_id,
      origin_id: offer.origin_id,
      destination_id: offer.destination_id,
      departure_date: offer.flight_departure_date,
      ...values,
    };
    try {
        
        console.log("✅ Payload para CREAR SOLICITUD DESDE OFERTA:", payload);
        const result = await createRequestFromOffer(payload);
        if (result.ok) {
          toast.success("Solicitud enviada con éxito.");
          router.push('/exporter/requests'); // Redirige al listado de solicitudes
        } else {
          console.log("❌ Error al crear solicitud desde oferta:", result.error);
          toast.error(result.error);
        }
    } catch (error) {
        console.log("❌ Error al crear solicitud desde oferta:", error);
        toast.error("Error al crear solicitud desde oferta.");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 border p-6 rounded-lg">
        <div className="flex items-center gap-4">

          <FormField  control={form.control} name="capacity_requested" render={({ field }) => (
              <FormItem className="flex-1">
                  <FormLabel>Capacidad que deseas solicitar (Kg)</FormLabel>
                  <Input type="number" min={1} placeholder={`Máximo: ${offer.capacity_total} kg`} {...field} 
                    onChange={(e)=> field.onChange(Number(e.target.value))} />
                  <FormMessage />
              </FormItem>
          )}/>

          <FormField control={form.control} name="cargo_type_id" render={({ field }) => (
              <FormItem className="flex-1">
                  <FormLabel>Tipo de Carga</FormLabel>
                  <Select onValueChange={ (value) => field.onChange(Number(value))} 
                  defaultValue={String(field.value || '')}>
                      <FormControl><SelectTrigger className="w-full"><SelectValue placeholder="Selecciona un tipo de carga" /></SelectTrigger></FormControl>
                      <SelectContent>{masterData.cargo_types.map(c => <SelectItem key={c.cargo_type_id} value={String(c.cargo_type_id)}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                  <FormMessage />
              </FormItem>
          )}/>
          <FormField control={form.control} name="max_cost_usd" render={({ field }) => (
            <FormItem className="flex-1">
                <FormLabel>Presupuesto Máximo (USD/kg)</FormLabel>
                <Input type="number" step="0.01" placeholder="Ej: 2.50" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                <FormMessage />
            </FormItem>
        )}/>
        </div>

        
        <FormField control={form.control} name="product_description" render={({ field }) => (
            <FormItem><FormLabel>Descripción de tu Producto</FormLabel><Textarea placeholder="Describe tu producto..." {...field} /><FormMessage /></FormItem>
        )}/>

        <div className="flex gap-4">

          <FormField control={form.control} name="required_temperature" render={({ field }) => (
              <FormItem className="flex-1"><FormLabel>Temperatura Requerida (Opcional)</FormLabel><Input placeholder="Ej: 2-5°C" {...field} /><FormMessage /></FormItem>
          )}/>
          <FormField control={form.control} name="volumetric_dimensions" render={({ field }) => (
              <FormItem className="flex-1"><FormLabel>Dimensiones Volumétricas (Opcional)</FormLabel><Input placeholder="Ej: 120x100x80 cm" {...field} /><FormMessage /></FormItem>
          )}/>
        </div>
        <FormField control={form.control} name="special_requests" render={({ field }) => (
            <FormItem><FormLabel>Requerimientos Especiales (Opcional)</FormLabel><Textarea placeholder="Instrucciones adicionales..." {...field} /><FormMessage /></FormItem>
        )}/>
        <div className="flex justify-end pt-4">
            <Button type="submit" disabled={form.formState.isSubmitting}>Enviar Solicitud</Button>
        </div>
      </form>
    </Form>
  );
}
