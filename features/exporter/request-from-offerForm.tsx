"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Offer } from "@/lib/types";
import { useRouter } from "next/navigation";
import { createRequestFromOffer } from "@/lib/requests.actions";
import { toast } from "sonner";

interface RequestFromOfferFormProps {
  offer: Offer;
}


export function RequestFromOfferForm({ offer }: RequestFromOfferFormProps) {
  const router = useRouter();

  const formSchema = z.object({
  capacity_requested: z.number().positive("La capacidad debe ser mayor a 0."),
  product_description: z.string().min(1, "La descripción es requerida."),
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
      required_temperature: "",
      volumetric_dimensions: "",
      special_requests: "",
    },
  });

  async function onSubmit(values: FormValues) {
    const payload = {
      offer_id: offer.offer_id,
      ...values,
    };
    try {
        
        console.log("✅ Payload para CREAR SOLICITUD DESDE OFERTA:", payload);
        await createRequestFromOffer(payload);
        router.push('/exporter/requests'); // Redirige al listado de solicitudes
    } catch (error) {
        console.log("❌ Error al crear solicitud desde oferta:", error);
        toast.error("Error al crear solicitud desde oferta.");
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 border p-6 rounded-lg">
        <FormField control={form.control} name="capacity_requested" render={({ field }) => (
            <FormItem>
                <FormLabel>Capacidad que deseas solicitar (Kg)</FormLabel>
                <Input type="number" min={1} placeholder={`Máximo: ${offer.capacity_total} kg`} {...field} 
                  onChange={(e)=> field.onChange(Number(e.target.value))} />
                <FormMessage />
            </FormItem>
        )}/>
        <FormField control={form.control} name="product_description" render={({ field }) => (
            <FormItem><FormLabel>Descripción de tu Producto</FormLabel><Textarea placeholder="Describe tu producto..." {...field} /><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="required_temperature" render={({ field }) => (
            <FormItem><FormLabel>Temperatura Requerida (Opcional)</FormLabel><Input placeholder="Ej: 2-5°C" {...field} /><FormMessage /></FormItem>
        )}/>
        <FormField control={form.control} name="volumetric_dimensions" render={({ field }) => (
            <FormItem><FormLabel>Dimensiones Volumétricas (Opcional)</FormLabel><Input placeholder="Ej: 120x100x80 cm" {...field} /><FormMessage /></FormItem>
        )}/>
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
