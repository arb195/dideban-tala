import { NextResponse } from "next/server";
import { z } from "zod";
import { getNotifyStore } from "@/lib/notifications/store";

export const dynamic = "force-dynamic";

const SubscriptionSchema = z.object({
  endpoint: z.url().max(1000),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({ p256dh: z.string().min(1).max(200), auth: z.string().min(1).max(100) })
});

const UnsubscribeSchema = z.object({ endpoint: z.url().max(1000) });

export async function POST(request: Request) {
  const parsed = SubscriptionSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_SUBSCRIPTION" }, { status: 400 });

  try {
    await getNotifyStore().addSubscription(parsed.data);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Push subscribe failed", error);
    return NextResponse.json({ error: "STORE_UNAVAILABLE" }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const parsed = UnsubscribeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "INVALID_REQUEST" }, { status: 400 });

  try {
    await getNotifyStore().removeSubscription(parsed.data.endpoint);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Push unsubscribe failed", error);
    return NextResponse.json({ error: "STORE_UNAVAILABLE" }, { status: 503 });
  }
}
