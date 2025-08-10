"use client";

import { useTranslations } from "next-intl";
import type { Offer, Promotion } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash } from "lucide-react";
import { EditOfferDialog } from "./edit-offer-dialog";
import { useState } from "react";

interface OffersTableProps {
  offers: Offer[];
  dataPromotion: Promotion
}

export function OffersTable({ offers, dataPromotion }: OffersTableProps) {
  const [currentOffer, setCurrentOffer] = useState<Offer | null>(null);
  const [openEditDialog, setOpenEditDialog] = useState(false);

  const t = useTranslations("MyOffers.table");
  console.log(offers);

  const handleEdit = (offer: Offer) => {
    setCurrentOffer(offer);
    setOpenEditDialog(true);
  };

  return (
    <>
    
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('route')}</TableHead>
            <TableHead>{t('airline')}</TableHead>
            <TableHead>{t('etd')}</TableHead>
            <TableHead>{t('capacity')}</TableHead>
            <TableHead>{t('cost')}</TableHead>
            <TableHead>{t('status')}</TableHead>
            <TableHead>{t('actions')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {offers.map((offer) => (
            <TableRow key={offer.id_oferta}>
              <TableCell>{offer.origin_id} - {offer.destination_id}</TableCell> 
              <TableCell>{offer.airline_id}</TableCell>
              <TableCell>{new Date(offer.flight_departure_date).toLocaleDateString("es-CL")}</TableCell>
              <TableCell>{offer.capacity_total} {offer.capacity_unit}</TableCell>
              <TableCell>${offer.cost_per_kg_usd}</TableCell>
              <TableCell>
                <Badge>{offer.estado_oferta}</Badge>
              </TableCell>
              <TableCell>
                {/* Aquí podrías agregar botones para editar o eliminar la oferta */}
                <Button onClick={() => handleEdit(offer)} variant="outline">
                  <Edit />
                </Button>
                <Button variant="destructive" className="ml-2">
                  <Trash />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {currentOffer && <EditOfferDialog setOpen={setOpenEditDialog} dataPromotion={dataPromotion} offer={currentOffer} />}
    </>
  );
}