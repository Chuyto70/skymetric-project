import * as z from "zod";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { IRequest_V2 } from "@/lib/types";
import { toast } from "sonner";
import { DialogFooter } from "./ui/dialog";
import { Button } from "./ui/button";
// ====================================================================
// FORMULARIO DE CONTRAOFERTA (Sin cambios)
// ====================================================================
const counterOfferSchema = z.object({
  new_price_per_kg: z.number().positive("El precio debe ser positivo."),
  notes: z.string().optional(),
});
type CounterOfferValues = z.infer<typeof counterOfferSchema>;

export default function CounterOfferForm({ request, setOpen }: { request: IRequest_V2; setOpen: (open: boolean) => void }) {
    const form = useForm<CounterOfferValues>({ resolver: zodResolver(counterOfferSchema) });

    async function onSubmit(values: CounterOfferValues) {
        // ✨ Lógica para enviar la contraoferta
        console.log("Contraoferta enviada:", { requestId: request.request_id, ...values });
        toast.success("Contraoferta enviada correctamente.");
        setOpen(false);
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="new_price_per_kg" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Nueva Tarifa (USD/kg)</FormLabel>
                        <Input type="number" step="0.01" placeholder="Ej: 1.25" {...field} />
                        <FormMessage />
                    </FormItem>
                )}/>
                <FormField control={form.control} name="notes" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Notas Adicionales (Opcional)</FormLabel>
                        <Textarea placeholder="Ej: Tarifa válida para embarque inmediato..." {...field} />
                        <FormMessage />
                    </FormItem>
                )}/>
                <DialogFooter>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting ? "Enviando..." : "Enviar Contraoferta"}
                  </Button>
                </DialogFooter>
            </form>
        </Form>
    );
}