import type { Metadata } from "next";
import ThemeRegistry from "@/providers/ThemeRegistry";
import './globals.css'; 

export const metadata: Metadata = {
  title: "Skymetrics - Air Cargo Logistics Platform",
  description: "Freight Search and Management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>
        <ThemeRegistry>
          {children}
        </ThemeRegistry>
      </body>
    </html>
  );
}