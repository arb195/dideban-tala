"use client";

import { useQuery } from "@tanstack/react-query";
import type { MarketSnapshot } from "@/lib/market/types";

async function fetchMarketData(): Promise<MarketSnapshot> {
  const response = await fetch("/api/market", {
    headers: { Accept: "application/json" },
    cache: "no-store"
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(body?.message ?? "دریافت داده بازار ناموفق بود.");
  }

  return response.json() as Promise<MarketSnapshot>;
}

export function useMarketData(initialData?: MarketSnapshot) {
  return useQuery({
    queryKey: ["market", "latest"],
    queryFn: fetchMarketData,
    initialData,
    staleTime: 30 * 60 * 1000,
    refetchInterval: 30 * 60 * 1000,
    refetchIntervalInBackground: false
  });
}
