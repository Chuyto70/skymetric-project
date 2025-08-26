"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin, Box, Search, FileText, CreditCard, Award, Plane, Ship } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { useState } from "react"

// ====================================================================
// Componente del Buscador Principal (Hero Section)
// ====================================================================
function DashboardHero() {
  const [searchData, setSearchData] = useState({
    origin: "SCL",
    destination: "USMIA",
    cargo: "500 kg",
  })

  return (
    <div className="relative w-full bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 text-white pt-20 pb-36">
      <div className="container mx-auto px-4 text-center z-10 relative">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">¿A dónde te gustaría enviar?</h1>
        <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
          Comienza a buscar para comparar, reservar y gestionar tu carga, todo en una sola plataforma.
        </p>
      </div>

      {/* Contenedor del Buscador */}
      <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 w-full max-w-6xl px-4 z-20">
        <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex flex-col lg:flex-row items-end gap-4 text-slate-900">
              {/* Campo Origen */}
              <div className="flex-1 w-full space-y-2">
                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-red-500" />
                  Origen
                </Label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Puerto/Aeropuerto de origen"
                    value={searchData.origin}
                    onChange={(e) => setSearchData({ ...searchData, origin: e.target.value })}
                    className="h-12 pl-4 pr-12 text-base font-medium border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-lg transition-all duration-200"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Badge variant="secondary" className="text-xs">
                      <Plane className="h-3 w-3 mr-1" />
                      SCL
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator orientation="vertical" className="h-16 hidden lg:block" />

              {/* Campo Destino */}
              <div className="flex-1 w-full space-y-2">
                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-blue-500" />
                  Destino
                </Label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Puerto/Aeropuerto de destino"
                    value={searchData.destination}
                    onChange={(e) => setSearchData({ ...searchData, destination: e.target.value })}
                    className="h-12 pl-4 pr-12 text-base font-medium border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-lg transition-all duration-200"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Badge variant="secondary" className="text-xs">
                      <Plane className="h-3 w-3 mr-1" />
                      MIA
                    </Badge>
                  </div>
                </div>
              </div>

              <Separator orientation="vertical" className="h-16 hidden lg:block" />

              {/* Campo Carga */}
              <div className="flex-1 w-full space-y-2">
                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                  <Box className="h-4 w-4 text-amber-500" />
                  Carga
                </Label>
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Peso, dimensiones"
                    value={searchData.cargo}
                    onChange={(e) => setSearchData({ ...searchData, cargo: e.target.value })}
                    className="h-12 pl-4 pr-12 text-base font-medium border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-lg transition-all duration-200"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <Badge variant="outline" className="text-xs text-slate-600">
                      kg
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Botón de Búsqueda */}
              <Button
                size="lg"
                className="w-full lg:w-auto h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
              >
                <Search className="h-5 w-5 mr-2" />
                Buscar rutas
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-100">
              <span className="text-sm text-slate-600 font-medium">Rutas populares:</span>
              <Button variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                <Ship className="h-3 w-3 mr-1" />
                SCL → MIA
              </Button>
              <Button variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                <Plane className="h-3 w-3 mr-1" />
                SCL → LAX
              </Button>
              <Button variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                <Ship className="h-3 w-3 mr-1" />
                VAL → NYC
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SVG de la Ola */}
      <div className="absolute bottom-0 left-0 w-full">
        <svg viewBox="0 0 1440 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M0 56.8433C120.833 80.3347 241.667 92.0799 362.5 92.0799C604.167 92.0799 725 21.3621 962.5 21.3621C1200 21.3621 1320.83 80.3347 1440 100V0H0V56.8433Z"
            className="fill-slate-50"
          ></path>
        </svg>
      </div>
    </div>
  )
}

// ====================================================================
// Componente Reutilizable para las Tarjetas de Información
// ====================================================================
interface InfoCardProps {
  icon: React.ElementType
  title: string
  description: string
  linkText: string
  linkHref: string
  features: string[]
  buttonText: string
  buttonHref: string
  iconColor?: string
  iconBgColor?: string
}

function InfoCard({
  icon: Icon,
  title,
  description,
  linkText,
  linkHref,
  features,
  buttonText,
  buttonHref,
  iconColor = "text-blue-600",
  iconBgColor = "bg-blue-50",
}: InfoCardProps) {
  return (
    <Card className="flex flex-col hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4 mb-3">
          <div className={`${iconBgColor} ${iconColor} p-3 rounded-xl shadow-sm`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-slate-800 leading-tight">{title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-0">
        <p className="text-slate-600 mb-6 text-sm leading-relaxed">
          {description}{" "}
          <Link
            href={linkHref}
            className="text-blue-600 font-medium hover:text-blue-700 hover:underline transition-colors"
          >
            {linkText}
          </Link>
          .
        </p>
        <div className="space-y-3">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-2 w-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full shadow-sm"></div>
              <span className="text-sm text-slate-600 font-medium">{feature}</span>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="pt-6">
        <Button
          asChild
          className="w-full h-11 font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
        >
          <Link href={buttonHref}>{buttonText}</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}

// ====================================================================
// PÁGINA PRINCIPAL DEL DASHBOARD
// ====================================================================
export default function ExporterDashboardPage() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <DashboardHero />

      <div className="container mx-auto px-4 pt-28 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <InfoCard
            icon={FileText}
            title="Gestiona tus embarques"
            description="Una vez que reserves tu primer embarque, te facilitamos la gestión"
            linkText="Saber más"
            linkHref="#"
            features={["Reservado", "En tránsito", "Entregado"]}
            buttonText="Reservar primer embarque"
            buttonHref="/exporter/search"
            iconColor="text-green-600"
            iconBgColor="bg-green-50"
          />
          <InfoCard
            icon={CreditCard}
            title="Gestiona tus pagos"
            description="Una vez que reserves un envío, mantente al día sobre tus facturas y pagos"
            linkText="Saber más"
            linkHref="#"
            features={["Abierto", "Pago pendiente", "Pagado"]}
            buttonText="Ver mis pagos"
            buttonHref="/exporter/payments"
            iconColor="text-purple-600"
            iconBgColor="bg-purple-50"
          />
          <InfoCard
            icon={Award}
            title="Crédito Skymetrics"
            description="¿Tu empresa lleva funcionando al menos 1 año? Aprovecha nuestros generosos términos de crédito"
            linkText="Contactar soporte"
            linkHref="#"
            features={["Términos flexibles", "Aprobación rápida", "Mayor capacidad"]}
            buttonText="Empezar"
            buttonHref="/exporter/credit"
            iconColor="text-amber-600"
            iconBgColor="bg-amber-50"
          />
        </div>
      </div>
    </div>
  )
}
