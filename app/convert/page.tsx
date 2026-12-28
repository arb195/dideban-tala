import type { Metadata } from "next";
import { ConvertPageClient } from "@/components/converter/ConvertPageClient";
import { isConversionId } from "@/lib/conversion/catalog";
import { loadInitialSnapshot } from "@/lib/market/initial-snapshot";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "ماشین‌حساب طلا، ارز و سکه | دیدبان طلا",
  description:
    "تبدیل تومان، دلار، طلا، سکه و رمزارز به یکدیگر با نرخ روز، و محاسبه فاکتور خرید طلا با اجرت، سود و مالیات"
};

type Props = { searchParams: Promise<{ tab?: string | string[]; from?: string | string[] }> };

export default async function ConvertPage({ searchParams }: Props) {
  const { tab, from } = await searchParams;
  return (
    <ConvertPageClient
      initialData={await loadInitialSnapshot()}
      initialTab={tab === "buy" ? "buy" : "convert"}
      initialFrom={isConversionId(from) ? from : undefined}
    />
  );
}
