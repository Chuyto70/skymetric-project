"use client";

import { motion } from "framer-motion";
import { ArrowRight, Calendar, Scale, DollarSign, Tag, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { IRequest_V2, IUser, Promotion } from "@/lib/types";
import { useMemo } from "react";

// Helper para formatear fechas
const formatDate = (date: Date) => {
  if (!date) return "N/A";
  return new Date(date).toLocaleDateString('es-VE', { month: 'short', day: 'numeric', year: 'numeric' });
}

interface RequestCardProps {
  request: IRequest_V2;
  masterData: Promotion;
  user: IUser;
  onCreateOffer: (request: IRequest_V2) => void;
}

export function RequestCard({ request, masterData, onCreateOffer, user }: RequestCardProps) {

  // Mapeamos los IDs a nombres para una visualización clara
  const displayData = useMemo(() => {
    const origin = masterData.airports.find(a => a.airport_id === request.origin_id);
    const destination = masterData.airports.find(a => a.airport_id === request.destination_id);
    return {
      originCode: origin?.iata_code ?? `ID: ${request.origin_id}`,
      destinationCode: destination?.iata_code ?? `ID: ${request.destination_id}`,
    };
  }, [request, masterData.airports]);

  const capacityRequested = parseFloat(request.capacity_requested);
  const maxCost = request.max_cost_usd ? parseFloat(request.max_cost_usd) : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="h-full"
    >
      <Card className="flex flex-col h-full bg-card/80 backdrop-blur-sm border-border/80 hover:border-primary/80 hover:shadow-lg transition-all duration-300 group">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-bold flex items-center gap-2">
              {displayData.originCode} <ArrowRight className="h-5 w-5 text-muted-foreground" /> {displayData.destinationCode}
            </CardTitle>
            <Badge variant="outline">
              {request.status_request?.status_name || 'Abierta'}
            </Badge>
          </div>
          <span className="font-medium text-foreground">{request.exporter_name}</span>
        </CardHeader>

        <CardContent className="flex-grow space-y-3 text-sm">
            <div className="flex items-center text-muted-foreground">
                <Tag className="mr-2 h-4 w-4" />
                <span className="font-medium text-foreground">{request.product_description}</span>
            </div>
             <div className="flex items-center text-muted-foreground">
                <Scale className="mr-2 h-4 w-4" />
                <span>Capacidad solicitada:</span>
                <span className="font-bold text-foreground ml-1.5">{capacityRequested.toLocaleString('es-CL')} kg</span>
            </div>
            <div className="flex items-center text-muted-foreground">
                <Calendar className="mr-2 h-4 w-4" />
                <span>Fecha deseada:</span>
                <span className="font-medium text-foreground ml-1.5">{formatDate(request.departure_date)}</span>
            </div>
        </CardContent>
        
        <CardFooter className="flex flex-col items-stretch pt-4">
            {maxCost && (
              <div className="flex items-center justify-center mb-3 p-2 rounded-md bg-muted text-muted-foreground text-xs">
                <DollarSign className="mr-2 h-4 w-4" />
                <span>Presupuesto Máx:</span>
                <span className="font-semibold text-foreground ml-1.5">${maxCost.toFixed(2)} / kg</span>
              </div>
            )}
          <Button className="w-full" onClick={() => onCreateOffer(request)}>
            <Send className="mr-2 h-4 w-4" />
            Hacer Oferta
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
