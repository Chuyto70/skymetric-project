// @/components/AirlineCombobox.tsx
"use client";

import * as React from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Promotion } from "@/lib/types";

interface AirportComboboxProps {
  airports: Promotion["airports"];
  value?: string;
  onSelect: (id: string) => void;
  placeholder?: string;
}

export default function AirportCombobox({
  airports,
  value,
  onSelect,
  placeholder = "Seleccionar aeropuerto...",
}: AirportComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedAirport = airports.find(
    (airport) => String(airport.id_aeropuerto) === value
  );

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {selectedAirport ? selectedAirport.nombre : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent  className="min-w-[var(--radix-popover-trigger-width)]  p-0" >
        <Command className="!w-full">
          <CommandInput placeholder="Buscar Iata..." />
          <CommandEmpty>Sin resultados.</CommandEmpty>
          <CommandGroup>
            {airports.map((airport) => (
              <CommandItem
                key={airport.id_aeropuerto}
                value={airport.codigo_iata} // El valor que se usa para buscar
                onSelect={(currentValue) => {
                  const newSelectedAirport = airports.find(
                    (a) => a.codigo_iata.toLowerCase() === currentValue.toLowerCase()
                  );
                  if (newSelectedAirport) {
                    onSelect(String(newSelectedAirport.id_aeropuerto));
                    setOpen(false);
                  }
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === String(airport.id_aeropuerto) ? "opacity-100" : "opacity-0"
                  )}
                />
                {airport.codigo_iata} - {airport.nombre}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}