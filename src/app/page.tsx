import type { Metadata } from "next";
import { getCmsStore } from "@/lib/cms";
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
  } catch {
    return {
      title: "Kaliraj C. — Full-Stack Developer & Java Developer",
      description: "Personal developer portfolio of Kaliraj C.",
    };
  }
}

export default async function HomePage() {
  const data = await getCmsStore().getPublishedPortfolio();
  return <PortfolioView data={data} />;
}
