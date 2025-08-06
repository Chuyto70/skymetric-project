// components/ui/stat-card.tsx

import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card"
import { cn } from "@/lib/utils";
import React from "react";

interface StatCardProps {
  title: string;
  value: string;
  children: React.ReactNode; // Para el contenido del footer (badges, texto, etc.)
  className?: string;
}

export function StatCard({ title, value, children, className }: StatCardProps) {
  return (
    <Card className={cn("border-t-4 border-primary pt-4", className)}>
      <CardContent className="text-center">
        <p className="text-3xl font-bold text-primary">
          {value}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {title}
        </p>
      </CardContent>
      <CardFooter className="flex justify-center pb-4">
        {children}
      </CardFooter>
    </Card>
  )
}