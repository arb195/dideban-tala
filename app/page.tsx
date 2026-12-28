import { HomePageClient } from "@/components/home/HomePageClient";
import { loadInitialSnapshot } from "@/lib/market/initial-snapshot";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return <HomePageClient initialData={await loadInitialSnapshot()} />;
}
