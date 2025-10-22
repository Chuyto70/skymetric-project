/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import apiClient from './api';
import { Order } from "@/lib/types";

export type OrderDocument = {
    id: string;
    file_path: string;
    uploaded_at: string;
    is_active: boolean;
    document_type: {
        id: number;
        name: string;
    };
};

export async function getOrderById(orderId: string): Promise<{ ok: boolean, data: Order | null, error?: any }> {
    try {
        const response = await apiClient.get(`/orders/${orderId}`);

        if (response.status >= 200 && response.status < 300) {
            return { ok: true, data: response.data };
        } else {
            return { ok: false, data: null, error: response.data };
        }
    } catch (error: any) {
        console.error("Error fetching order by ID:", error);
        return { ok: false, data: null, error: error?.response?.data || error.message };
    }
}

export async function getOrderDocuments(orderId: string): Promise<{ ok: boolean, data: OrderDocument[], error?: any }> {
    try {
        const response = await apiClient.get(`/orders/${orderId}/documents`);

        if (response.status >= 200 && response.status < 300) {
            return { ok: true, data: response.data };
        } else {
            return { ok: false, data: [], error: response.data };
        }
    } catch (error: any) {
        console.error("Error fetching order documents:", error);
        return { ok: false, data: [], error: error?.response?.data || error.message };
    }
}