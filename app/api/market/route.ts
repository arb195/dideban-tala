import { NextResponse } from "next/server";
import { getMarketSnapshot } from "@/lib/market/provider";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const snapshot = await getMarketSnapshot();
    return NextResponse.json(snapshot, {
      headers: {
        "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=60"
      }
    });
  } catch (error) {
    console.error("Market API error", error);
    return NextResponse.json(
      {
        error: "MARKET_DATA_UNAVAILABLE",
        message: "داده بازار در حال حاضر در دسترس نیست. لطفاً دوباره تلاش کنید."
      },
      { status: 503 }
    );
  }
}
