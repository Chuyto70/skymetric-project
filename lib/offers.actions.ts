/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";
import { cookies } from 'next/headers';
import apiClient from './api';
import { CreateOffer, Offer, Promotion } from "@/lib/types";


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
    } catch (error) {
        
        return { ok: false, data: {
            id: '',
            forwarderId: '',
            airlineName: '',
            originName: '',
            destinationName: '',
            eta: '',
            etd: '',
            cargoType: '',
            totalCapacity: 0,
            capacityUnit: 'Kg',
            kiloEquivalence: 0,
            costPerKg: 0,
            provisionalAwb: '',
            cancellationConditions: '',
            offerState: '',
            route: {
                origin: '',
                destination: ''
            },
            airline: {
                name: ''
            },
            availableCapacity: {
                value: 0,
                unit: 'Kg'
            }
        }, error: error.detail };
    }
}