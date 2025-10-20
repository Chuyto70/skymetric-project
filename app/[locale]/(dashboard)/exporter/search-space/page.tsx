import { SearchOffers } from "@/components/SearchOffers";
import { getOffers, getPromotion } from "@/lib/offers.actions";
import { getTranslations } from "next-intl/server";


export default async function SearchSpacePage() {
const t = await getTranslations("SearchOffers");
const [masterData, initialOffers] = await Promise.all([
    getPromotion(),
    getOffers(true)
  ]);


  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-primary">{t('title')}</h1>
        <p className="text-muted-foreground">{t('subtitle')}</p>
      </div>
      <SearchOffers initialOffers={initialOffers.data} masterData={masterData.data} featuredOffers={initialOffers.data.slice(0, 4)} />
    </div>
  );

}