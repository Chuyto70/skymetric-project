import { useState } from 'react';

export function useTracking() {
  const [loading, setLoading] = useState(false);
  const [trackingData, setTrackingData] = useState<{
    status: string;
    location: string;
    lastUpdate: string;
    events: Array<{
      date: string;
      description: string;
      location: string;
    }>;
  } | null>(null);

  const handleTrackShipment = async () => {
    setLoading(true);

    // Simulate API delay
    setTimeout(() => {
      setTrackingData({
        status: "En tránsito",
        location: "Miami International Airport (MIA)",
        lastUpdate: new Date().toISOString(),
        events: [
          { date: "2025-10-22T08:00:00Z", description: "Carga recibida en aeropuerto origen", location: "SCL" },
          { date: "2025-10-22T10:30:00Z", description: "Despegue del vuelo", location: "SCL" },
          { date: "2025-10-22T14:15:00Z", description: "Aterrizaje en MIA", location: "MIA" },
          { date: "2025-10-22T15:45:00Z", description: "Carga descargada y en tránsito aduanal", location: "MIA" }
        ]
      });
      setLoading(false);
    }, 1500);
  };

  return { trackingData, loading, handleTrackShipment };
}