/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import apiClient from './api';
import { Order, OrderStatus } from "@/lib/types";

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

export type RequiredDocument = {
    document_type_id: number;
    document_name: string;
    description: string;
    uploaded_by_role: string;
    is_uploaded: boolean;
    uploaded_at: string | null;
    file_url: string | null;
};

export type RequiredDocumentsResponse = {
    order_id: string;
    current_step: number;
    current_status: string;
    cargo_type_id: number;
    user_role: string;
    required_documents: RequiredDocument[];
    can_upload: boolean;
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

export async function getRequiredDocuments(orderId: string): Promise<{ ok: boolean, data: RequiredDocumentsResponse | null, error?: any }> {
    try {
        const response = await apiClient.get(`/orders/${orderId}/required-documents`);

        if (response.status >= 200 && response.status < 300) {
            return { ok: true, data: response.data };
        } else {
            return { ok: false, data: null, error: response.data };
        }
    } catch (error: any) {
        console.error("Error fetching required documents:", error);
        return { ok: false, data: null, error: error?.response?.data || error.message };
    }
}

export async function uploadDocument(orderId: string, documentTypeId: number, file: File): Promise<{ ok: boolean, data?: any, error?: any }> {
    try {
        const formData = new FormData();
        formData.append('documents', file);
        formData.append('document_types', documentTypeId.toString());

        const response = await apiClient.post(`/orders/${orderId}/documents`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });

        if (response.status >= 200 && response.status < 300) {
            return { ok: true, data: response.data };
        } else {
            return { ok: false, error: response.data };
        }
    } catch (error: any) {
        console.error("Error uploading document:", error);
        return { ok: false, error: error?.response?.data || error.message };
    }
}

export async function processNextStep(orderId: string, additionalData?: any): Promise<{ ok: boolean, data?: any, error?: any }> {
  try {
    let response;

    if (additionalData && Object.keys(additionalData).length > 0) {
      // Use form-urlencoded for additional data (as per API spec)
      const formData = new URLSearchParams();
      Object.entries(additionalData).forEach(([key, value]) => {
        formData.append(key, String(value));
      });

      response = await apiClient.post(`/orders/${orderId}/process-next-step`, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });
    } else {
      // Use regular POST for no additional data
      response = await apiClient.post(`/orders/${orderId}/process-next-step`);
    }

    if (response.status >= 200 && response.status < 300) {
      return { ok: true, data: response.data };
    } else {
      return { ok: false, error: response.data };
    }
  } catch (error: any) {
    console.error("Error processing next step:", error.message);
    return { ok: false, error: error?.response?.data || error.message };
  }
}

export async function sendPreAlert(orderId: string, file: File): Promise<{ ok: boolean, data?: any, error?: any }> {
  try {
    const formData = new FormData();
    formData.append('file', file);

    const response = await apiClient.post(`/orders/${orderId}/pre-alert`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.status >= 200 && response.status < 300) {
      return { ok: true, data: response.data };
    } else {
      return { ok: false, error: response.data };
    }
  } catch (error: any) {
    console.error("Error sending pre-alert:", error);
    return { ok: false, error: error?.response?.data || error.message };
  }
}

export async function getOrderStatuses(): Promise<{ ok: boolean, data: OrderStatus[], error?: any }> {
  try {
    const response = await apiClient.get(`/order-statuses/`);

    if (response.status >= 200 && response.status < 300) {
      return { ok: true, data: response.data };
    } else {
      return { ok: false, data: [], error: response.data };
    }
  } catch (error: any) {
    console.error("Error fetching order statuses:", error.message);
    return { ok: false, data: [], error: error?.response?.data || error.message };
  }
}

export interface PreAlertStatusResponse {
  can_upload: boolean;
  download_url?: string;
  file_path?: string;
  has_pre_alert: boolean;
  hours_until_flight: number;
  timing_status: string;
  uploaded_at?: string;
  uploaded_by_name?: string;
  uploaded_by_user_id?: string;
}

export async function getPreAlertStatus(orderId: string): Promise<{ ok: boolean, data: PreAlertStatusResponse | null, error?: any }> {
  try {
    const response = await apiClient.get(`/orders/${orderId}/pre-alert/status`);

    if (response.status >= 200 && response.status < 300) {
      return { ok: true, data: response.data };
    } else {
      return { ok: false, data: null, error: response.data };
    }
  } catch (error: any) {
    console.error("Error fetching pre-alert status:", error);
    return { ok: false, data: null, error: error?.response?.data || error.message };
  }
}