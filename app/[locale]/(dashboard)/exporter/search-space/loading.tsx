
import { Skeleton } from "@/components/ui/skeleton";

export default function SearchSpaceLoading() {
  return (
    <div className="space-y-4">
      {/* Esqueleto para el título y subtítulo */}
      <div>
        <Skeleton className="h-9 w-1/2 rounded-lg" />
        <Skeleton className="mt-2 h-5 w-3/4 rounded-lg" />
      </div>

      {/* Esqueleto que simula el componente SearchOffers */}
      <div className="space-y-6 rounded-xl border p-6">
        <div className="flex flex-col gap-4 md:flex-row">
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 flex-1" />
          <Skeleton className="h-10 w-full md:w-28" />
        </div>
        <Skeleton className="h-64 w-full" />
      </div>
    </div>
  );
}