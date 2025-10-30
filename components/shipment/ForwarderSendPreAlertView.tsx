import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Plane, Loader2, Clock, Upload, CheckCircle, AlertTriangle, Download } from "lucide-react";
import { sendPreAlert, processNextStep, getPreAlertStatus, PreAlertStatusResponse } from "@/lib/order-detail.actions";
import { toast } from "sonner";

interface ForwarderSendPreAlertViewProps {
  orderId: string;
}

interface PreAlertResponse {
  file_path: string;
  hours_until_flight: number;
  message: string;
  uploaded_at: string;
  uploaded_by: string;
  warnings?: Array<{
    hours_until_flight: number;
    level: string;
    message: string;
    recommended_window: string;
  }>;
}


export function ForwarderSendPreAlertView({ orderId }: ForwarderSendPreAlertViewProps) {
  const [uploading, setUploading] = useState(false);
  const [preAlertSent, setPreAlertSent] = useState(false);
  const [preAlertData, setPreAlertData] = useState<PreAlertResponse | null>(null);
  const [preAlertStatus, setPreAlertStatus] = useState<PreAlertStatusResponse | null>(null);
  const [advancing, setAdvancing] = useState(false);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load pre-alert status on component mount
  useEffect(() => {
    const loadPreAlertStatus = async () => {
      setLoading(true);
      try {
        const result = await getPreAlertStatus(orderId);
        console.log("RESULT", result);
        
        if (result.ok && result.data) {
          setPreAlertStatus(result.data);
          setPreAlertSent(result.data.has_pre_alert);

          // If pre-alert exists, populate the data for display
          if (result.data.has_pre_alert) {
            setPreAlertData({
              file_path: result.data.file_path || '',
              hours_until_flight: result.data.hours_until_flight,
              message: 'Pre-alerta ya subida',
              uploaded_at: result.data.uploaded_at || '',
              uploaded_by: result.data.uploaded_by_name || ''
            });
          }
        }
      } catch (error) {
        console.error('Error loading pre-alert status:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPreAlertStatus();
  }, [orderId]);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!allowedTypes.includes(file.type)) {
      toast.error('Tipo de archivo no válido. Solo se permiten PDF, Word y Excel.');
      return;
    }

    setUploading(true);
    try {
      const result = await sendPreAlert(orderId, file);
      if (result.ok && result.data) {
        setPreAlertData(result.data);
        setPreAlertSent(true);
        toast.success(result.data.message || 'Pre-alerta subida exitosamente');
      } else {
        toast.error(result.error || 'Error al subir la pre-alerta');
      }
    } catch (error) {
      toast.error('Error inesperado al subir la pre-alerta');
    } finally {
      setUploading(false);
    }
  };

  const handleAdvanceToNextStep = async () => {
    setAdvancing(true);
    try {
      const result = await processNextStep(orderId);
      if (result.ok) {
        toast.success('Paso avanzado exitosamente');
        setTimeout(() => window.location.reload(), 1000);
      } else {
        toast.error(result.error || 'Error al avanzar al siguiente paso');
      }
    } catch (error) {
      toast.error('Error inesperado al avanzar al siguiente paso');
    } finally {
      setAdvancing(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-4">
          <Plane className="h-6 w-6 text-purple-600" />
          <h3 className="text-lg font-medium text-purple-800">Enviar Pre-Alerta de Vuelo</h3>
        </div>
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-900 mx-auto"></div>
          <p className="text-sm text-purple-600 mt-2">Cargando estado de pre-alerta...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
      <div className="flex items-center gap-3 mb-4">
        <Plane className="h-6 w-6 text-purple-600" />
        <h3 className="text-lg font-medium text-purple-800">Enviar Pre-Alerta de Vuelo</h3>
      </div>

      <div className="bg-purple-100 border border-purple-200 rounded-lg p-4 mb-4">
        <div className="flex items-center gap-2 text-purple-800 mb-2">
          <Clock className="h-4 w-4" />
          <span className="font-medium">Validación de tiempo</span>
        </div>
        <p className="text-sm text-purple-700">
          La pre-alerta debe enviarse al menos 4 horas antes del horario de vuelo programado.
          El sistema validará automáticamente que se cumpla este requisito.
        </p>
        {preAlertStatus && (
          <div className="mt-2 p-2 bg-white rounded border">
            <p className="text-xs text-purple-600">
              <strong>Horas hasta vuelo:</strong> {preAlertStatus.hours_until_flight.toFixed(1)} horas
            </p>
            <p className="text-xs text-purple-600">
              <strong>Estado de tiempo:</strong> {preAlertStatus.timing_status}
            </p>
          </div>
        )}
      </div>

      {!preAlertSent ? (
        <>
          <p className="text-purple-700 mb-6">
            Suba el archivo de pre-alerta (PDF, Word o Excel) que será enviado a todos los interesados
            sobre el vuelo programado.
          </p>

          <div className="space-y-4">
            <div className="border-2 border-dashed border-purple-300 rounded-lg p-4">
              <div className="text-center">
                <Upload className="mx-auto h-8 w-8 text-purple-400 mb-2" />
                <p className="text-sm text-purple-600 mb-2">Archivo de Pre-Alerta</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx"
                />
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading }
                  className="border-purple-300 text-purple-700 hover:bg-purple-50"
                >
                  {uploading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-2 h-4 w-4" />
                  )}
                  {uploading ? 'Subiendo...' : 'Seleccionar Archivo'}
                </Button>
                {/*!preAlertStatus?.can_upload && (
                  <p className="text-xs text-red-600 mt-2">
                    No se puede subir pre-alerta en este momento
                  </p>
                )*/}
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <div className="flex items-center gap-2 text-green-800 mb-2">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Pre-alerta subida exitosamente</span>
            </div>
            <p className="text-sm text-green-700">
              Archivo: {preAlertData?.file_path.split('/').pop()}
            </p>
            <p className="text-sm text-green-700">
              Horas hasta el vuelo: {preAlertData?.hours_until_flight?.toFixed(1)} horas
            </p>
            {preAlertStatus?.uploaded_by_name && (
              <p className="text-sm text-green-700">
                Subido por: {preAlertStatus.uploaded_by_name}
              </p>
            )}
            {preAlertStatus?.download_url && (
              <Button
                size="sm"
                variant="outline"
                className="mt-2 border-green-300 text-green-700 hover:bg-green-50"
                onClick={() => window.open(preAlertStatus.download_url, '_blank')}
              >
                <Download className="mr-2 h-4 w-4" />
                Descargar Pre-Alerta
              </Button>
            )}
          </div>

          {preAlertData?.warnings && preAlertData.warnings.length > 0 && (
            <Alert className="mb-4">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {preAlertData.warnings.map((warning, index) => (
                  <div key={index} className="mb-2">
                    <strong>{warning.level}:</strong> {warning.message}
                    <br />
                    <small>Ventana recomendada: {warning.recommended_window}</small>
                  </div>
                ))}
              </AlertDescription>
            </Alert>
          )}

          <p className="text-purple-700 mb-6">
            La pre-alerta ha sido subida exitosamente. Ahora puede avanzar al siguiente paso del proceso.
          </p>

          <Button
            onClick={handleAdvanceToNextStep}
            disabled={advancing}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white"
          >
            {advancing ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <Plane className="mr-2 h-5 w-5" />
            )}
            {advancing ? 'Avanzando...' : 'Avanzar al Siguiente Paso'}
          </Button>
        </>
      )}
    </div>
  );
}