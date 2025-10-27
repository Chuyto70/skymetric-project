/* eslint-disable @typescript-eslint/no-explicit-any */
"use server";

import { Order, OrderState } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { getCurrentUserRole, hasPermission } from "./auth.utils";

// State transition definitions
const STATE_TRANSITIONS: Record<OrderState, { next: OrderState[]; allowedRoles: string[] }> = {
  created: {
    next: ['exporter_documents', 'cancelled'],
    allowedRoles: ['exporter']
  },
  exporter_documents: {
    next: ['exporter_documents_confirmed', 'cancelled'],
    allowedRoles: ['forwarder']
  },
  exporter_documents_confirmed: {
    next: ['airport_arrival', 'cancelled'],
    allowedRoles: ['forwarder']
  },
  airport_arrival: {
    next: ['truck_unloaded', 'cancelled'],
    allowedRoles: ['forwarder']
  },
  truck_unloaded: {
    next: ['forwarder_documents_issued', 'cancelled'],
    allowedRoles: ['forwarder']
  },
  forwarder_documents_issued: {
    next: ['pre_alert_sent', 'cancelled'],
    allowedRoles: ['forwarder']
  },
  pre_alert_sent: {
    next: ['cargo_departed', 'cancelled'],
    allowedRoles: ['forwarder']
  },
  cargo_departed: {
    next: ['cargo_landed'],
    allowedRoles: ['forwarder']
  },
  cargo_landed: {
    next: ['audited'],
    allowedRoles: ['forwarder']
  },
  audited: {
    next: [],
    allowedRoles: []
  },
  cancelled: {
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
    case 'exporter_documents':
      if (!validateDocumentsSubmitted(order)) {
        return 'Invoice and packing list documents are required';
      }
      break;
    case 'truck_unloaded':
      if (!validateTruckUnloaded(order)) {
        return 'Verified capacity must be within ±10% of requested capacity';
      }
      break;
    case 'forwarder_documents_issued':
      if (!validateForwarderDocuments(order)) {
        return 'HAWB and manifest documents are required';
      }
      break;
    case 'pre_alert_sent':
      const flightTime = new Date(order.original_offer.flight_departure_date);
      if (!validatePreAlert(order, flightTime)) {
        return 'Pre-alert must be sent at least 4 hours before flight';
      }
      break;
    case 'cargo_departed':
      if (!validateCargoLoaded(order)) {
        return 'Pre-alert must be sent before loading cargo';
      }
      break;
    case 'cancelled':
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
  return transitionOrderState(orderId, 'exporter_documents', { documents });
}

export async function confirmExporterDocuments(orderId: string) {
  // This function is now deprecated - use processNextStep from order-detail.actions.ts instead
  // Keeping for backward compatibility but it should not be used
  return transitionOrderState(orderId, 'exporter_documents_confirmed', { confirmed_by: 'forwarder' });
}

export async function confirmTruckArrival(orderId: string) {
  return transitionOrderState(orderId, 'airport_arrival');
}

export async function registerUnload(orderId: string, verifiedCapacity: number) {
  return transitionOrderState(orderId, 'truck_unloaded', { verified_capacity: verifiedCapacity });
}

export async function submitForwarderDocuments(orderId: string, documents: { hawb: boolean; manifest: boolean }) {
  return transitionOrderState(orderId, 'forwarder_documents_issued', { documents });
}

export async function sendPreAlert(orderId: string) {
  return transitionOrderState(orderId, 'pre_alert_sent', { pre_alert_sent: true });
}

export async function confirmCargoLoaded(orderId: string) {
  return transitionOrderState(orderId, 'cargo_departed');
}

export async function confirmDelivery(orderId: string) {
  return transitionOrderState(orderId, 'audited');
}

export async function cancelOrder(orderId: string, reason: string) {
  const userRole = await getCurrentUserRole();
  if (!userRole) {
    return { ok: false, error: 'User not authenticated' };
  }
  return transitionOrderState(orderId, 'cancelled', {
    cancellation_reason: reason,
    cancelled_by: userRole,
    cancelled_at: new Date().toISOString()
  });
}

export async function revertState(orderId: string, reason: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const userRole = await getCurrentUserRole();
    if (!userRole) {
      return { ok: false, error: 'User not authenticated' };
    }

    // Get current order
    const currentOrder = await getOrderById(orderId);
    if (!currentOrder) {
      return { ok: false, error: 'Order not found' };
    }

    const currentState = currentOrder.estado.status_name as OrderState;

    // Check if user can revert from current state
    if (userRole === 'exporter' && currentState !== 'exporter_documents_confirmed') {
      return { ok: false, error: 'Exportador solo puede revertir desde el estado de documentos confirmados' };
    }

    if (userRole === 'forwarder' && !['exporter_documents_confirmed', 'airport_arrival', 'truck_unloaded', 'forwarder_documents_issued', 'pre_alert_sent'].includes(currentState)) {
      return { ok: false, error: 'Forwarder no puede revertir desde este estado' };
    }

    // Determine previous state
    let previousState: OrderState;
    switch (currentState) {
      case 'exporter_documents_confirmed':
        previousState = 'exporter_documents';
        break;
      case 'airport_arrival':
        previousState = 'exporter_documents_confirmed';
        break;
      case 'truck_unloaded':
        previousState = 'airport_arrival';
        break;
      case 'forwarder_documents_issued':
        previousState = 'truck_unloaded';
        break;
      case 'pre_alert_sent':
        previousState = 'forwarder_documents_issued';
        break;
      default:
        return { ok: false, error: 'No se puede revertir desde este estado' };
    }

    // Update order state to previous state
    const updatedOrder = await updateOrderState(orderId, previousState, {
      reverted_by: userRole,
      revert_reason: reason,
      reverted_at: new Date().toISOString()
    });

    // Revalidate paths
    revalidatePath('/exporter/shipments');
    revalidatePath('/forwarder/orders');

    return { ok: true };
  } catch (error) {
    console.error('Error reverting order state:', error);
    return { ok: false, error: 'Internal server error' };
  }
}