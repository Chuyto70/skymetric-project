"use client";

import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { RequestsView } from "@/features/exporter/requests-view";
import { getRequests } from "@/lib/requests.actions";
import { getPromotion } from "@/lib/offers.actions";
import { useEffect, useState } from "react";
import { RequestCreationSidebar } from "@/features/exporter/request-creation-sidebar";
import { IRequest_V2, Promotion } from "@/lib/types";

export default function MyRequestsPage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [rawRequests, setRawRequests] = useState<IRequest_V2[]>([]);
  const [masterData, setMasterData] = useState<Promotion | null>(null);

  useEffect(() => {
    async function fetchData() {
      const [requestsResponse, masterDataResponse] = await Promise.all([
        getRequests(),
        getPromotion(),
      ]);
      setRawRequests(requestsResponse.data);
      setMasterData(masterDataResponse.data);
    }
    fetchData();
  }, []);

  if (!masterData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mis Solicitudes de Espacio</h1>
          <p className="text-muted-foreground">Gestiona todas las solicitudes que has publicado en el marketplace.</p>
        </div>
        <Button onClick={() => setIsSidebarOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Publicar Nueva Solicitud
        </Button>
      </div>
      
      <RequestsView requests={rawRequests} masterData={masterData} />

      <RequestCreationSidebar
        open={isSidebarOpen}
        setOpen={setIsSidebarOpen}
        dataPromotion={masterData}
      />
    </div>
  );
}