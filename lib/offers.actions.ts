/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";
import { cookies } from 'next/headers';
import apiClient from './api';
import { CreateOffer, Offer, Promotion } from "@/lib/types";
import { revalidatePath } from 'next/cache';


export async function getOffers(): Promise<{ ok: boolean, data: Offer[], error?: any }> {
    try {
        const response = await apiClient.get('/offers');
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
}

export async function getPromotion(): Promise<{ ok: boolean, data: Promotion, error?: any }> {
    try {
        const response = await apiClient.get('/master-data');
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
        
        const response = await apiClient.post('/offers/?current_user_id=' + token, dataToSend, {
            headers: {
                "Accept": "application/json",
                'Content-Type': 'application/json',
            }
        });
        return { ok: true, data: response.data };
    } catch (error: any) {
        
        return { ok: false, data: {
            id_oferta: '',
            id_forwarder: '',
            id_aerolinea: 0,
            id_origen: 0,
            id_destino: 0,
            id_tipo_carga: 0,
            fecha_vuelo: '',
            fecha_arribo_destino: '',
            capacidad_total: '',
            unidad_medida_capacidad: 'Kg',
            equivalencia_kilos: '',
            costo_por_kilo_usd: '',
            awb_provisional: '',
            condiciones_cancelacion: '',
            estado_oferta: '',
            fecha_arribo_aeropuerto_mercancia: '',
            fecha_publicacion: '',
            fecha_actualizacion: null,
            tiempo_transito_horas: 0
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
