import DashboardHero from "@/components/DahsboardHeroExporter";
import InfoCard from "@/components/InfoCard";
import { Award, CreditCard, FileText } from "lucide-react";

export default async  function ExporterDashboardPage() {

  return (
    <div className="w-full min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <DashboardHero />

      <div className="container mx-auto px-4 pt-28 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <InfoCard
            icon={FileText}
            title="Gestiona tus embarques"
            description="Una vez que reserves tu primer embarque, te facilitamos la gestión"
            linkText="Saber más"
            linkHref="#"
            features={["Reservado", "En tránsito", "Entregado"]}
            buttonText="Reservar primer embarque"
            buttonHref="/exporter/search"
            iconColor="text-green-600"
            iconBgColor="bg-green-50"
          />
          <InfoCard
            icon={CreditCard}
            title="Gestiona tus pagos"
            description="Una vez que reserves un envío, mantente al día sobre tus facturas y pagos"
            linkText="Saber más"
            linkHref="#"
            features={["Abierto", "Pago pendiente", "Pagado"]}
            buttonText="Ver mis pagos"
            buttonHref="/exporter/payments"
            iconColor="text-purple-600"
            iconBgColor="bg-purple-50"
          />
          <InfoCard
            icon={Award}
            title="Crédito Skymetrics"
            description="¿Tu empresa lleva funcionando al menos 1 año? Aprovecha nuestros generosos términos de crédito"
            linkText="Contactar soporte"
            linkHref="#"
            features={["Términos flexibles", "Aprobación rápida", "Mayor capacidad"]}
            buttonText="Empezar"
            buttonHref="/exporter/credit"
            iconColor="text-amber-600"
            iconBgColor="bg-amber-50"
          />
        </div>
      </div>
    </div>
  )
}
