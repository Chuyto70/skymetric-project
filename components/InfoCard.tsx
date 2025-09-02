// ====================================================================
// Componente Reutilizable para las Tarjetas de Información

import Link from "next/link"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "./ui/card"
import { Button } from "./ui/button"

// ====================================================================
interface InfoCardProps {
  icon: React.ElementType
  title: string
  description: string
  linkText: string
  linkHref: string
  features: string[]
  buttonText: string
  buttonHref: string
  iconColor?: string
  iconBgColor?: string
}

export default function InfoCard({
  icon: Icon,
  title,
  description,
  linkText,
  linkHref,
  features,
  buttonText,
  buttonHref,
  iconColor = "text-blue-600",
  iconBgColor = "bg-blue-50",
}: InfoCardProps) {
  return (
    <Card className="flex flex-col hover:shadow-lg transition-all duration-300 border-0 shadow-md bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <div className="flex items-start gap-4 mb-3">
          <div className={`${iconBgColor} ${iconColor} p-3 rounded-xl shadow-sm`}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <CardTitle className="text-xl font-bold text-slate-800 leading-tight">{title}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="flex-grow pt-0">
        <p className="text-slate-600 mb-6 text-sm leading-relaxed">
          {description}{" "}
          <Link
            href={linkHref}
            className="text-blue-600 font-medium hover:text-blue-700 hover:underline transition-colors"
          >
            {linkText}
          </Link>
          .
        </p>
        <div className="space-y-3">
          {features.map((feature, index) => (
            <div key={index} className="flex items-center gap-3">
              <div className="h-2 w-2 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full shadow-sm"></div>
              <span className="text-sm text-slate-600 font-medium">{feature}</span>
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter className="pt-6">
        <Button
          asChild
          className="w-full h-11 font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
        >
          <Link href={buttonHref}>{buttonText}</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}