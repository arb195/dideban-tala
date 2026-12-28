import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function BackLink() {
  return (
    <Link href="/" className="back-link">
      <ArrowRight size={16} aria-hidden="true" />
      همه قیمت‌ها
    </Link>
  );
}
