"use client";

import { motion } from "framer-motion";
import { ArrowRight, Plane, Calendar, Weight, DollarSign, Building } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@radix-ui/react-select";

// Asumo una interfaz similar a esta basada en tu imagen
// Asegúrate de que coincida con tu tipo real
interface IRequest {
  id: string;
  airlineId: number;
  origin: string;      // Ej: 'CCS'
  destination: string; // Ej: 'MIA'
  departure: string;   // Ej: '2024-08-04T02:08:00Z'
  arrival: string;     // Ej: '2024-08-04T02:08:00Z'
  availableWeight: number;
  weightUnit: 'KG' | 'LB';
  availableVolume?: number;
  volumeUnit?: 'PMC' | 'CBM';
  pricePerKg: number;
}

interface RequestCardProps {
  request: IRequest;
}

// Helper para formatear fechas
const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-VE', { month: 'short', day: 'numeric' }) + ' - ' + date.toLocaleTimeString('es-VE', { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function RequestCard({ request }: RequestCardProps) {

  // Animación para cada tarjeta individual
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: "spring", stiffness: 100 },
    },
  };

  return (
    <motion.div >
      <Card className="flex flex-col h-full bg-card/70 backdrop-blur-sm border-border/80 hover:bg-card hover:shadow-lg transition-all duration-300 group">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <CardTitle className="text-2xl font-bold flex items-center gap-3">
              {request.origin || 'N/A'} <ArrowRight className="h-5 w-5 text-primary" /> {request.destination || 'N/A'}
            </CardTitle>
            <Badge variant="outline" className="flex items-center gap-1.5">
              <Plane className="h-3 w-3" /> ID: {request.airlineId}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="flex-grow space-y-4">
          <div className="flex items-center text-sm text-muted-foreground">
            <Calendar className="mr-2 h-4 w-4" />
            <div>
              <p><span className="font-medium text-foreground">Salida:</span> {formatDate(request.departure)}</p>
              <p><span className="font-medium text-foreground">Llegada:</span> {formatDate(request.arrival)}</p>
            </div>
          </div>
          <Separator />
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center">
              <Weight className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="font-bold text-foreground text-lg">{request.availableWeight}</span>
              <span className="ml-1 text-muted-foreground">{request.weightUnit}</span>
            </div>
             {request.availableVolume && (
                 <div className="flex items-center">
                    <Building className="mr-2 h-4 w-4 text-muted-foreground" />
                    <span className="font-bold text-foreground text-lg">{request.availableVolume}</span>
                    <span className="ml-1 text-muted-foreground">{request.volumeUnit}</span>
                 </div>
             )}
          </div>
        </CardContent>
        
        <CardFooter className="flex flex-col items-stretch pt-4">
           <div className="flex items-center justify-center mb-4 p-3 rounded-lg bg-green-500/10 text-green-600 dark:text-green-400">
             <DollarSign className="mr-2 h-5 w-5" />
             <span className="text-xl font-bold">${request.pricePerKg}</span>
             <span className="ml-1.5 text-sm text-muted-foreground self-end">/ kg</span>
           </div>
          <Button className="w-full group-hover:bg-primary/90 transition-colors">
            Ver Detalles
            <ArrowRight className="ml-2 h-4 w-4 transform transition-transform duration-300 group-hover:translate-x-1" />
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}