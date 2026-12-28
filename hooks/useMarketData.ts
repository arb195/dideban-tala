"use client";

import { useQuery } from "@tanstack/react-query";
import { isUpdateDue } from "@/lib/market/freshness";
import type { MarketSnapshot } from "@/lib/market/types";

const REFRESH_MS = 5 * 60 * 1000;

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

const QUERY_KEY = ["market", "latest"];

/** Offline, the saved response can be older than what is on screen; never step back in time. */
export function newerSnapshot(next: MarketSnapshot, current: MarketSnapshot | undefined) {
  return current && Date.parse(current.generatedAt) > Date.parse(next.generatedAt) ? current : next;
}

export function useMarketData(initialData?: MarketSnapshot) {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: async ({ client }) =>
      newerSnapshot(await fetchMarketData(), client.getQueryData<MarketSnapshot>(QUERY_KEY)),
    // Ask even without a connection: the service worker answers with the last saved prices.
    networkMode: "offlineFirst",
    initialData,
    // Judge data by when its prices were generated, not by when this page received them.
    staleTime: ({ state }) =>
      state.data && !isUpdateDue(state.data.generatedAt, Date.now()) ? REFRESH_MS : 0,
    refetchInterval: REFRESH_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true
  });
}
