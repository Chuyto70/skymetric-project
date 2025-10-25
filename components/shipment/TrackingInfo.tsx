import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface TrackingInfoProps {
  trackingData: {
    status: string;
    location: string;
    lastUpdate: string;
    events: Array<{
      date: string;
      description: string;
      location: string;
    }>;
  };
}

export function TrackingInfo({ trackingData }: TrackingInfoProps) {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle>Información de Rastreo</CardTitle>
        <CardDescription>
          Última actualización: {new Date(trackingData.lastUpdate).toLocaleString('es-CL')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-medium">Estado actual:</span>
            <Badge variant="secondary">{trackingData.status}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium">Ubicación:</span>
            <span>{trackingData.location}</span>
          </div>
          <Separator />
          <div>
            <h4 className="font-medium mb-3">Historial de Eventos</h4>
            <div className="space-y-3">
              {trackingData.events.map((event, index: number) => (
                <div key={index} className="flex gap-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{event.description}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(event.date).toLocaleString('es-CL')} - {event.location}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}