import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { acceptRequestForOffer } from "@/lib/offers.actions";
import { IRequest_V2, Offer } from "@/lib/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const acceptSchema = z.object({
    awb: z.string().min(1).max(100)
});

type AcceptFormValues = z.infer<typeof acceptSchema>;

export default function AcceptRequestDialog({ request, offer, setOpen }: { request: IRequest_V2; offer: Offer; setOpen: (open: boolean) => void }) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const form = useForm<AcceptFormValues>({
        resolver: zodResolver(acceptSchema),
        defaultValues: {
            awb: ""
        }
    });

    const onSubmit = async (data: AcceptFormValues) => {
        setIsSubmitting(true);
        try {
            // Aquí llamarías a tu server action, ej: await acceptRequest(request.request_id, offer.offer_id);
            const response = await acceptRequestForOffer(request.request_id, offer.offer_id, data.awb);
            if (response.ok) {
                toast.success(`Solicitud de ${request.exporter_id} ha sido aceptada.`);
                setOpen(false);
            }else {
                toast.error(`Error al aceptar la solicitud: ${response.error?.message}`);
            }
        } catch (error) {
            toast.error("Error al aceptar la solicitud.");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Confirmar Aceptación</DialogTitle>
                <DialogDescription>
                    Estás a punto de aceptar esta solicitud. Esto podría confirmar una parte o la totalidad de la capacidad de tu oferta. ¿Estás seguro?
                </DialogDescription>
            </DialogHeader>
             <Form {...form}>
                  <div className="text-sm space-y-2">
                <p><strong>Exportador:</strong> {request.exporter_id}</p>
                <p><strong>Capacidad a Confirmar:</strong> {parseFloat(request.capacity_requested).toLocaleString('es-CL')} kg</p>
            </div>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                            <FormField
                                control={form.control}
                                name="awb"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>AWB Temporal</FormLabel>
                                        <Input placeholder="Ej: 123-1231231-6" type="text" {...field} />
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>Cancelar</Button>
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? "Confirmando..." : "Confirmar Aceptación"}
                </Button>
            </DialogFooter>
                        </form>
                    </Form>
          
          
        </DialogContent>
    );
}