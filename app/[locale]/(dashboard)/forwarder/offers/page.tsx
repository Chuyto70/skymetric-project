/* eslint-disable @typescript-eslint/no-explicit-any */
import MyOffersPage from "@/features/forwarder/offers/my-offers-page";
import { getOffers, getPromotion } from "@/lib/offers.actions";
import { Offer, Promotion } from "@/lib/types";
import { Suspense } from "react";

// Este es el nuevo Server Component asíncrono
export default async function OffersWrapperPage() {
  let offers: Offer[] = [];
  let error: string | null = null;
  let promotion: Promotion = {
      airlines: [],
      airports: [],
      cargo_types: []
    };

  

  try {
    const promotionResut = await getPromotion();
    const result = await getOffers();

    if (result.ok) {
      offers = result.data; // Asumiendo que `getOffers` retorna un objeto con `offers`
    } else {
      error = result.error.message || "Error al cargar las ofertas.";
    }
    if (promotionResut.ok) {
      promotion = promotionResut.data;
    } else {
      promotion = {
        airlines: [],
        airports: [],
        cargo_types: []
      }
      error = promotionResut.error.message || "Error al cargar la promoción.";
    }
  } catch (err: any) {
    error = err.message || "Error al cargar las ofertas.";
  }

  console.log("OffersWrapperPage", offers, error, promotion);
  
  // Renderiza el componente cliente y le pasa los datos obtenidos como una prop.
  return (
  <Suspense fallback={<div>Cargando...</div>}>
    <MyOffersPage offers={offers} error={error} dataPromotion={promotion} />
  </Suspense>  
  )
  
  
}