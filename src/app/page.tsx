import type { Metadata } from "next";
import { getCmsStore } from "@/lib/cms";
import { createFallbackPortfolioPayload } from "@/lib/cms/fallback";
import { PortfolioView } from "@/components/portfolio/PortfolioView";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const data = await getCmsStore().getPublishedPortfolio();
    return {
      title: data.settings.siteTitle,
      description: data.settings.siteDescription,
      openGraph: {
        title: data.settings.siteTitle,
        description: data.settings.siteDescription,
        type: "website",
      },
    };
  } catch (err) {
    console.error("generateMetadata failed:", err);
    return {
      title: "Kaliraj C. — Full-Stack Developer & Java Developer",
      description: "Personal developer portfolio of Kaliraj C.",
    };
  }
}

export default async function HomePage() {
  try {
    const data = await getCmsStore().getPublishedPortfolio();
    return <PortfolioView data={data} />;
  } catch (err) {
    console.error("HomePage failed to load published portfolio:", err);
    return <PortfolioView data={createFallbackPortfolioPayload()} />;
  }
}
