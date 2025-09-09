/* eslint-disable @typescript-eslint/no-explicit-any */
"use server"

import { revalidatePath } from "next/cache";
import apiClient from "./api";
import { CreateRequest, IRequest_V2, Offer } from "./types";

export async function getRequests(): Promise<{ ok: boolean, data: IRequest_V2[], error?: any }> {
    try {
        const response = await apiClient.get('/requests');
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
        const response = await apiClient.get('/requests', { params });
        
        return { ok: true, data: response.data };
    } catch (error) {
        return { ok: false, data: [], error: error };
    }
}

export async function createRequest(data: CreateRequest): Promise<{ ok: boolean, data: IRequest_V2, error?: any }> {
    
    try {
       // const dataToSend = JSON.stringify(data);

        const response = await apiClient.post("/requests", data, {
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
            status_request: undefined,
            created_date: new Date(),
            updated_at: new Date()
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
        console.log("response.status", response.status);

        if(response.status > 299) {
            return { ok: false, data: response.data, error: response.data };
        }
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
            status_request: undefined,
            created_date: new Date(),
            updated_at: new Date()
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
            created_date: new Date(),
            updated_at: new Date(),
            status_request: undefined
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