import { Order } from "./types";

export type DocumentView =
  | 'exporter_wait'
  | 'exporter_upload'
  | 'forwarder_validate'
  | 'forwarder_upload'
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

  return 'default'; // Fallback
}