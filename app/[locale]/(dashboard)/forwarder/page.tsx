import { RequestCard } from "@/features/exporter/request-card";
import { MOCK_REQUESTS  } from "@/features/forwarder/offers/mockdata";
import DashboardLayout from "../Layout";

export default function ForwarderPage() {
  return (
    <DashboardLayout>

      <div className="p-4 md:p-8 ">
        <h1 className="text-3xl font-bold tracking-tight mb-6 text-primary">Solicitudes de espacio disponible</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {MOCK_REQUESTS.map((request) => (
            <RequestCard key={request.id} request={request}  />
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}