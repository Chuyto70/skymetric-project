import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface CardInfoItemProps {
  icon: LucideIcon;
  label: React.ReactNode;
  className?: string;
}

export function CardInfoItem({ icon: Icon, label, className }: CardInfoItemProps) {
  return (
    <div className={cn("flex items-center gap-2 text-sm text-muted-foreground", className)}>
      <Icon className="h-4 w-4" />
      <span>{label}</span>
    </div>
  );
}