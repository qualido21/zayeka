import { Hero } from "@/components/marketing/Hero";
import { HoursLocation } from "@/components/marketing/HoursLocation";
import { MenuSection } from "@/components/marketing/MenuSection";
import { OccasionsSection } from "@/components/marketing/OccasionsSection";
import { ReserveSection } from "@/components/marketing/ReserveSection";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { SiteNav } from "@/components/marketing/SiteNav";
import { ValueProps } from "@/components/marketing/ValueProps";

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <Hero />
        <ValueProps />
        <MenuSection />
        <OccasionsSection />
        <HoursLocation />
        <ReserveSection />
      </main>
      <SiteFooter />
    </>
  );
}
