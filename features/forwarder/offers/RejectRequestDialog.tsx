import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { rejectRequestForOffer } from "@/lib/offers.actions";
import { IRequest_V2, Offer } from "@/lib/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const rejectSchema = z.object({
  reason: z.string().min(10, "Por favor, proporciona una razón de al menos 10 caracteres.").max(500),
});
type RejectFormValues = z.infer<typeof rejectSchema>;

export default function RejectRequestDialog({ request, offer, setOpen }: { request: IRequest_V2; offer: Offer; setOpen: (open: boolean) => void }) {
    const form = useForm<RejectFormValues>({ resolver: zodResolver(rejectSchema) });

    async function onSubmit(values: RejectFormValues) {
        try {
            console.log("Rechazando solicitud:", { requestId: request.request_id, reason: values.reason });
            const response = await rejectRequestForOffer(request.request_id, offer.offer_id, values.reason);
            if (response.ok) {
                toast.warning(`Solicitud de ${request.exporter_id} ha sido rechazada.`);
                setOpen(false);
            } else {
                toast.error(response.error?.message);
            }
        } catch (error) {
            toast.error("Error al rechazar la solicitud.");
        }
    }

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Rechazar Solicitud</DialogTitle>
                <DialogDescription>
                    Por favor, indica la razón del rechazo. Esto ayudará al exportador a entender la situación.
                </DialogDescription>
            </DialogHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField control={form.control} name="reason" render={({ field }) => (
                        <FormItem>
                            <FormLabel>Razón del Rechazo</FormLabel>
                            <Textarea placeholder="Ej: Capacidad no disponible, no cumplimos con los requerimientos especiales, etc." {...field} />
                            <FormMessage />
                        </FormItem>
                    )}/>
                    <DialogFooter>
                        <Button variant="outline" type="button" onClick={() => setOpen(false)} disabled={form.formState.isSubmitting}>Cancelar</Button>
                        <Button type="submit" variant="destructive" disabled={form.formState.isSubmitting}>
                            {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {form.formState.isSubmitting ? "Rechazando..." : "Confirmar Rechazo"}
                        </Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
    );
}