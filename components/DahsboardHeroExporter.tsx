"use client"

import type React from "react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MapPin, Box, Search, Plane, Ship, Send } from "lucide-react"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import { getPromotion } from "@/lib/offers.actions"
import { Promotion } from "@/lib/types"
import AirportCombobox from "@/features/forwarder/offers/airport-select-content"
import { useRouter } from "next/navigation"
import { RequestCreationSidebar } from "@/features/exporter/request-creation-sidebar"

export default function DashboardHero() {
    const [loading, setLoading] = useState(true)
    const [masterData, setMasterData] = useState<Promotion | null>(null)
    const [isSidebarOpen, setIsSidebarOpen] = useState(false)
    const [searchData, setSearchData] = useState({
        origin: "",
        destination: "",
        cargo: 500,
    })

    const navigation = useRouter()

    const handleNavigation = () => {
        const queryParams = new URLSearchParams(window.location.search)
        queryParams.set("origin", searchData.origin)
        queryParams.set("destination", searchData.destination)
        queryParams.set("cargo", searchData.cargo.toString())

        navigation.push(`/exporter/search-space?${queryParams.toString()}`)
    }

    const handlePopularSearch = ({ origin, destination }: { origin: string, destination: string }) => {
        setSearchData({ ...searchData, origin, destination });
    };

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true)
            try {
                const data = await getPromotion()
                setMasterData(data.data)
            } catch (error) {
                console.error("Error fetching promotion data:", error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [])

    return (
        <>
            <div className="relative w-full bg-gradient-to-br from-blue-700 via-blue-800 to-blue-900 text-white pt-20 pb-36">
                <div className="container mx-auto px-4 text-center z-10 relative">
                    <h1 className="text-4xl md:text-6xl font-bold mb-4 tracking-tight">¿A dónde te gustaría enviar?</h1>
                    <p className="text-xl text-blue-100 max-w-3xl mx-auto leading-relaxed">
                        Comienza a buscar para comparar, reservar y gestionar tu carga, todo en una sola plataforma.
                    </p>
                </div>

                {/* Contenedor del Buscador */}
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
                                    <div className="relative">
                                        <AirportCombobox
                                            airports={masterData?.airports || []}
                                            isLoading={loading}
                                            onSelect={(airport) => setSearchData({ ...searchData, origin: airport })}
                                            placeholder="Aeropuerto de origen"
                                            value={searchData.origin}
                                        />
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
                                        <AirportCombobox
                                            airports={masterData?.airports || []}
                                            isLoading={loading}
                                            onSelect={(airport) => setSearchData({ ...searchData, destination: airport })}
                                            placeholder="Aeropuerto de destino"
                                            value={searchData.destination}
                                        />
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
                                            type="number"
                                            placeholder="Peso (kg)"
                                            min={0}
                                            value={searchData.cargo}
                                            onChange={(e) => setSearchData({ ...searchData, cargo: Number(e.target.value) })}
                                            className="h-9 pl-4 pr-12 text-base font-medium border-2 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20 rounded-lg transition-all duration-200"
                                        />
                                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                            <Badge variant="outline" className="text-xs text-slate-600">
                                                kg
                                            </Badge>
                                        </div>
                                    </div>
                                </div>

                                {/* Botones de Acción */}
                                <Button
                                    size="sm"
                                    disabled={loading || !searchData.origin || !searchData.destination || !searchData.cargo}
                                    onClick={handleNavigation}
                                    className="w-full lg:w-auto h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                                >
                                    <Search className="h-5 w-5 mr-2" />
                                    Buscar rutas
                                </Button>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setIsSidebarOpen(true)}
                                    className="w-full lg:w-auto h-12 px-8 bg-white text-blue-600 border-blue-600 hover:bg-blue-50 font-semibold rounded-lg shadow-lg transition-all duration-200"
                                >
                                    <Send className="h-5 w-5 mr-2" />
                                    Publicar Solicitud
                                </Button>
                            </div>

                            {!loading && masterData && masterData.airports.length > 3 && <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-100">
                                <span className="text-sm text-slate-600 font-medium">Rutas populares:</span>
                                <Button
                                    onClick={() => handlePopularSearch({ origin: `${masterData.airports[0].airport_id}`, destination: `${masterData.airports[1].airport_id}` })}
                                    variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                                    <Ship className="h-3 w-3 mr-1" />
                                    {masterData.airports[0]?.iata_code} → {masterData.airports[1]?.iata_code}
                                </Button>
                                <Button
                                    onClick={() => handlePopularSearch({ origin: `${masterData.airports[2].airport_id}`, destination: `${masterData.airports[3].airport_id}` })}
                                    variant="ghost" size="sm" className="h-7 px-3 text-xs hover:bg-blue-50 hover:text-blue-700">
                                    <Plane className="h-3 w-3 mr-1" />
                                    {masterData.airports[2]?.iata_code} → {masterData.airports[3]?.iata_code}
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
            {masterData && <RequestCreationSidebar open={isSidebarOpen} setOpen={setIsSidebarOpen} dataPromotion={masterData} offer={null} />}
        </>
    )
}
