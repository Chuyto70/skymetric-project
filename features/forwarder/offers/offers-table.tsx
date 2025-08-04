// src/features/forwarder/offers/offers-table.tsx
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
          <TableRow key={offer.id}>
            <TableCell>{offer.route.origin} - {offer.route.destination}</TableCell>
            <TableCell>{offer.airline.name}</TableCell>
            <TableCell>{new Date(offer.etd).toLocaleDateString()}</TableCell>
            <TableCell>{offer.availableCapacity.value} {offer.availableCapacity.unit.toUpperCase()}</TableCell>
            <TableCell>${offer.costPerKg.toFixed(2)}</TableCell>
            <TableCell><Badge>Activa</Badge></TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}