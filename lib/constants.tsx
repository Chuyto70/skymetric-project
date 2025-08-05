import { PackageOpen, ClipboardList, Briefcase, FileText, Search, BarChart, CircleUser } from "lucide-react";
import { JSX } from "react";

export type NavLink = {
  href: string;
  labelKey: string; // Usaremos una clave para la traducción
  icon: JSX.Element;
  badge?: string;
};

// Iconos
export const navIcons = {
  PackageOpen: <PackageOpen className="w-4 h-4" />,
  ClipboardList: <ClipboardList className="w-4 h-4" />,
  Briefcase: <Briefcase className="w-4 h-4" />,
  FileText: <FileText className="w-4 h-4" />,
  Search: <Search className="w-4 h-4" />,
  BarChart: <BarChart className="w-4 h-4" />,
  Default: <CircleUser className="w-4 h-4 opacity-50" />,
};

// Enlaces por rol
export const forwarderNavLinks: NavLink[] = [
  { href: "/forwarder", labelKey: "requests", icon: navIcons.ClipboardList },
  { href: "/forwarder/shipments", labelKey: "shipments", icon: navIcons.PackageOpen },
  { href: "/forwarder/offers", labelKey: "offers", icon: navIcons.Briefcase },
  { href: "/forwarder/admin", labelKey: "adminProcesses", icon: navIcons.FileText },
];

export const exporterNavLinks: NavLink[] = [
  // He actualizado los paths para que coincidan con la captura de pantalla
  { href: "/exporter", labelKey: "spaces", icon: navIcons.Search },
  { href: "/exporter/request", labelKey: "request", icon: navIcons.ClipboardList },
  { href: "/exporter/shipments", labelKey: "shipments", icon: navIcons.PackageOpen },
  { href: "/exporter/reports", labelKey: "reports", icon: navIcons.BarChart },
];