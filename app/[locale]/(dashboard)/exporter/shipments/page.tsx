
import { ShipmentsView } from "@/features/exporter/shipments-view";
import { ExporterShipment, MOCK_EXPORTER_SHIPMENTS } from "@/lib/types";

async function getExporterShipments(): Promise<ExporterShipment[]> {
    // Aquí llamarías a tu API
    return MOCK_EXPORTER_SHIPMENTS;
}

export default async function MyShipmentsPage() {
  // const t = await getTranslations("ExporterShipments"); // Para futuras traducciones
  const shipments = await getExporterShipments();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Mis Embarques</h1>
          <p className="text-muted-foreground">Gestiona y monitorea todos tus embarques activos y pasados.</p>
        </div>
        {/* Podríamos añadir un botón de acción principal si fuera necesario */}
      </div>
      
      {/* Aquí podrías añadir filtros si la lista crece mucho */}
      {/* <ShipmentFilters /> */}

      <ShipmentsView shipments={shipments} />
    </div>
  );
}