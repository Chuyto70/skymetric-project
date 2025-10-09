"use client";

import { useTranslations } from "next-intl";
import type { Offer, Promotion } from "@/lib/types";
import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Trash, ChevronLeft, ChevronRight, Inbox } from "lucide-react";
import { EditOfferDialog } from "./edit-offer-form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { deleteOfferAndRevalidate } from "@/lib/offers.actions";
import Link from "next/link";

interface OffersTableProps {
  offers: Offer[];
  dataPromotion: Promotion;
}

export function OffersTable({ offers, dataPromotion }: OffersTableProps) {
  const t = useTranslations("MyOffers.table");

  // --- State Management ---
  const [currentOffer, setCurrentOffer] = useState<Offer | null>(null);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- Pagination State ---
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // --- Memoized Calculations for Pagination ---
  const paginatedOffers = useMemo(() => {
    const startIndex = (page - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;
    return offers.slice(startIndex, endIndex);
  }, [offers, page, rowsPerPage]);

  const totalPages = Math.ceil(offers.length / rowsPerPage);

  // --- Handlers ---
  const handleEdit = (offer: Offer) => {
    setCurrentOffer(offer);
    setOpenEditDialog(true);
  };

  const handleDelete = (offer: Offer) => {
    setCurrentOffer(offer);
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = async () => {
    if (currentOffer) {
      setIsDeleting(true);
      const result = await deleteOfferAndRevalidate(currentOffer.offer_id);
      setIsDeleting(false);
      if (result.ok) {
        setOpenDeleteDialog(false);
        // Reset to first page if the last item on a page is deleted
        if (paginatedOffers.length === 1 && page > 1) {
          setPage(page - 1);
        }
      }
    }
  };

  // --- Helper Functions ---
  const getStatusBadgeVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'default'; // Assumes you have a 'success' variant in your badge component
      case 'pending':
        return 'secondary';
      case 'expired':
        return 'destructive';
      case 'canceled':
        return 'outline';
      default:
        return 'outline';
    }
  };

  const getOriginRouteName = (offer: Offer) => {
    const origin = dataPromotion.airports.find(airport => airport.airport_id === offer.origin_id);
    const destination = dataPromotion.airports.find(airport => airport.airport_id === offer.destination_id);
    return `${origin?.iata_code || 'Desconocido'} - ${destination?.iata_code || 'Desconocido'}`;
  };

  const getAerolineName = (offer: Offer) => {
    const airline = dataPromotion.airlines.find(airline => airline.airline_id === offer.airline_id);
    return airline?.name || 'Desconocido';
  };

  return (
    <div className="space-y-6 h-full flex-1 flex w-full">
      <Card className="w-full justify-between">
        <CardHeader className="hidden">
          <CardTitle className="hidden">{t('title')}</CardTitle>
          <CardDescription className="hidden">{t('description')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('route')}</TableHead>
                  <TableHead>Fecha de Creación</TableHead>
                  <TableHead>{t('airline')}</TableHead>
                  <TableHead className="hidden md:table-cell">{t('etd')}</TableHead>
                  <TableHead className="hidden sm:table-cell">{t('capacity')}</TableHead>
                  <TableHead>{t('cost')}</TableHead>
                  <TableHead>Guía Aérea</TableHead>
                  <TableHead>Contraparte (Exportador)</TableHead>
                  <TableHead>{t('status')}</TableHead>
                  <TableHead>{t('requests')}</TableHead>
                  <TableHead className="text-right">{t('actions')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedOffers.length > 0 ? (
                  paginatedOffers.map((offer) => (
                    <TableRow key={offer.offer_id} className="hover:bg-muted/50">
                      <TableCell className="font-medium">{ getOriginRouteName(offer) }</TableCell>
                      <TableCell>{new Date(offer.creation_date).toLocaleDateString("es-CL")}</TableCell>
                      <TableCell>{ getAerolineName(offer) }</TableCell>
                      <TableCell className="hidden md:table-cell">{new Date(offer.flight_departure_date).toLocaleDateString("es-CL")}</TableCell>
                      <TableCell className="hidden sm:table-cell">{offer.capacity_total} {offer.capacity_unit}</TableCell>
                      <TableCell>${offer.cost_per_kg_usd}</TableCell>
                      <TableCell>{offer.temp_awb}</TableCell>
                      <TableCell>
                        {offer.proposals.length === 1 ? offer.proposals[0].exporter_id : 
                         offer.proposals.length > 1 ? "Múltiples" : "N/A"}
                      </TableCell>
                      <TableCell> 
                        <Badge variant={getStatusBadgeVariant(offer.status_offer?.status_name || 'unknown')}>
                          {offer.status_offer?.status_name || 'Desconocido'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                          <Button variant="ghost" asChild size="sm">
                            <Link href={`/forwarder/offers/${offer.offer_id}`}>
                              <Badge variant={1 > 0 ? "default" : "secondary"}>
                                <Inbox className="mr-2 h-3 w-3" />
                                {offer.proposals.filter(p => p.status_request?.status_name === "Pendiente").length}
                              </Badge>
                            </Link>
                          </Button>
                        </TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button onClick={() => handleEdit(offer)} variant="outline" size="icon">
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">Edit Offer</span>
                        </Button>
                        <Button onClick={() => handleDelete(offer)} variant="destructive" size="icon">
                          <Trash className="h-4 w-4" />
                           <span className="sr-only">Delete Offer</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={11} className="h-24 text-center">
                      {t('noResults')}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        <CardFooter className="flex items-center justify-between flex-wrap gap-4">
            <div className="text-xs text-muted-foreground">
                {t('pagination.showing', {
                    start: offers.length > 0 ? (page - 1) * rowsPerPage + 1 : 0,
                    end: Math.min(page * rowsPerPage, offers.length),
                    total: offers.length
                })}
            </div>
            <div className="flex items-center gap-4">
                 <div className="flex items-center space-x-2">
                    <p className="text-sm font-medium">{t('pagination.rowsPerPage')}</p>
                    <Select
                        value={`${rowsPerPage}`}
                        onValueChange={(value) => {
                            setRowsPerPage(Number(value))
                            setPage(1)
                        }}
                        >
                        <SelectTrigger className="h-8 w-[70px]">
                            <SelectValue placeholder={rowsPerPage} />
                        </SelectTrigger>
                        <SelectContent>
                            {[5, 10, 20].map((pageSize) => (
                            <SelectItem key={pageSize} value={`${pageSize}`}>
                                {pageSize}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="text-sm font-medium">
                    {t('pagination.page', { page, totalPages })}
                </div>
                <div className="flex items-center space-x-2">
                    <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setPage(page - 1)}
                    disabled={page <= 1}
                    >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Go to previous page</span>
                    </Button>
                    <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setPage(page + 1)}
                    disabled={page >= totalPages}
                    >
                    <ChevronRight className="h-4 w-4" />
                    <span className="sr-only">Go to next page</span>
                    </Button>
                </div>
            </div>
        </CardFooter>
      {/* --- Dialogs for Edit and Delete --- */}
      <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
        <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('form.titleEdit')}</DialogTitle>
            <DialogDescription>{t('form.description')}</DialogDescription>
          </DialogHeader>
          {currentOffer && <EditOfferDialog setOpen={setOpenEditDialog} dataPromotion={dataPromotion} offer={currentOffer} />}
        </DialogContent>
      </Dialog>

      <Dialog open={openDeleteDialog} onOpenChange={setOpenDeleteDialog}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{t('form.titleDelete')}</DialogTitle>
            <DialogDescription>{t('form.descriptionDelete')}</DialogDescription>
          </DialogHeader>
          <div className="flex justify-end pt-4 space-x-2">
            <Button disabled={isDeleting} variant="outline" onClick={() => setOpenDeleteDialog(false)}>
              {t('form.cancel')}
            </Button>
            <Button disabled={isDeleting} onClick={handleConfirmDelete} variant="destructive">
              {isDeleting ? t('form.deleting') : t('form.delete')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      </Card>

    </div>
  );
}
