/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";

interface DateInputProps {
  field: any; // Se asume un tipo 'any' para manejar los props de react-hook-form
  label: string;
  placeholder: string;
  className?: string;
  disabledProps?: {
    before?: Date;
    after?: Date;
  };
}

export const DateInput = ({ field, label, placeholder, className, disabledProps }: DateInputProps) => {
  return (
    <FormItem>
      <FormLabel className="px-1">{label}</FormLabel>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant={"outline"}
            className={cn(
              "w-full justify-start text-left font-normal",
              !field.value && "text-muted-foreground",
              className
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {field.value ? format(field.value, "dd/MM/yyyy", { locale: es }) : <span>{placeholder}</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            locale={es}
            selected={field.value}
            onSelect={field.onChange}
            disabled={{
                before: disabledProps?.before || new Date(), 
                after: disabledProps?.after
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      <FormMessage />
    </FormItem>
  );
};