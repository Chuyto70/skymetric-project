"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin, Box, Plane, PlusCircle } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import { getPromotion } from "@/lib/offers.actions"
import { Promotion } from "@/lib/types"
import AirportCombobox from "@/features/forwarder/offers/airport-select-content"
import { useRouter } from "next/navigation"

// ====================================================================
// Componente del Hero para el Dashboard del Forwarder
// ====================================================================
export default function DashboardHeroForwarder() {
    const [loading, setLoading] = useState(true)
    const [masterData, setMasterData] = useState<Promotion["airports"]>([])
    const [offerData, setOfferData] = useState({
        origin: "",
        destination: "",
        cargo: 500,
    })

    const navigation = useRouter()

    /**
     * Navega a la página de creación de ofertas, pasando los datos
     * del formulario como parámetros de búsqueda para pre-rellenar los campos.
     */
    const handleNavigationToCreateOffer = () => {
        const queryParams = new URLSearchParams()
        queryParams.set("origin", offerData.origin)
        queryParams.set("destination", offerData.destination)
        queryParams.set("cargo", offerData.cargo.toString())
        
        // Redirige al formulario para crear una nueva oferta
        navigation.push(`/forwarder/offers/new?${queryParams.toString()}`)
    }

    /**
     * Pre-rellena el formulario con una ruta popular seleccionada.
     */
    const handlePopularRouteClick = ({ origin, destination }: { origin: string, destination: string }) => {
        setOfferData({ ...offerData, origin, destination });
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const data = await getPromotion()
                if (data?.data?.airports) {
                   setMasterData(data.data.airports)
                }
            } catch (error) {
                console.error("Error fetching promotion data:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    return (
        <div className="relative w-full bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 text-white pt-20 pb-36">
            <div className="container mx-auto px-4 text-center z-10 relative">
                <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">Ofrece tu espacio de carga al mundo</h1>
                <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
                  Publica tus rutas y capacidades disponibles para conectar con exportadores que necesitan mover su mercancía.
                </p>
            </div>

            {/* Contenedor del Creador de Ofertas */}
            <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-full max-w-6xl px-4 z-20">
                <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
                    <CardContent className="p-6">
                        <div className="flex flex-col lg:flex-row items-end gap-4 text-slate-900">
                            {/* Campo Origen */}
                            <div className="flex-1 w-full space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-red-500" />
                                    Origen
                                </Label>
                                <AirportCombobox
                                    airports={masterData}
                                    isLoading={loading}
                                    onSelect={(airportId) => setOfferData({ ...offerData, origin: airportId })}
                                    placeholder="Aeropuerto de origen"
                                    value={offerData.origin}
                                />
                            </div>

                            <Separator orientation="vertical" className="h-16 hidden lg:block" />

                            {/* Campo Destino */}
                            <div className="flex-1 w-full space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <MapPin className="h-4 w-4 text-blue-500" />
                                    Destino
                                </Label>
                                <AirportCombobox
                                    airports={masterData}
                                    isLoading={loading}
                                    onSelect={(airportId) => setOfferData({ ...offerData, destination: airportId })}
                                    placeholder="Aeropuerto de destino"
                                    value={offerData.destination}
                                />
                            </div>

                            <Separator orientation="vertical" className="h-16 hidden lg:block" />

                            {/* Campo Carga */}
                            <div className="flex-1 w-full space-y-2">
                                <Label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                                    <Box className="h-4 w-4 text-amber-500" />
                                    Capacidad Total
                                </Label>
                                <div className="relative">
                                    <Input
                                        type="number"
                                        placeholder="Peso (kg)"
                                        min={0}
                                        value={offerData.cargo}
                                        onChange={(e) => setOfferData({ ...offerData, cargo: Number(e.target.value) })}
                                        className="h-9 pl-4 pr-12 text-base font-medium border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-lg transition-all duration-200"
                                    />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        <Badge variant="outline" className="text-xs text-slate-600">kg</Badge>
                                    </div>
                                </div>
                            </div>

                            {/* Botón de Crear Oferta */}
                            <Button
                                size="sm"
                                disabled={loading || !offerData.origin || !offerData.destination || !offerData.cargo}
                                onClick={handleNavigationToCreateOffer}
                                className="w-full lg:w-auto h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                            >
                                <PlusCircle className="h-5 w-5 mr-2" />
                                Crear Oferta
                            </Button>
                        </div>

                        {!loading && masterData.length >= 4 && <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-100">
                            <span className="text-sm text-slate-600 font-medium">Rutas populares:</span>
                            <Button 
                                onClick={() => handlePopularRouteClick({ origin: `${masterData[0].airport_id}`, destination: `${masterData[1].airport_id}` })}
                                variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                                <Plane className="h-3 w-3 mr-1" />
                                {masterData[0]?.iata_code} → {masterData[1]?.iata_code}
                            </Button>
                            <Button
                                onClick={() => handlePopularRouteClick({ origin: `${masterData[2].airport_id}`, destination: `${masterData[3].airport_id}` })}
                                variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                                <Plane className="h-3 w-3 mr-1" />
                                {masterData[2]?.iata_code} → {masterData[3]?.iata_code}
                            </Button>
                        </div>}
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
