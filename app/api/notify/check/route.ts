import type { NextRequest } from "next/server";
import { handleNotifyJob } from "@/lib/notifications/http";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export function GET(request: NextRequest) {
  return handleNotifyJob(request, "check");
}
