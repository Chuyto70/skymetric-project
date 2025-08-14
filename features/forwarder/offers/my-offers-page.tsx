"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { OffersTable } from "@/features/forwarder/offers/offers-table";
import { Offer, Promotion } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CreateOfferForm } from "./create-offer-form";

// Tu componente ahora recibe las ofertas y el error como props
export default function MyOffersPage({ offers, error, dataPromotion }: { offers: Offer[], error: string | null, dataPromotion: Promotion }) {
  const [open, setOpen] = useState(false);
  const t = useTranslations("MyOffers");

  return (
    <div className="space-y-6 h-full flex-1 flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">{t('title')}</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>{t('createOffer')}</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t('form.title')}</DialogTitle>
              <DialogDescription>{t('form.description')}</DialogDescription>
            </DialogHeader>
            <CreateOfferForm setOpen={setOpen} dataPromotion={dataPromotion} />
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Muestra un mensaje de error si existe */}
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error al cargar las ofertas</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Pasa las ofertas al componente de la tabla */}
      <OffersTable offers={offers} dataPromotion={dataPromotion} />
    </div>
  );
}