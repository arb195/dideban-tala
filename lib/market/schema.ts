import { z } from "zod";

const NullableFiniteNumber = z
  .number()
  .finite()
  .nullable()
  .catch(null);

export const RawMarketItemSchema = z
  .object({
    symbol: z.string().min(1),
    name_fa: z.string().catch(""),
    name_en: z.string().catch(""),
    category: z.string().catch(""),
    market: z.string().catch(""),
    currency: z.string().catch(""),
    unit: z.string().catch(""),
    unit_size: z.number().finite().catch(1),
    price: NullableFiniteNumber,
    bid: NullableFiniteNumber.optional().catch(null),
    ask: NullableFiniteNumber.optional().catch(null),
    open: NullableFiniteNumber,
    high: NullableFiniteNumber,
    low: NullableFiniteNumber,
    prev_close: NullableFiniteNumber,
    change: NullableFiniteNumber,
    change_pct: NullableFiniteNumber,
    volume: NullableFiniteNumber.optional().catch(null),
    market_status: z.string().nullable().optional().catch(null),
    timestamp: z.string().nullable().catch(null),
    timestamp_tehran: z.string().nullable().catch(null),
    timestamp_jalali: z.string().nullable().catch(null),
    checked_at: z.string().nullable().optional().catch(null),
    source: z.string().nullable().optional().catch(null),
    stale: z.boolean().catch(false),
    quality: z.array(z.string()).catch([])
  })
  .passthrough();

export const MarketPayloadSchema = z.object({
  data: z.object({
    generated_at: z.string().min(1),
    generated_at_jalali: z.string().min(1),
    categories: z.record(z.string(), z.array(z.unknown()))
  })
});

export type RawMarketItem = z.infer<typeof RawMarketItemSchema>;
export type RawMarketPayload = z.infer<typeof MarketPayloadSchema>;
