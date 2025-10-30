import { Order } from "./types";

export type DocumentView =
  | 'exporter_wait'
  | 'exporter_upload'
  | 'forwarder_validate'
  | 'forwarder_upload'
  | 'forwarder_confirm_arrival'
  | 'forwarder_issue_documents'
  | 'forwarder_send_pre_alert'
  | 'forwarder_confirm_departure'
  | 'forwarder_confirm_arrival_destination'
  | 'default';

export function getDocumentView(order: Order, userRole: string): DocumentView {
  const currentStep = order.estado.step;
  const currentStatus = order.estado.status_name;

  // Step 1: exporter_documents - Exporter uploads, Forwarder validates
  if (currentStep === 1) {
    if (userRole === 'exporter' && currentStatus === 'exporter_documents') {
      return 'exporter_upload'; // Exporter uploads documents
    }
    if (userRole === 'forwarder' && currentStatus === 'exporter_documents') {
      return 'forwarder_validate'; // Forwarder validates exporter documents
    }
  }

  // Step 2: exporter_documents_confirmed - Forwarder uploads documents
  if (currentStep === 2) {
    if (userRole === 'exporter' && currentStatus === 'exporter_documents_confirmed') {
      return 'exporter_wait'; // Exporter waits for forwarder
    }
    if (userRole === 'forwarder' && currentStatus === 'exporter_documents_confirmed') {
      return 'forwarder_upload'; // Forwarder uploads documents
    }
  }

  // Step 3: airport_arrival - Forwarder confirms truck arrival
  if (currentStep === 3) {
    if (userRole === 'exporter' && currentStatus === 'airport_arrival') {
      return 'exporter_wait'; // Exporter waits for forwarder
    }
    if (userRole === 'forwarder' && currentStatus === 'airport_arrival') {
      return 'forwarder_confirm_arrival'; // Forwarder confirms arrival
    }
  }

  // Step 4: truck_unloaded - Forwarder issues documents (AWB, manifest, etc.)
  if (currentStep === 4) {
    if (userRole === 'exporter' && currentStatus === 'truck_unloaded') {
      return 'exporter_wait'; // Exporter waits for forwarder
    }
    if (userRole === 'forwarder' && currentStatus === 'truck_unloaded') {
      return 'forwarder_issue_documents'; // Forwarder uploads AWB, manifest, etc.
    }
  }

  // Step 5: forwarder_documents_issued - Forwarder sends pre-alert
  if (currentStep === 5) {
    if (userRole === 'exporter' && currentStatus === 'forwarder_documents_issued') {
      return 'exporter_wait'; // Exporter waits for forwarder
    }
    if (userRole === 'forwarder' && currentStatus === 'forwarder_documents_issued') {
      return 'forwarder_send_pre_alert'; // Forwarder sends pre-alert
    }
  }

  // Step 6: pre_alert_sent - Forwarder confirms cargo departure
  if (currentStep === 6) {
    if (userRole === 'exporter' && currentStatus === 'pre_alert_sent') {
      return 'exporter_wait'; // Exporter waits for forwarder
    }
    if (userRole === 'forwarder' && currentStatus === 'pre_alert_sent') {
      return 'forwarder_confirm_departure'; // Forwarder confirms departure
    }
  }

  // Step 7: cargo_departed - Forwarder confirms cargo arrival at destination
  if (currentStep === 7) {
    if (userRole === 'exporter' && currentStatus === 'cargo_departed') {
      return 'exporter_wait'; // Exporter waits for forwarder
    }
    if (userRole === 'forwarder' && currentStatus === 'cargo_departed') {
      return 'forwarder_confirm_arrival_destination'; // Forwarder confirms arrival
    }
  }

  return 'default'; // Fallback
}