import { Suspense } from "react";
import { ActiveOrderBanner } from "@/components/pelanggan/active-order-banner";
import { HowToOrder } from "@/components/pelanggan/how-to-order";
import { MenuView } from "@/components/pelanggan/menu-view";
import { StoreHeader } from "@/components/pelanggan/store-header";
import { getMenu } from "@/lib/menu";

export default function MenuPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-32 lg:max-w-6xl lg:pb-16">
      <Suspense fallback={<MenuSkeleton />}>
        <Menu />
      </Suspense>
    </main>
  );
}

async function Menu() {
  const { categories, settings, featuredIds } = await getMenu();
  return (
    <>
      <StoreHeader settings={settings} />
      <ActiveOrderBanner />
      <MenuView categories={categories} settings={settings} featuredIds={featuredIds} />
      <HowToOrder />
    </>
  );
}

function MenuSkeleton() {
  return (
    <div aria-busy="true" aria-label="Memuat menu" className="animate-pulse motion-reduce:animate-none">
      <div className="-mx-4 h-36 bg-cream-200 sm:h-48 lg:mx-0 lg:mt-4 lg:h-60 lg:rounded-3xl" />
      <div className="relative -mt-10 h-36 rounded-2xl bg-cream-100 sm:mx-4 sm:-mt-14 lg:mx-8 lg:max-w-2xl" />
      <div className="mt-5 h-40 rounded-2xl bg-cream-100" />
      <div className="mt-8 flex gap-2">
        <div className="h-11 w-28 rounded-full bg-cream-100" />
        <div className="h-11 w-28 rounded-full bg-cream-100" />
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-30 rounded-2xl bg-cream-100" />
        ))}
      </div>
    </div>
  );
}
