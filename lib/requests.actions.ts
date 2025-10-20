/* eslint-disable @typescript-eslint/no-explicit-any */
"use server"

import { revalidatePath } from "next/cache";
import apiClient from "./api";
import { CreateRequest, IRequest_V2, Offer, Order } from "./types";

export async function getRequests(): Promise<{ ok: boolean, data: IRequest_V2[], error?: any }> {
    try {
        const response = await apiClient.get('/requests/');
        console.log("RESPONSE REQUESTS", response);
        
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
}

export async function getRequestById(id: string): Promise<{ ok: boolean, data: IRequest_V2 | null, error?: any }> {
    try {
        const response = await apiClient.get(`/requests/${id}`);
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: null, error: error };
    }
}

export async function getRequestsWithParams(params: Record<string, any>): Promise<{ ok: boolean, data: IRequest_V2[], error?: any }> {
    try {
        const response = await apiClient.get('/requests/', { params });
        
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
}

export async function createRequest(data: CreateRequest): Promise<{ ok: boolean, data: IRequest_V2, error?: any }> {
    
    try {

        const response = await apiClient.post("/requests/", data, {
            headers: {
                "Accept": "application/json",
                'Content-Type': 'application/json',
            }
        });
        if(response.status < 300) {
            return { ok: true, data: response.data };
        } else {
            return { ok: false, data: response.data, error: response.data };
        }
    } catch (error: any) {
        
        return { ok: false, data: {
            origin_id: 0,
            destination_id: 0,
            destination_city: 0,
            departure_date: new Date(),
            capacity_requested: "",
            cargo_type_id: 0,
            product_description: "",
            required_temperature: "",
            volumetric_dimensions: "",
            max_cost_usd: "",
            special_requests: "",
            request_id: "",
            exporter_id: "",
            exporter_name: "",
            status_request: undefined,
            created_date: new Date(),
            updated_at: new Date(),
            proposals: [],
            target_offer: null
        }, error: error.detail };
    }
}

export async function createRequestFromOffer(data: any): Promise<{ ok: boolean, data: IRequest_V2, error?: any }> {
    try {
        const response = await apiClient.post("/requests/request-offer", data, {
            headers: {
                "Accept": "application/json",
                'Content-Type': 'application/json',
            }
        });

        if(response.status > 299) {
            return { ok: false, data: response.data, error: response.data };
        }
        return { ok: true, data: response.data };
    } catch (error: any) {
        console.log("ERROR", error.detail);
        
        return { ok: false, data: {
            origin_id: 0,
            destination_id: 0,
            destination_city: 0,
            departure_date: new Date(),
            capacity_requested: "",
            cargo_type_id: 0,
            product_description: "",
            required_temperature: "",
            volumetric_dimensions: "",
            max_cost_usd: "",
            special_requests: "",
            request_id: "",
            exporter_id: "",
            exporter_name: "",
            status_request: undefined,
            created_date: new Date(),
            updated_at: new Date(),
            proposals: [],
            target_offer: null
        }, error: error.detail };
    }
}

export async function deleteRequest(id: string): Promise<{ ok: boolean, error?: any }> {
    try {
        await apiClient.delete(`/requests/${id}`);
        revalidatePath('/exporter/requests');
        return { ok: true };
    } catch (error) {
        return { ok: false, error: error };
    }
}

export async function updateRequest(id: string, data: CreateRequest): Promise<{ ok: boolean, data: IRequest_V2, error?: any }> {

    const payload ={
        "capacity_requested": data.capacity_requested,
        "product_description": data.product_description,
        "required_temperature": data.required_temperature,
        "volumetric_dimensions": data.volumetric_dimensions,
        "max_cost_usd": data.max_cost_usd,
        "special_requests": data.special_requests,
    }
    try {
        const response = await apiClient.put(`/requests/${id}`, payload, {
            headers: {
                "Accept": "application/json",
                'Content-Type': 'application/json',
            }
        });
        revalidatePath(`/exporter/requests/detail/${id}`);
        return { ok: true, data: response.data };
    } catch (error: any) {
        return { ok: false, data: {
            origin_id: 0,
            destination_id: 0,
            destination_city: 0,
            departure_date: new Date(),
            capacity_requested: "",
            cargo_type_id: 0,
            product_description: "",
            required_temperature: "",
            volumetric_dimensions: "",
            max_cost_usd: "",
            special_requests: "",
            request_id: "",
            exporter_id: "",
            exporter_name: "",
            created_date: new Date(),
            updated_at: new Date(),
            status_request: undefined,
            proposals: [],
            target_offer: null
        }, error: error.detail };
    }
}


export async function getOffersForRequest(id: string): Promise<{ ok: boolean, data: Offer[], error?: any }> {
    try {
        const response = await apiClient.get(`/requests/${id}/proposals`);
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
}

export async function rejectProposal(requestId: string, offerId: string): Promise<{ ok: boolean, error?: any }> {
    try {
        await apiClient.post(`/requests/${requestId}/proposals/${offerId}/reject`);
        // Revalida la página de detalle de la solicitud para que la UI se actualice
        revalidatePath(`/exporter/requests/${requestId}`);
        return { ok: true };
    } catch (error: any) {
        console.error("Error rejecting proposal:", error.response?.data || error.message);
        return { ok: false, error: error || { message: "Error desconocido" } };
    }
}


export async function acceptProposalAndCreateOrder(offerId: string): Promise<{ ok: boolean, data?: Order, error?: any }> {
    try {
        const response = await apiClient.post(`/orders/from-proposal/${offerId}`);
        
        // Revalida la página de solicitudes y la de embarques (donde aparecerá la nueva orden)
        revalidatePath('/exporter/requests');
        revalidatePath('/exporter/shipments');  

        return { ok: true, data: response.data };
    } catch (error: any) {
        console.error("Error creating order from proposal:", error);
        return { ok: false, error: error || { message: "Error desconocido" } };
    }
}