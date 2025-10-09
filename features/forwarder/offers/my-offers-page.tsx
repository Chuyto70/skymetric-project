"use client";

import { useState, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { OffersTable } from "@/features/forwarder/offers/offers-table";
import { Offer, Promotion } from "@/lib/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { OfferCreationSidebar } from "./OfferCreationSidebar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DEFAULT_STATUSES_OFFER } from "@/data/constants";

export default function MyOffersPage({ offers, error, dataPromotion }: { offers: Offer[], error: string | null, dataPromotion: Promotion }) {
  const [open, setOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | undefined>("all");
  const t = useTranslations("MyOffers");

  const filteredOffers = useMemo(() => {
    if (statusFilter === "all") {
      return offers;
    }
    return offers.filter(offer => offer.status_offer?.status_name.trim().toLowerCase() === statusFilter);
  }, [offers, statusFilter]);

  return (
    <div className="space-y-6 h-full flex-1 flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary">{t('title')}</h1>
        <Button onClick={() => setOpen(true)}>{t('createOffer')}</Button>
        <OfferCreationSidebar open={open} setOpen={setOpen} dataPromotion={dataPromotion} />
      </div>
      
      <Tabs value={statusFilter} onValueChange={setStatusFilter} className="w-full">
        <TabsList>
          {DEFAULT_STATUSES_OFFER.map(status => (
            <TabsTrigger key={status} value={status}>
              {t(`status.${status}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error al cargar las ofertas</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <OffersTable offers={filteredOffers} dataPromotion={dataPromotion} />
    </div>
  );
}