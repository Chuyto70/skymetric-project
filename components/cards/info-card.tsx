import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface InfoCardProps {
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  action?: React.ReactNode;
}

export function InfoCard({ title, children, footer, action }: InfoCardProps) {
  return (
    <Card className="hover:border-primary/80 transition-all duration-200 ease-in-out">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
        {action}
      </CardHeader>
      <CardContent className="grid gap-3">
        {children}
      </CardContent>
      {footer && (
        <CardFooter>
          {footer}
        </CardFooter>
      )}
    </Card>
  );
}