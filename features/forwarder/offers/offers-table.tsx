"use client";

import { useTranslations } from "next-intl";
import type { Offer } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

interface OffersTableProps {
  offers: Offer[];
}

export function OffersTable({ offers }: OffersTableProps) {
  const t = useTranslations("MyOffers.table");
  console.log(offers);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>{t('route')}</TableHead>
          <TableHead>{t('airline')}</TableHead>
          <TableHead>{t('etd')}</TableHead>
          <TableHead>{t('capacity')}</TableHead>
          <TableHead>{t('cost')}</TableHead>
          <TableHead>{t('status')}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {offers.map((offer) => (
          <TableRow key={offer.id_oferta}>
            <TableCell>{offer.id_origen} - {offer.id_destino}</TableCell> 
            <TableCell>{offer.id_aerolinea}</TableCell>
            <TableCell>{new Date(offer.fecha_vuelo).toLocaleDateString("es-CL")}</TableCell>
            <TableCell>{offer.capacidad_total} {offer.unidad_medida_capacidad}</TableCell>
            <TableCell>${offer.costo_por_kilo_usd}</TableCell>
            <TableCell>
              <Badge>{offer.estado_oferta}</Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}