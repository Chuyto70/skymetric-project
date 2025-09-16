"use client";

import { ExporterRequest, IRequest_V2, Promotion } from "@/lib/types";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Eye, Pencil, Trash2, Loader2 } from "lucide-react";
import Link from "next/link";
import { deleteRequest } from "@/lib/requests.actions";
import { useState } from "react";

interface RequestsViewProps {
  requests: IRequest_V2[];
  masterData: Promotion;
}

export function RequestsView({ requests, masterData }: RequestsViewProps) {
  console.log("RequestsView", requests);
  
  const [isDeleting, setIsDeleting] = useState(false);

  const getStatusBadge = (status: IRequest_V2['status_request']) => {
    switch (status?.status_name) {
      case 'Abierta':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Abierta</Badge>;
      case 'Cerrada':
        return <Badge variant="secondary">Cerrada</Badge>;
      case 'Parcialmente Cubierta':
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200">Parcial</Badge>;
      default:
        return <Badge variant="outline">{status?.status_name}</Badge>;
    }
  };

  const handleDeleteRequest = async(id: string) => {
    setIsDeleting(true);
    try {
      await deleteRequest(id);
    } catch (error) {
      console.error("Error al eliminar la solicitud:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="border rounded-lg bg-card text-card-foreground">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>ID Solicitud</TableHead>
            <TableHead>Ruta</TableHead>
            <TableHead>Fecha Deseada</TableHead>
            <TableHead>Peso</TableHead>
            <TableHead>Ofertas Recibidas</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.map((request) => (
            <TableRow key={request.request_id}>
              <TableCell className="font-mono text-xs text-muted-foreground">{request.request_id}</TableCell>
              <TableCell className="font-medium">{masterData.airports.find(a => a.airport_id === request.origin_id)?.iata_code} → {masterData.airports.find(a => a.airport_id === request.destination_id)?.iata_code}</TableCell>
              <TableCell>{new Date(request.departure_date).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
              <TableCell>{request.capacity_requested} kg</TableCell>
              <TableCell>
                <Badge variant="outline">{request.proposals?.filter (p => p.status_offer?.status_name === "Publicada").length} Ofertas</Badge>
              </TableCell>
              <TableCell>{getStatusBadge(request.status_request)}</TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                      <span className="sr-only">Abrir menú</span>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Acciones</DropdownMenuLabel>
                    <DropdownMenuItem asChild>
                      <Link href={`/exporter/requests/detail/${request.request_id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        <span>Ver Ofertas</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                       <Link href={`/exporter/requests/detail/${request.request_id}/edit`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        <span>Editar Solicitud</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled={isDeleting} onClick={() => handleDeleteRequest(request.request_id)} className="text-red-600 focus:text-red-600">
                     {isDeleting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Trash2 className="mr-2 h-4 w-4" />}
                      <span>Eliminar</span>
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
