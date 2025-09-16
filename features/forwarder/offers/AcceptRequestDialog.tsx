import { Button } from "@/components/ui/button";
import { DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { acceptRequestForOffer, validateAWB } from "@/lib/offers.actions";
import { IRequest_V2, Offer } from "@/lib/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const acceptSchema = z.object({
    awb: z.string().min(1).max(100)
});

type AcceptFormValues = z.infer<typeof acceptSchema>;

export default function AcceptRequestDialog({ request, offer, setOpen, isOpen }: { request: IRequest_V2; offer: Offer; setOpen: (open: boolean) => void; isOpen: boolean }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [validationLoading, setValidationLoading] = useState(false);
    const [isValidAWB, setIsValidAWB] = useState(false);

    const form = useForm<AcceptFormValues>({
        resolver: zodResolver(acceptSchema),
        defaultValues: {
            awb: offer.temp_awb || ""
        }
    });

    const awbValue = useWatch({ control: form.control, name: 'awb' });

    // Validate on dialog open if temp_awb is present
    useEffect(() => {
        if (isOpen) {
            if (offer.temp_awb && offer.temp_awb.trim().length >= 3) {
                const trimmed = offer.temp_awb.trim();
                form.setValue('awb', trimmed);
                validateAWBInput(true);
            } else {
                setIsValidAWB(false);
                form.clearErrors('awb');
            }
        }
    }, [isOpen, offer.temp_awb]);

    useEffect(() => {
        if (!isOpen) {
            form.clearErrors();
            setIsValidAWB(false);
            setValidationLoading(false);
        }
    }, [isOpen]);

    async function validateAWBInput(isInitial = false) {
        if (!isOpen || !awbValue || awbValue.trim().length < 3) return;
    
        setValidationLoading(true);
        if (!isInitial) {
            form.clearErrors('awb');
        }
    
        try {
            const result = await validateAWB(awbValue.trim());
            if (result.valid) {
                setIsValidAWB(true);
                toast.success('AWB válido.');
                if (!isInitial) {
                    form.clearErrors('awb');
                }
            } else {
                setIsValidAWB(false);
                if (isInitial) {
                    form.setValue('awb', '');
                    toast.error(result.message || 'AWB inválido o ya asociado.');
                } else {
                    form.setError('awb', {
                        type: 'custom',
                        message: result.message || 'AWB ya está asociado a una orden.'
                    });
                    toast.error(result.message || 'AWB inválido o ya asociado.');
                }
            }
        } catch (error: unknown) {
            setIsValidAWB(false);
            if (isInitial) {
                form.setValue('awb', '');
                toast.error('Error en la validación del AWB.');
            } else {
                form.setError('awb', {
                    type: 'custom',
                    message: 'Error al validar el AWB. Intente nuevamente.'
                });
                toast.error('Error en la validación del AWB.');
            }
        } finally {
            setValidationLoading(false);
        }
    }

    const onSubmit = async (data: AcceptFormValues) => {
        if (isValidAWB) {
            const finalAWB = data.awb.trim();
            setIsSubmitting(true);
            try {
                const response = await acceptRequestForOffer(request.request_id, offer.offer_id, finalAWB);
                if (response.ok) {
                    toast.success(`Solicitud de ${request.exporter_id} ha sido aceptada.`);
                    setOpen(false);
                } else {
                    toast.error(`Error al aceptar la solicitud: ${response.error?.message}`);
                }
            } catch (error: unknown) {
                toast.error("Error al aceptar la solicitud.");
            } finally {
                setIsSubmitting(false);
            }
        } else {
            const trimmed = data.awb.trim();
            if (trimmed.length < 3) {
                form.setError('awb', { message: 'El AWB debe tener al menos 3 caracteres.' });
                toast.error('El AWB debe tener al menos 3 caracteres.');
                return;
            }
            await validateAWBInput(false);
            if (!isValidAWB) {
                return;
            }
            // Validation succeeded, update state and let user click again to confirm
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
                                render={({ field, fieldState }) => (
                                    <FormItem>
                                        <FormLabel>AWB Temporal</FormLabel>
                                        <div className="relative">
                                            <Input
                                                placeholder="Ej: 123-1231231-6"
                                                type="text"
                                                {...field}
                                                disabled={isValidAWB}
                                            />
                                            {validationLoading && (
                                                <Loader2 className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
                                            )}
                                        </div>
                                        <FormMessage>{fieldState.error?.message}</FormMessage>
                                    </FormItem>
                                )}
                            />
                              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)} disabled={isSubmitting}>Cancelar</Button>
                <Button
                    type="submit"
                    disabled={isSubmitting || validationLoading || (!isValidAWB && awbValue.trim().length < 3)}
                >
                    {(isSubmitting || validationLoading) && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? "Confirmando..." :
                     validationLoading ? "Validando AWB..." :
                     isValidAWB ? "Confirmar Aceptación" :
                     awbValue.trim().length >= 3 ? "Validar AWB" : "Confirmar Aceptación"
                    }
                </Button>
            </DialogFooter>
                        </form>
                    </Form>
          
           
        </DialogContent>
    );
}