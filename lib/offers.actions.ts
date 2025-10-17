/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";
import { cookies } from 'next/headers';
import apiClient from './api';
import { CounterOfferPayload, CreateOffer, EditOffer, IRequest_V2, Offer, OfferForRequestPayload, Order, Promotion } from "@/lib/types";
import { revalidatePath } from 'next/cache';
import { OfferForRequestValues } from './schemas';


export async function getOffers(showPublics: boolean = false): Promise<{ ok: boolean, data: Offer[], error?: any }> {
    try {
        const response = await apiClient.get(`/offers/?is_public=${showPublics}`);
        console.log("RESULTADOOOO");
        
        return { ok: true, data: response.data };
    } catch (error) {
      console.log("OFERTAS ERROR", error);
      
        return { ok: false, data: [], error: error };
    }
}

export async function getOfferById(offerId: string): Promise<{ ok: boolean, data: Offer | null, error?: any }> {
    try {
        const response = await apiClient.get(`/offers/${offerId}`);
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: null, error: error };
    }
}

export async function getRequestsForOffer(offerId: string): Promise<{ ok: boolean, data: IRequest_V2[], error?: any }> {
    try {
        const response = await apiClient.get(`/offers/${offerId}/requests`);

        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
} 

export async function getOffersWithParams(params: any): Promise<{ ok: boolean, data: Offer[], error?: any }> {
    try {
        const response = await apiClient.get('/offers', { params });
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
}

export async function getPromotion(): Promise<{ ok: boolean, data: Promotion, error?: any }> {
    try {
        const response = await apiClient.get('/master-data/');
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: {
            airlines: [],
            airports: [],
            cargo_types: []
        }, error: error };
    }
}

export async function createOffer(data: CreateOffer): Promise<{ ok: boolean, data: Offer, error?: any }> {
    
    try {
        const cookieName = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';
        const cookiesRes = await cookies();
        
        const userData = cookiesRes.get(cookieName)?.value || '{}';
        const token = JSON.parse(userData)?.access_token;
        const dataToSend = JSON.stringify(data);
        console.log("Sending offer creation request:", token);
        console.log("PAYLOAD", dataToSend);
        

        const response = await apiClient.post('/offers/?current_user_id=' + token, dataToSend, {
            headers: {
                "Accept": "application/json",
                'Content-Type': 'application/json',
            }
        });
        return { ok: true, data: response.data };
    } catch (error: any) {
        
        return { ok: false, data: {
          offer_id: '',
          forwarder_id: '',
          airline_id: 0,
          origin_id: 0,
          destination_id: 0,
          cargo_type_id: 0,
          flight_departure_date: '',
          flight_landing_date: '',
          cargo_arrival_date: '',
          creation_date: '',
          update_at: null,
          transit_time: 0,
          capacity_total: '',
          capacity_unit: 'Kg',
          unit_to_kg: '',
          cost_per_kg_usd: '',
          temp_awb: '',
          cancellation_conditions: '',
          status_offer: undefined,
          proposals: []
        }, error: error.detail };
    }
}

export async function createOfferAndRevalidate(formData: CreateOffer) {
  try {
    const result = await createOffer(formData);
    
    if (result.ok) {
      // Revalida la ruta que renderiza el componente con los datos de las ofertas.
      // Esto le dice a Next.js que la caché para esta ruta está desactualizada
      // y debe volver a ejecutar el Server Component `OffersWrapperPage`
      // en el próximo renderizado.
      revalidatePath("/offers");
      return { ok: true };
    }
    
    return result;
  } catch (error: any) {
    return { ok: false, error: { message: "Error al crear la oferta." } };
  }
}

export async function updateOfferAndRevalidate(id_oferta: number | string, data: EditOffer) {
  try {
    const cookieName = process.env.NEXT_COOKIE_NAME || 'skymetrics-auth-token';
    const cookiesRes = await cookies();
    const userData = cookiesRes.get(cookieName)?.value || '{}';
    const token = JSON.parse(userData)?.access_token;
    const dataToSend = JSON.stringify(data);

    console.log("Sending offer update request:", token);
    console.log("PAYLOAD UPDATED", dataToSend);

    const response = await apiClient.put(`/offers/${id_oferta}`, dataToSend, {
            headers: {
                "Accept": "application/json",
                'Content-Type': 'application/json',
            }
        });
      console.log("RESPUESTA AL EDITAR", response.data);
      
      revalidatePath("/offers");
      return { ok: true, data: response.data };
  } catch (error) {
    console.log("Error al actualizar la oferta:", error);
    return { ok: false, error: { message: "Error al actualizar la oferta." } };
  }


}

export async function deleteOfferAndRevalidate(id_oferta: number | string) {

  try {
    const response = await apiClient.delete(`/offers/${id_oferta}`);
    console.log("RESPUESTA AL ELIMINAR", response.data);
    
    revalidatePath("/offers");
    return { ok: true };
  } catch (error) {
    console.log("Error al eliminar la oferta:", error);
    return { ok: false, error: { message: "Error al eliminar la oferta." } };
  }
}

export async function createOfferForRequest(formData: OfferForRequestPayload, id_request: string | number) {
  try {
    if(formData.capacity_unit === 'Kg') {
      formData.unit_to_kg = 0;
    }
    // ELIMINAMOS LA Z DE LOS CAMPOS CON FECHA
    formData.flight_departure_date = formData.flight_departure_date.replace("Z", "");
    formData.flight_landing_date = formData.flight_landing_date.replace("Z", "");
    formData.cargo_arrival_date = formData.cargo_arrival_date.replace("Z", "");

    const result = await apiClient.post(`/offers/from-request/${id_request}`, formData, {
      headers: {
        "Accept": "application/json",
        'Content-Type': 'application/json',
      }
    });
        
    if (result.status >= 200 && result.status < 300) {
   
      return { ok: true, data: result.data };
    }
    else {
      return { ok: false, error: { message: "Error al crear la oferta." } };
    }
  } catch (error: any) {
    console.log("Error al crear la oferta:", error);
    
    return { ok: false, error: { message: error } };
  }
}

export async function rejectRequestForOffer(request_id: string | number, offer_id: string | number, reason: string) {
  try {
    const response = await apiClient.post(`/offers/${offer_id}/requests/${request_id}/reject`, { reason });
    console.log("RESPUESTA AL RECHAZAR OFERTA", response.data);
    if(response.status < 300) {
      revalidatePath(`/offers/${offer_id}`);
      return { ok: true };
    }else {
      return { ok: false, error: { message: response.data.detail || "Error al rechazar la oferta." } };
    }
  } catch (error) {
    console.log("Error al rechazar la oferta:", error);
    return { ok: false, error: { message: (error as any)?.detail ? (error as any).detail : "Error al rechazar la oferta." } };
  }
}

export async function acceptRequestForOffer(request_id: string | number,offer_id: string | number, awb: string) {
  try {
    const response = await apiClient.post(`/orders/from-request/${request_id}`, { awb });
    console.log("RESPUESTA AL ACEPTAR OFERTA", response.data);
    if(response.status < 300) {
      revalidatePath(`/offers/${offer_id}`);
      return { ok: true };
    }else {
      return { ok: false, error: { message: response.data.detail || "Error al aceptar la oferta." } };
    }
  } catch (error) {
    console.log("Error al aceptar la oferta:", error);
    return { ok: false, error: { message: (error as any)?.detail ? (error as any).detail : "Error al aceptar la oferta." } };
  }
}

export async function getOrders(): Promise<Order[]> {
  const response = await apiClient.get('/orders/');

  if (response.status < 300) {
    return response.data;
  } else {
    return [];
  }
}

export async function createCounterOffer(requestId: string | number, payload: CounterOfferPayload) {
  if (payload.capacity_unit === 'Kg') {
    payload.unit_to_kg = 0;
  }
  // REPLAZAMOS LAS FECHAS CON EL FORMATO EXPECTADO REEMPLAZANDO LA Z POR ""
  payload.flight_departure_date = payload.flight_departure_date.replace("Z", "");
  payload.flight_landing_date = payload.flight_landing_date.replace("Z", "");
  payload.cargo_arrival_date = payload.cargo_arrival_date.replace("Z", "");
  try {
    const response = await apiClient.post(`/counter-offers/from-request/${requestId}`, payload);
    console.log("RESPUESTA AL CREAR OFERTA CONTRA OFERTA", response.data);
    if(response.status < 300) {
      return { ok: true, data: response.data };
    }else {
      return { ok: false, error: { message: response?.data?.detail || "Error al crear la oferta." } };
    }
  } catch (error) {
    console.log("Error al crear la oferta:", error);
    return { ok: false, error: { message: (error as any)?.detail ? (error as any).detail : "Error al crear la oferta." } };
  }
}

export async function validateAWB(awb: string): Promise<{ valid: boolean; message?: string; error?: any }> {
  try {
    const response = await apiClient.get(`/offers/validate-awb/${awb}`);
    const data = response.data;
    
    // Assume API returns {valid: boolean, message?: string} where valid=false if associated
    return { valid: data.is_available, message: data.message };
  } catch (error: any) {
    console.error('Error validating AWB:', error);
    return { valid: false, error: error };
  }
}