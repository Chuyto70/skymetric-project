"use client"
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

      <div className="">
        <div className="mb-8">
          <DashboardPanelOptions title="Opciones de Forwarder" actions={actions} />
        </div>
         <h1 className="text-3xl font-bold tracking-tight mb-6 text-primary">Mis Ofertas de Espacio Publicadas</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {mockOffers.map(offer => (
            <OwnerOfferCard
              key={offer.offer_id}
              offer={offer}
              airlines={mockAirlines}
              airports={mockAirports}
              cargoTypes={mockCargoTypes}
              onEdit={handleEdit}
              onCancel={handleCancel}
              onDelete={handleDelete}
            />
          ))}
          </div>
        <h2 className="text-2xl font-bold tracking-tight my-4 text-primary">
          Solicitudes de Reserva Pendientes
        </h2>
        
        {MOCK_PENDING_REQUESTS.length > 0 ? (
          <div className="space-y-4">
            {MOCK_PENDING_REQUESTS.map((request) => (
              <PendingRequestCard key={request.id} request={request} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No tienes solicitudes pendientes.</p>
        )}

        <h2 className="text-2xl font-bold tracking-tight my-4 text-primary">
          Embarques Activos/Confirmados
        </h2>
        
        {MOCK_ACTIVE_SHIPMENTS.length > 0 ? (
          <div className="space-y-4">
            {MOCK_ACTIVE_SHIPMENTS.map((shipment) => (
              <ActiveShipmentCard key={shipment.awb} shipment={shipment} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No tienes embarques activos.</p>
        )}

         {dataPromotion &&  <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t('form.title')}</DialogTitle>
              <DialogDescription>{t('form.description')}</DialogDescription>
            </DialogHeader>
            
            <CreateOfferForm setOpen={setOpen} dataPromotion={dataPromotion} />
          </DialogContent>
        </Dialog>}
      </div>
  );
}