"use client"
import DashboardHeroForwarder from "@/components/DashboardHeroForwarder";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MOCK_ACTIVE_SHIPMENTS, MOCK_PENDING_REQUESTS, mockAirlines, mockAirports, mockCargoTypes, mockOffers } from "@/data/mockdata";
import { DashboardPanelOptions } from "@/features/exporter/dashboard-panel-options";
import { ActiveShipmentCard } from "@/features/forwarder/offers/active-shipment-card";
import { CreateOfferForm } from "@/features/forwarder/offers/create-offer-form";
import { OwnerOfferCard } from "@/features/forwarder/offers/owner-offer-card";
import { PendingRequestCard } from "@/features/forwarder/offers/pending-request-card";
import { getPromotion } from "@/lib/offers.actions";
import { Promotion } from "@/lib/types";
import { Plane } from "lucide-react";
import { useTranslations } from "next-intl";
import { JSX, useEffect, useState } from "react";



export default function ForwarderPage() {
  const [open, setOpen] = useState(false);
  const [dataPromotion, setDataPromotion] = useState<Promotion | null>(null);

  const t = useTranslations("MyOffers");

  const actions: {
    label: string;
    icon: JSX.Element;
    variant: "outline" | "default" | "secondary" | "ghost" | "link";
    onClick?: () => void;
    className?: string;
  }[] = [
    {
      label: "Publicar oferta de espacio",
      icon: <Plane className="mr-2 h-4 w-4" />,
      variant: "default",
      onClick: () => setOpen(true),
    }
  ];

  const handleCancel = (offerId: string) => {
    console.log("Canceling offer:", offerId);
  };

  const handleDelete = (offerId: string) => {
    console.log("Deleting offer:", offerId);
  };

  const handleEdit = (offerId: string) => {
    console.log("Editing offer:", offerId);
  };

  useEffect(() => {    
    getPromotion().then((data) => {
      setDataPromotion(data.data);
    });
  }, []);

  return (

      <div className="w-full min-h-screen bg-gradient-to-b from-slate-50 to-white">
       <DashboardHeroForwarder />
      </div>
  );
}