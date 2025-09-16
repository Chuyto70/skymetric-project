/* eslint-disable @typescript-eslint/no-unused-vars */
"use client"
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Check,
  Handshake,
  Scale,
  Tag,
  X,
  Thermometer,
  Box,
  DollarSign,
  Info,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { IRequest_V2, Promotion } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CounterOfferForm } from "./CounterOfferForm";

// ✨ NUEVO: Componente auxiliar para mostrar detalles
function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start text-sm">
      <Icon className="h-4 w-4 text-muted-foreground mr-2 mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold text-foreground">{label}</p>
        <p className="text-muted-foreground">{value}</p>
      </div>
    </div>
  );
}

// ====================================================================
// ✨ MEJORA: Tarjeta de Solicitud Recibida rediseñada
// ====================================================================
export default function ReceivedRequestCard({
  request,
  masterData,
}: {
  request: IRequest_V2;
  masterData: Promotion;
}) {
  const [openCounterOffer, setOpenCounterOffer] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState<"accept" | "reject" | null>(
    null
  );

  // ✨ MEJORA: Lógica de Aceptar/Rechazar preparada
  const handleAccept = async () => {
    setIsSubmitting("accept");
    try {
      // Aquí llamarías a tu server action, ej: await acceptRequest(request.request_id);
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simula llamada a API
      toast.success(`Solicitud de ${request.exporter_id} aceptada.`);
    } catch (error) {
      toast.error("Error al aceptar la solicitud.");
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleReject = async () => {
    setIsSubmitting("reject");
    try {
      // Aquí llamarías a tu server action, ej: await rejectRequest(request.request_id);
      await new Promise((resolve) => setTimeout(resolve, 1000)); // Simula llamada a API
      toast.warning(`Solicitud de ${request.exporter_id} rechazada.`);
    } catch (error) {
      toast.error("Error al rechazar la solicitud.");
    } finally {
      setIsSubmitting(null);
    }
  };

  // Mapeo de datos para mostrar
  const cargoTypeName = masterData.cargo_types.find(
    (c) => c.cargo_type_id === request.cargo_type_id
  )?.name;
  const maxCost = request.max_cost_usd
    ? parseFloat(request.max_cost_usd)
    : null;

  return (
    <>
    
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{request.product_description}</CardTitle>
        <CardDescription>Solicitud de: {request.exporter_id}</CardDescription> 
                 
      </CardHeader>
                 
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <DetailItem
            icon={Scale}
            label="Capacidad Solicitada"
            value={`${parseFloat(request.capacity_requested).toLocaleString(
              "es-CL"
            )} kg`}
          />
          <DetailItem
            icon={Tag}
            label="Tipo de Carga"
            value={cargoTypeName || "No especificado"}
          />
          {maxCost && (
            <DetailItem
              icon={DollarSign}
              label="Presupuesto Máx."
              value={`$${maxCost.toFixed(2)} / kg`}
            />
          )}
          <DetailItem
            icon={Thermometer}
            label="Temperatura"
            value={request.required_temperature || "No especificada"}
          />
          <DetailItem
            icon={Box}
            label="Dimensiones"
            value={request.volumetric_dimensions || "No especificadas"}
          />
        </div>
        {request.special_requests && (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>Requerimientos Especiales</AlertTitle>
            <AlertDescription>{request.special_requests}</AlertDescription>
          </Alert>
        )}
      </CardContent>
                 
      <CardFooter className="flex justify-end gap-2">
                       
        <Button
          variant="outline"
          size="sm"
          onClick={handleReject}
          disabled={!!isSubmitting}
        >
          {isSubmitting === "reject" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <X className="mr-2 h-4 w-4" />
          )}
          {isSubmitting === "reject" ? "Rechazando..." : "Rechazar"}
        </Button>
                       
         <Button onClick={() => setOpenCounterOffer(true)} variant="secondary" size="sm" disabled={!!isSubmitting}>
              <Handshake className="mr-2 h-4 w-4" />
              Contraoferta
            </Button>
       
        <Button size="sm" onClick={handleAccept} disabled={!!isSubmitting}>
          {isSubmitting === "accept" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Check className="mr-2 h-4 w-4" />
          )}
          {isSubmitting === "accept" ? "Aceptando..." : "Aceptar"}
        </Button>
                   
      </CardFooter>
             
    </Card>
    
          <Dialog open={openCounterOffer} onOpenChange={setOpenCounterOffer}>
                             
                             
          <DialogContent>
                                   
            <DialogHeader>
                                         
              <DialogTitle>Realizar Contraoferta</DialogTitle>                 
                       
              <DialogDescription>
                Proponle nuevas condiciones al exportador para esta solicitud.            zzz                
              </DialogDescription>
                                     
            </DialogHeader>
                                   
            <CounterOfferForm request={request} setOpen={setOpenCounterOffer} masterData={masterData} />
                               
          </DialogContent>
                         
        </Dialog>       
    </>
  );
}
