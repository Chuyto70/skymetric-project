import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Upload, Eye, Download } from "lucide-react";
import { Order } from "@/lib/types";
import { OrderDocument } from "@/lib/order-detail.actions";
import { mockOrderDocuments } from "@/data/mockdata";

interface DocumentsSectionProps {
  order: Order;
  documents: OrderDocument[];
}

export function DocumentsSection({ order, documents }: DocumentsSectionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documentos</CardTitle>
        <CardDescription>
          {documents.length > 0 ? `${documents.length} documento(s) subido(s)` : 'No hay documentos subidos'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {/* Document Upload Section for Created state */}
          {order.estado.status_name === 'Created' && (
            <div className="space-y-3">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Factura Comercial</p>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir Archivo
                  </Button>
                </div>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Packing List</p>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir Archivo
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Document Upload Section for Exporter */}
          {order.estado.status_name === 'created' && (
            <div className="space-y-3">
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Factura</p>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir Archivo
                  </Button>
                </div>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <FileText className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Packing List</p>
                  <Button size="sm" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Subir Archivo
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Documents List from API */}
          {mockOrderDocuments && (
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Documentos Subidos</h4>
              {mockOrderDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm font-medium">{doc.file_path.split('/').pop()}</p>
                      <p className="text-xs text-gray-500">
                        {doc.document_type.name} • Subido {new Date(doc.uploaded_at).toLocaleDateString('es-CL')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={
                      doc.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                    }>
                      {doc.is_active ? 'Activo' : 'Inactivo'}
                    </Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Legacy Document Status Display (fallback) */}
          {documents.length === 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Factura</span>
                {order.documents?.invoice ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Packing List</span>
                {order.documents?.packing_list ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-green-100 text-green-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">HAWB</span>
                {order.documents?.hawb ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Manifest</span>
                {order.documents?.manifest ? (
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">✓</Badge>
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Prealerta</span>
                {order.pre_alert_sent ? (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800">✓</Badge>
                ) : (
                  <Badge variant="secondary">Pendiente</Badge>
                )}
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}