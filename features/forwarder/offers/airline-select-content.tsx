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

interface AirlineComboboxProps {
  airlines: Promotion["airlines"];
  value?: string;
  onSelect: (id: string) => void;
  placeholder?: string;
}

export default function AirlineCombobox({
  airlines,
  value,
  onSelect,
  placeholder = "Seleccionar aerolínea...",
}: AirlineComboboxProps) {
  const [open, setOpen] = React.useState(false);

  const selectedAirline = airlines.find(
    (airline) => String(airline.id_aerolinea) === value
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
          {selectedAirline ? selectedAirline.nombre : placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent  className="min-w-[var(--radix-popover-trigger-width)]  p-0" >
        <Command className="!w-full">
          <CommandInput placeholder="Buscar Iata..." />
          <CommandEmpty>Sin resultados.</CommandEmpty>
          <CommandGroup>
            {airlines.map((airline) => (
              <CommandItem
                key={airline.id_aerolinea}
                value={airline.codigo_iata} // El valor que se usa para buscar
                onSelect={(currentValue) => {
                    console.log("Selected value:", currentValue);
                    
                  const newSelectedAirline = airlines.find(
                    (a) => a.codigo_iata.toLowerCase() === currentValue.toLowerCase()
                  );
                  if (newSelectedAirline) {
                    onSelect(String(newSelectedAirline.id_aerolinea));
                    setOpen(false);
                  }
                }}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === String(airline.id_aerolinea) ? "opacity-100" : "opacity-0"
                  )}
                />
                {airline.codigo_iata} - {airline.nombre}
              </CommandItem>
            ))}
          </CommandGroup>
        </Command>
      </PopoverContent>
    </Popover>
  );
}