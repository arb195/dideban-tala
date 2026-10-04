import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getNotifyConfig } from "@/lib/notifications/config";
import { runNotifyJob, type NotifyJob } from "@/lib/notifications/runner";

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Accepts `Authorization: Bearer <CRON_SECRET>` (Vercel Cron) or `?secret=<CRON_SECRET>` (curl / cron-job.org). */
export function isAuthorized(request: NextRequest) {
  const secret = getNotifyConfig().cronSecret;
  if (!secret) return false;
  const header = request.headers.get("authorization") ?? "";
  const bearer = header.startsWith("Bearer ") ? header.slice(7) : "";
  const query = request.nextUrl.searchParams.get("secret") ?? "";
  return safeEqual(bearer, secret) || safeEqual(query, secret);
}

export async function handleNotifyJob(request: NextRequest, job: NotifyJob) {
  if (!getNotifyConfig().cronSecret) {
    return NextResponse.json({ error: "CRON_SECRET تنظیم نشده است." }, { status: 500 });
  }
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  try {
    const result = await runNotifyJob(job);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(`Notify job "${job}" failed`, error);
    return NextResponse.json(
      { error: "NOTIFY_FAILED", message: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
