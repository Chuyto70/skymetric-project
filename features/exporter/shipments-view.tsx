"use client";

import { ExporterShipment } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, FileUp, Plane, FileCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShipmentsViewProps {
  shipments: ExporterShipment[];
}

// Pequeño componente para el estado de los documentos
const DocumentStatus = ({ documents }: { documents: ExporterShipment['documents'] }) => {
    const totalDocs = Object.keys(documents).length;
    const uploadedDocs = Object.values(documents).filter(Boolean).length;
    const allUploaded = totalDocs === uploadedDocs;

    return (
        <div className="flex items-center gap-2">
            <span className={cn("text-sm", allUploaded ? "text-green-600" : "text-amber-600")}>
                {uploadedDocs}/{totalDocs}
            </span>
        </div>
    );
};

export function ShipmentsView({ shipments }: ShipmentsViewProps) {

  const getStatusBadge = (status: ExporterShipment['status']) => {
    switch (status) {
      case 'Pendiente Documentos':
        return <Badge variant="destructive">Pendiente Docs</Badge>;
      case 'Documentos Cargados':
        return <Badge variant="secondary">Docs Listos</Badge>;
      case 'En Tránsito':
        return <Badge className="bg-blue-100 text-blue-800">En Tránsito</Badge>;
      case 'Aterrizado':
        return <Badge className="bg-green-100 text-green-800">Aterrizado</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>AWB</TableHead>
            <TableHead>Forwarder</TableHead>
            <TableHead>Ruta</TableHead>
            <TableHead>ETD</TableHead>
            <TableHead>Documentos</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {shipments.map((shipment) => (
            <TableRow key={shipment.id}>
              <TableCell className="font-medium">{shipment.awb}</TableCell>
              <TableCell>{shipment.forwarderName}</TableCell>
              <TableCell>{shipment.route.origin} → {shipment.route.destination}</TableCell>
              <TableCell>{new Date(shipment.etd).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })}</TableCell>
              <TableCell><DocumentStatus documents={shipment.documents} /></TableCell>
              <TableCell>{getStatusBadge(shipment.status)}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Abrir menú</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => alert(`Cargar documentos para ${shipment.awb}`)}>
                      <FileUp className="mr-2 h-4 w-4" />
                      <span>Cargar Documentos</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => alert(`Ver tracking de ${shipment.awb}`)}>
                      <Plane className="mr-2 h-4 w-4" />
                      <span>Ver Tracking</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => alert(`Ver reporte de ${shipment.awb}`)}>
                      <FileCheck2 className="mr-2 h-4 w-4" />
                      <span>Ver Reporte Auditoría</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
