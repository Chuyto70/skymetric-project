'use client';

import * as React from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

export function ShipmentFilters() {
  const [date, setDate] = React.useState<Date | undefined>();
  const [destination, setDestination] = React.useState<string>("");
  const [productType, setProductType] = React.useState<string>("");
  const [status, setStatus] = React.useState<string>("");

  return (
    <Card className="p-8 rounded-2xl shadow-md bg-white">
      <h2 className="text-xl font-bold text-[#2d2d2d]">Filtrar envíos</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Fecha */}
        <div>
          <Label className="mb-2 block">Fecha</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left font-normal">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "dd/MM/yyyy") : <span className="text-muted-foreground">Selecciona fecha</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <input
                type="date"
                className="p-2 border rounded"
                value={date ? format(date, "yyyy-MM-dd") : ""}
                onChange={e => setDate(e.target.value ? new Date(e.target.value) : undefined)}
              />
            </PopoverContent>
          </Popover>
        </div>
        {/* Destino */}
        <div>
          <Label className="mb-2 block">Destino</Label>
          <Select value={destination} onValueChange={setDestination}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona destino" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Madrid">Madrid</SelectItem>
              <SelectItem value="Barcelona">Barcelona</SelectItem>
              <SelectItem value="Valencia">Valencia</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {/* Tipo de producto */}
        <div>
          <Label className="mb-2 block">Tipo de producto</Label>
          <Input
            placeholder="Ej: Electrónica"
            value={productType}
            onChange={e => setProductType(e.target.value)}
          />
        </div>
        {/* Estado */}
        <div>
          <Label className="mb-2 block">Estado</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos</SelectItem>
              <SelectItem value="pendiente">Pendiente</SelectItem>
              <SelectItem value="enviado">Enviado</SelectItem>
              <SelectItem value="entregado">Entregado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <hr className="my-0" />
      <div className="flex flex-col md:flex-row justify-end gap-4">
        <Button className="bg-gradient-to-r from-blue-600 to-cyan-400 text-white font-semibold">Aplicar filtros</Button>
        <Button variant="outline" className="font-semibold">Limpiar</Button>
        <Button className="bg-gradient-to-r from-cyan-400 to-blue-400 text-white font-semibold">Guardar preset</Button>
      </div>
    </Card>
  );
}
