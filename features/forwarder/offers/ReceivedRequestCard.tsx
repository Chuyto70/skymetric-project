import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { IRequest_V2, Offer, Promotion } from "@/lib/types";
import {
  Calendar,
  Check,
  DollarSign,
  Handshake,
  Info,
  MapPin,
  Scale,
  Tag,
  Thermometer,
  Truck,
  X,
} from "lucide-react";
import { useState } from "react";
import RejectRequestDialog from "./RejectRequestDialog";
import AcceptRequestDialog from "./AcceptRequestDialog";
import { CounterOfferForm } from "@/components/CounterOfferForm";

export default function ReceivedRequestCard({
  request,
  offer,
  masterData,
}: {
  request: IRequest_V2;
  offer: Offer;
  masterData: Promotion;
}) {
  const [openAccept, setOpenAccept] = useState(false);
  const [openReject, setOpenReject] = useState(false);
  const [openCounterOffer, setOpenCounterOffer] = useState(false);

  // --- PROCESAMIENTO DE DATOS ---
  const capacityRequestedKg = parseFloat(request.capacity_requested);
  const maxCostUsd = parseFloat(request.max_cost_usd);
  const departureDate = new Date(request.departure_date);
  const createdDate = new Date(request.created_date);
  const updatedDate = new Date(request.updated_at);

  const originAirport = masterData.airports.find(a => a.airport_id === request.origin_id);
  const destinationAirport = masterData.airports.find(a => a.airport_id === request.destination_id);
  const cargoType = masterData.cargo_types.find(c => c.cargo_type_id === request.cargo_type_id);

  const handleAccept = (id: string) => {
    // Lógica para aceptar la solicitud
  };

  const handleReject = async (id: string | number) => {
    // Lógica para rechazar la solicitud
    alert(`Rechazando solicitud ${id} para la oferta ${offer.offer_id}`);
    //await rejectRequestForOffer(id, offer.offer_id);
  };

  return (
    <Card className="overflow-hidden">
      <CardHeader className="">
        <div className="flex justify-between items-start">
          <div>
            {/* NOTA: En una app real, aquí podrías buscar y mostrar el nombre del exportador. */}
            <CardTitle className="text-lg mb-1">
              Solicitud de: {request.exporter_id}
            </CardTitle>
            <CardDescription>
              ID de Solicitud: {request.request_id}
            </CardDescription>
          </div>
          {/* Mostramos el estado actual de la solicitud si está definido */}
          {request.status_request && (
            <Badge variant="outline">
              {request.status_request.status_name}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 text-sm">
        {/* --- INFORMACIÓN LOGÍSTICA --- */}
        <div className="space-y-1">
          <p className="text-muted-foreground flex items-center gap-2">
            <Scale className="h-4 w-4" /> Capacidad Solicitada
          </p>
          <p className="font-semibold text-base">
            {capacityRequestedKg.toLocaleString("es-CL")} kg
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground flex items-center gap-2">
            <DollarSign className="h-4 w-4" /> Tarifa Objetivo
          </p>
          <p className="font-semibold text-base">
            {maxCostUsd.toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })}{" "}
            / kg
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Fecha de Salida
          </p>
          <p className="font-semibold text-base">
            {departureDate.toLocaleDateString("es-ES", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground flex items-center gap-2">
            <MapPin className="h-4 w-4" /> Ruta
          </p>
          <p className="font-semibold text-base">
            {originAirport?.iata_code || 'N/A'} → {destinationAirport?.iata_code || 'N/A'}
          </p>
        </div>

        {/* --- DETALLES DEL PRODUCTO --- */}
        <div className="space-y-1 lg:col-span-2">
          <p className="text-muted-foreground flex items-center gap-2">
            <Tag className="h-4 w-4" /> Descripción Producto
          </p>
          <p className="font-semibold">{request.product_description}</p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground flex items-center gap-2">
            <Truck className="h-4 w-4" /> Tipo de Carga
          </p>
          <p className="font-semibold text-base">
            {cargoType?.name || 'N/A'}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground flex items-center gap-2">
            <Calendar className="h-4 w-4" /> Fecha de Creación
          </p>
          <p className="font-semibold text-base">
            {createdDate.toLocaleDateString("es-ES", {
              year: "numeric",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>

        {/* --- CONDICIONES ESPECIALES (se muestran solo si existen) --- */}
        {request.volumetric_dimensions && (
          <div className="space-y-1">
            <p className="text-muted-foreground flex items-center gap-2">
              <Scale className="h-4 w-4" /> Dimensiones Volumétricas
            </p>
            <p className="font-semibold">{request.volumetric_dimensions}</p>
          </div>
        )}
        {request.required_temperature && (
          <div className="space-y-1">
            <p className="text-muted-foreground flex items-center gap-2">
              <Thermometer className="h-4 w-4" /> Temperatura
            </p>
            <p className="font-semibold">{request.required_temperature}</p>
          </div>
        )}
        {request.special_requests && (
          <div className="space-y-1 col-span-full">
            {" "}
            {/* Ocupa todo el ancho */}
            <p className="text-muted-foreground flex items-center gap-2">
              <Info className="h-4 w-4" /> Requerimientos Especiales
            </p>
            <p className="font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 p-2 rounded-md">
              {request.special_requests}
            </p>
          </div>
        )}
      </CardContent>
      {
        request.status_request?.status_name === "Pendiente" &&   <CardFooter className="flex justify-end gap-2 py-3 px-6">
       <Dialog open={openReject} onOpenChange={setOpenReject}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <X className="mr-2 h-4 w-4" />
              Rechazar
            </Button>
          </DialogTrigger>
          <RejectRequestDialog
            request={request}
            offer={offer}
            setOpen={setOpenReject}
          />
        </Dialog>
        
        <Dialog open={openCounterOffer} onOpenChange={setOpenCounterOffer}>
          <DialogTrigger asChild>
            <Button variant="secondary" size="sm">
              <Handshake className="mr-2 h-4 w-4" />
              Contraoferta
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Realizar Contraoferta</DialogTitle>
              <DialogDescription>
                Proponle nuevas condiciones al exportador para la solicitud de{" "}
                {request.exporter_id}.
              </DialogDescription>
            </DialogHeader>
            <CounterOfferForm request={request} masterData={masterData} setOpen={setOpenCounterOffer} />
          </DialogContent>
        </Dialog>
        <Dialog open={openAccept} onOpenChange={setOpenAccept}>
          <DialogTrigger asChild>
            <Button size="sm">
              <Check className="mr-2 h-4 w-4" />
              Aceptar
            </Button>
          </DialogTrigger>
          <AcceptRequestDialog
            request={request}
            offer={offer}
            isOpen={openAccept}
            setOpen={setOpenAccept}
          />
        </Dialog>
      </CardFooter>
      }
    
    </Card>
  );
}
