
# Skymetrics Application Context

## Project Overview

Skymetrics is a web application built with Next.js that serves as a marketplace for air freight logistics. It connects two main types of users: **Exporters**, who need to ship goods, and **Freight Forwarders**, who offer shipping capacity on airplanes.

The platform allows exporters to post shipping requests, search for available freight offers, and manage their shipments. Forwarders can publish their available capacity (offers), receive requests from exporters, and manage the resulting orders.

The application is internationalized, supporting English and Spanish.

## Technologies

- **Framework**: Next.js 15 (with App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS with `shadcn/ui` for the component library (built on Radix UI).
- **State Management**: Zustand
- **Forms**: React Hook Form with Zod for validation.
- **API Communication**: Axios, with server-side logic encapsulated in Next.js Server Actions.
- **Internationalization (i18n)**: `next-intl`
- **Linting**: ESLint

## Project Structure

The project follows a feature-based organization within the Next.js App Router structure.

- `app/[locale]/`: The root of the application, with dynamic routing for locales.
  - `(auth)/`: Contains authentication pages (Login, Register).
  - `(dashboard)/`: Contains the main application dashboards, separated by user role.
    - `exporter/`: Pages and views specific to the Exporter role.
    - `forwarder/`: Pages and views specific to the Forwarder role.
- `components/`: Shared, reusable UI components.
  - `shipment/`: A key folder with components for the shipment detail page, recently refactored for clarity. Examples: `DocumentsSection.tsx`, `DocumentUploadSection.tsx`, `ForwarderValidationView.tsx`, `RevertDialog.tsx`.
- `features/`: Contains larger, feature-specific components and logic, organized by domain.
- `lib/`: Core application logic.
  - `api.ts`: Axios instance configuration.
  - `*.actions.ts`: Server Actions files, which contain the primary logic for interacting with the backend API.
  - `schemas.ts`: Zod schemas for validation.
  - `types.ts`: TypeScript type definitions.
  - `utils.ts`: Utility functions.
  - `view-logic.ts`: Contains logic to determine which UI to show based on application state (e.g., `getDocumentView`).
- `hooks/`: Custom React hooks for client-side logic (e.g., `useDocumentUpload`, `useShipmentActions`).
- `messages/`: JSON files for internationalization.
- `store/`: Zustand store definitions.

## Core Functionalities

### 1. Authentication
- Users can register as either an "Exporter" or a "Forwarder".
- Login is handled via email and password.
- The user session and role are stored in an HTTP-only cookie.
- `lib/auth.actions.ts` contains the server actions for `login`, `register`, and `logout`.

### 2. Exporter Role
- **Dashboard**: View an overview of their activities.
- **Create Requests**: Create a "shipping request" with cargo details, destination, etc.
- **Search Offers**: Search for public offers made by forwarders.
- **Manage Requests**: View their created requests and proposals received from forwarders.
- **Accept/Reject Proposals**: Accept a forwarder's proposal to create an **Order**.

### 3. Forwarder Role
- **Dashboard**: View an overview of their activities.
- **Create Offers**: Create "offers" for available cargo space.
- **Manage Offers**: View and manage their created offers.
- **View Requests**: View public requests from exporters and submit proposals.
- **Manage Incoming Requests**: Manage requests for their offers.

### 4. Shipment/Order Lifecycle
- An **Order** is created when an Exporter accepts a Forwarder's offer.
- The order progresses through a state machine defined in `lib/order-state.actions.ts`.
- **New State Machine**: The states are now more granular, e.g., `created`, `exporter_documents`, `exporter_documents_confirmed`, `airport_arrival`, etc.
- **Document Flow**:
  1.  **Exporter Upload**: At the `exporter_documents` state, the exporter uploads required documents.
  2.  **Forwarder Validation**: The forwarder reviews and validates these documents.
  3.  **Forwarder Upload**: At the `exporter_documents_confirmed` state, the forwarder uploads their own set of documents.
- **State Reversion**: A new feature allows users (with specific permissions) to revert an order to its previous state. This is handled by the `revertState` function in `lib/order-state.actions.ts`, and the UI is implemented in `components/shipment/RevertDialog.tsx`.
- `lib/order-detail.actions.ts` and `lib/order-state.actions.ts` contain the core logic for managing an order's state, documents, and progression.

## Key Components and Logic

- **Server Actions (`lib/*.actions.ts`)**: The backbone of the application's logic, handling all backend communication.
- **`components/shipment/DocumentsSection.tsx`**: This component has been refactored to be a coordinator. It uses the `getDocumentView` function from `lib/view-logic.ts` to decide which view to render (`exporter_upload`, `forwarder_validate`, etc.) based on the order's state and the current user's role.
- **`lib/view-logic.ts`**: A new file that decouples display logic from components. It determines which UI variation should be shown based on complex state rules.
- **`lib/order-state.actions.ts`**: Manages the order state machine. It defines valid transitions, permissions for each transition, and includes the new `revertState` logic.
- **Order Details Page (`app/[locale]/(dashboard)/shipments/[order_id]/page.tsx`)**: The main page for managing a shipment, which heavily relies on the `DocumentsSection.tsx` component.

## Internationalization (i18n)

- The `next-intl` library is used.
- The locale is part of the URL (e.g., `/en/...`, `/es/...`).
- Translation strings are stored in `messages/en.json` and `messages/es.json`.
- The `useTranslations` hook is used in components to get the correct strings.

## API Communication

- An `apiClient` (Axios instance) is defined in `lib/api.ts`.
- This client is used within the Server Actions (`lib/*.actions.ts`) to make calls to the backend API.
- Client-side components do **not** call the API directly. They call the server actions, which then call the API. This keeps all API logic and credentials on the server side, improving security and organization.
