/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
 
import * as React from "react";
import { format } from "date-fns";
 
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { CalendarIcon } from "lucide-react";
import { FormDescription, FormItem, FormMessage, FormLabel, FormControl } from "./ui/form";

interface DateTimePickerProps {
  field?: any;
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  description?: string;
}

 
export function DateTimePicker({
  field,
  value,
  onChange,
  disabled = false,
  label,
  placeholder = "Selecciona una fecha y hora",
  description,
}: DateTimePickerProps) {
  const date = field ? (field.value ? new Date(field.value) : undefined) : (value ? new Date(value) : undefined);
  const [isOpen, setIsOpen] = React.useState(false);
  const hours = Array.from({ length: 12 }, (_, i) => i + 1);

 
  const handleDateSelect = (selectedDate: Date | undefined) => {
    // Si no hay fecha, creamos una nueva con la hora actual
    if (!selectedDate) {
      if (field) {
        field.onChange(null);
      } else if (onChange) {
        onChange(undefined);
      }
      return;
    }
    // Si ya existe una fecha, solo actualizamos el día
    if (date) {
      selectedDate.setHours(date.getHours(), date.getMinutes(), 0);
      if (field) {
        field.onChange(selectedDate);
      } else if (onChange) {
        onChange(selectedDate);
      }
    } else {
      // Si es la primera vez que se selecciona una fecha, se toma la hora actual
      if (field) {
        field.onChange(selectedDate);
      } else if (onChange) {
        onChange(selectedDate);
      }
    }
  };

 
  const handleTimeChange = (
    type: "hour" | "minute" | "ampm",
    value: string
  ) => {
    // Si no hay fecha seleccionada, no hacemos nada
    if (!date) return;

    const newDate = new Date(date);
    let newHours = newDate.getHours();

    if (type === "hour") {
      const selectedHour = parseInt(value);
      // Ajustamos la hora para que sea en formato 24h
      if (newHours >= 12 && selectedHour !== 12) {
        newHours = selectedHour + 12;
      } else if (newHours < 12 && selectedHour === 12) {
        newHours = 0;
      } else {
        newHours = selectedHour;
      }
      newDate.setHours(newHours, newDate.getMinutes(), 0);
    } else if (type === "minute") {
      newDate.setMinutes(parseInt(value));
    } else if (type === "ampm") {
      if (value === "PM" && newHours < 12) {
        newDate.setHours(newHours + 12);
      } else if (value === "AM" && newHours >= 12) {
        newDate.setHours(newHours - 12);
      }
    }

    if (field) {
      field.onChange(newDate);
    } else if (onChange) {
      onChange(newDate);
    }
  };

 
  return (
    <div className="flex flex-col">
      {label && <label className="px-1 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{label}</label>}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            disabled={disabled}
            className={cn(
              "w-full justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date ? (
              format(date, "dd/MM/yyyy hh:mm aa")
            ) : (
              <span>{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          <div className="sm:flex">
            <Calendar
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              autoFocus
              disabled={{
                before: new Date(), // Deshabilita fechas pasadas
              }}
            />
            <div className="flex flex-col sm:flex-row sm:h-[300px] divide-y sm:divide-y-0 sm:divide-x">
              {/* Horas */}
              <ScrollArea className="w-64 sm:w-auto">
                <div className="flex sm:flex-col p-2">
                  {hours.map((hour) => (
                    <Button
                      key={hour}
                      size="icon"
                      variant={
                        date &&
                        (date.getHours() % 12 === (hour === 12 ? 0 : hour) ||
                          (date.getHours() === 12 && hour === 12) ||
                          (date.getHours() === 0 && hour === 12))
                          ? "default"
                          : "ghost"
                      }
                      className="sm:w-full shrink-0 aspect-square"
                      onClick={() => handleTimeChange("hour", hour.toString())}
                    >
                      {hour}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="sm:hidden" />
              </ScrollArea>
              {/* Minutos */}
              <ScrollArea className="w-64 sm:w-auto">
                <div className="flex sm:flex-col p-2">
                  {Array.from({ length: 12 }, (_, i) => i * 5).map((minute) => (
                    <Button
                      key={minute}
                      size="icon"
                      variant={
                        date && date.getMinutes() === minute
                          ? "default"
                          : "ghost"
                      }
                      className="sm:w-full shrink-0 aspect-square"
                      onClick={() => handleTimeChange("minute", minute.toString())}
                    >
                      {minute < 10 ? `0${minute}` : minute}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="sm:hidden" />
              </ScrollArea>
              {/* AM/PM */}
              <ScrollArea className="">
                <div className="flex sm:flex-col p-2">
                  {["AM", "PM"].map((ampm) => (
                    <Button
                      key={ampm}
                      size="icon"
                      variant={
                        date &&
                        ((ampm === "AM" && date.getHours() < 12) ||
                          (ampm === "PM" && date.getHours() >= 12))
                          ? "default"
                          : "ghost"
                      }
                      className="sm:w-full shrink-0 aspect-square"
                      onClick={() => handleTimeChange("ampm", ampm)}
                    >
                      {ampm}
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </div>
          </div>
        </PopoverContent>
      </Popover>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
  );
}