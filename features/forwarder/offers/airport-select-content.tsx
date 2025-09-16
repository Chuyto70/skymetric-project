"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList, 
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Promotion } from "@/lib/types";

interface AirportComboboxProps {
  airports: Promotion["airports"];
  value?: string | number;
  onSelect: (id: string) => void;
  placeholder?: string;
  isLoading?: boolean;
}

export default function AirportCombobox({
  airports,
  value,
  onSelect,
  placeholder = "Seleccionar aeropuerto...",
  isLoading = false,
}: AirportComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedAirport = airports.find(
    (airport) => String(airport.airport_id) === value
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between relative"
          // 4. Deshabilita el botón mientras está cargando
          disabled={isLoading}
        >
          {selectedAirport ? selectedAirport.name : placeholder}
          {isLoading ? (
            <Loader2 className="ml-2 h-4 w-4 animate-spin" />
          ) : (
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50 absolute right-3 top-1/2 -translate-y-1/2" />
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="min-w-[var(--radix-popover-trigger-width)] p-0"
      >
        <Command>
          <CommandInput placeholder="Buscar Iata..." />
          <CommandList>
            <CommandEmpty>Sin resultados.</CommandEmpty>
            <CommandGroup>
              {airports.map((airport) => (
                <CommandItem
                  key={airport.airport_id}
                  value={airport.iata_code}
                  onSelect={(currentValue) => {
                    const newSelectedAirport = airports.find(
                      (a) =>
                        a.iata_code.toLowerCase() === currentValue.toLowerCase()
                    );
                    if (newSelectedAirport) {
                      onSelect(String(newSelectedAirport.airport_id));
                      setOpen(false);
                    }
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === String(airport.airport_id)
                        ? "opacity-100"
                        : "opacity-0"
                    )}
                  />
                  {airport.iata_code} - {airport.name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}