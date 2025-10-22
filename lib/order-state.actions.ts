/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { Order, OrderState } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { getCurrentUserRole, hasPermission } from "./auth.utils";

// State transition definitions
const STATE_TRANSITIONS: Record<OrderState, { next: OrderState[]; allowedRoles: string[] }> = {
  Created: {
    next: ['DocumentsSubmitted', 'Cancelled'],
    allowedRoles: ['exporter']
  },
  DocumentsSubmitted: {
    next: ['TruckAtAirport', 'Cancelled'],
    allowedRoles: ['forwarder']
  },
  TruckAtAirport: {
    next: ['TruckUnloaded', 'Cancelled'],
    allowedRoles: ['forwarder']
  },
  TruckUnloaded: {
    next: ['ForwarderDocumentsEmitted', 'Cancelled'],
    allowedRoles: ['forwarder']
  },
  ForwarderDocumentsEmitted: {
    next: ['PreAlertSent', 'Cancelled'],
    allowedRoles: ['forwarder']
  },
  PreAlertSent: {
    next: ['CargoLoaded', 'Cancelled'],
    allowedRoles: ['forwarder']
  },
  CargoLoaded: {
    next: ['Delivered'],
    allowedRoles: ['exporter']
  },
  Delivered: {
    next: [],
    allowedRoles: []
  },
  Cancelled: {
    next: [],
    allowedRoles: ['exporter', 'forwarder']
  }
};

// Validation functions
function validateDocumentsSubmitted(order: Order): boolean {
  return !!(order.documents?.invoice && order.documents?.packing_list);
}

function validateTruckUnloaded(order: Order): boolean {
  if (!order.verified_capacity) return false;
  const requestedCapacity = parseFloat(order.capacity_ordered || order.capacity_order || '0');
  const verifiedCapacity = order.verified_capacity;
  const tolerance = requestedCapacity * 0.1; // ±10%
  return Math.abs(requestedCapacity - verifiedCapacity) <= tolerance;
}

function validateForwarderDocuments(order: Order): boolean {
  return !!(order.documents?.hawb && order.documents?.manifest);
}

function validatePreAlert(order: Order, flightTime: Date): boolean {
  const now = new Date();
  const hoursBeforeFlight = (flightTime.getTime() - now.getTime()) / (1000 * 60 * 60);
  return hoursBeforeFlight >= 4;
}

function validateCargoLoaded(order: Order): boolean {
  return !!order.pre_alert_sent;
}

// Main state transition function
export async function transitionOrderState(
  orderId: string,
  newState: OrderState,
  additionalData?: any
): Promise<{ ok: boolean; error?: string }> {
  try {
    // Get current user role
    const userRole = await getCurrentUserRole();
    if (!userRole) {
      return { ok: false, error: 'User not authenticated' };
    }

    // Get current order (in real app, this would be from database)
    const currentOrder = await getOrderById(orderId);
    if (!currentOrder) {
      return { ok: false, error: 'Order not found' };
    }

    const currentState = currentOrder.estado.status_name as OrderState;
    const transition = STATE_TRANSITIONS[currentState];

    // Check if transition is allowed
    if (!transition.next.includes(newState)) {
      return { ok: false, error: `Invalid transition from ${currentState} to ${newState}` };
    }

    // Check user role permissions
    if (!hasPermission(userRole, transition.allowedRoles)) {
      return { ok: false, error: 'User not authorized for this transition' };
    }

    // Validate transition requirements
    const validationError = validateTransition(currentOrder, newState, additionalData);
    if (validationError) {
      return { ok: false, error: validationError };
    }

    // Update order state (in real app, this would update database)
    const updatedOrder = await updateOrderState(orderId, newState, additionalData);

    // Revalidate paths
    revalidatePath('/exporter/shipments');
    revalidatePath('/forwarder/orders');

    return { ok: true };
  } catch (error) {
    console.error('Error transitioning order state:', error);
    return { ok: false, error: 'Internal server error' };
  }
}

function validateTransition(order: Order, newState: OrderState, additionalData?: any): string | null {
  switch (newState) {
    case 'DocumentsSubmitted':
      if (!validateDocumentsSubmitted(order)) {
        return 'Invoice and packing list documents are required';
      }
      break;
    case 'TruckUnloaded':
      if (!validateTruckUnloaded(order)) {
        return 'Verified capacity must be within ±10% of requested capacity';
      }
      break;
    case 'ForwarderDocumentsEmitted':
      if (!validateForwarderDocuments(order)) {
        return 'HAWB and manifest documents are required';
      }
      break;
    case 'PreAlertSent':
      const flightTime = new Date(order.original_offer.flight_departure_date);
      if (!validatePreAlert(order, flightTime)) {
        return 'Pre-alert must be sent at least 4 hours before flight';
      }
      break;
    case 'CargoLoaded':
      if (!validateCargoLoaded(order)) {
        return 'Pre-alert must be sent before loading cargo';
      }
      break;
    case 'Cancelled':
      if (!additionalData?.reason) {
        return 'Cancellation reason is required';
      }
      break;
  }
  return null;
}

// Helper functions (would be replaced with actual database calls)
async function getOrderById(orderId: string): Promise<Order | null> {
  // Mock implementation - in real app, fetch from database
  const { mockOrders } = await import('@/data/mockdata');
  return mockOrders.find(order => order.order_id === orderId) || null;
}

async function updateOrderState(orderId: string, newState: OrderState, additionalData?: any): Promise<Order> {
  // Mock implementation - in real app, update database
  // This would update the order in the database with new state and additional data
  console.log(`Updating order ${orderId} to state ${newState}`, additionalData);
  return {} as Order; // Return updated order
}

// Specific action functions for each transition
export async function submitDocuments(orderId: string, documents: { invoice: boolean; packing_list: boolean }) {
  return transitionOrderState(orderId, 'DocumentsSubmitted', { documents });
}

export async function confirmTruckArrival(orderId: string) {
  return transitionOrderState(orderId, 'TruckAtAirport');
}

export async function registerUnload(orderId: string, verifiedCapacity: number) {
  return transitionOrderState(orderId, 'TruckUnloaded', { verified_capacity: verifiedCapacity });
}

export async function submitForwarderDocuments(orderId: string, documents: { hawb: boolean; manifest: boolean }) {
  return transitionOrderState(orderId, 'ForwarderDocumentsEmitted', { documents });
}

export async function sendPreAlert(orderId: string) {
  return transitionOrderState(orderId, 'PreAlertSent', { pre_alert_sent: true });
}

export async function confirmCargoLoaded(orderId: string) {
  return transitionOrderState(orderId, 'CargoLoaded');
}

export async function confirmDelivery(orderId: string) {
  return transitionOrderState(orderId, 'Delivered');
}

export async function cancelOrder(orderId: string, reason: string) {
  const userRole = await getCurrentUserRole();
  if (!userRole) {
    return { ok: false, error: 'User not authenticated' };
  }
  return transitionOrderState(orderId, 'Cancelled', {
    cancellation_reason: reason,
    cancelled_by: userRole,
    cancelled_at: new Date().toISOString()
  });
}