"use client";

import { ExporterRequest } from "@/lib/types";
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
  requests: ExporterRequest[];
}

export function RequestsView({ requests }: RequestsViewProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  const getStatusBadge = (status: ExporterRequest['requestStatus']) => {
    switch (status) {
      case 'Abierta':
        return <Badge className="bg-blue-100 text-blue-800 border-blue-200">Abierta</Badge>;
      case 'Cerrada':
        return <Badge variant="secondary">Cerrada</Badge>;
      case 'Parcialmente Cubierta':
        return <Badge className="bg-amber-100 text-amber-800 border-amber-200">Parcial</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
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
            <TableRow key={request.requestId}>
              <TableCell className="font-mono text-xs text-muted-foreground">{request.requestId.substring(0, 8).toUpperCase()}</TableCell>
              <TableCell className="font-medium">{request.originName} → {request.destinationName}</TableCell>
              <TableCell>{new Date(request.departureDate).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
              <TableCell>{request.capacityRequested?.toLocaleString('es-CL')} kg</TableCell>
              <TableCell>
                <Badge variant="outline">{request.offersCount} Ofertas</Badge>
              </TableCell>
              <TableCell>{getStatusBadge(request.requestStatus)}</TableCell>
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
                      <Link href={`/exporter/requests/detail/${request.requestId}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        <span>Ver Ofertas</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                       <Link href={`/exporter/requests/detail/${request.requestId}/edit`}>
                        <Pencil className="mr-2 h-4 w-4" />
                        <span>Editar Solicitud</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem disabled={isDeleting} onClick={() => handleDeleteRequest(request.requestId)} className="text-red-600 focus:text-red-600">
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
