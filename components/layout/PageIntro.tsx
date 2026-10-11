import type { LucideIcon } from "lucide-react";
export function PageIntro({ kicker, title, description, icon: Icon }: { kicker: string; title: string; description: string; icon: LucideIcon }) {
  return <section className="page-intro" aria-label={title}>
    <div className="page-intro-title"><div className="page-intro-icon"><Icon className="size-5" strokeWidth={1.7} aria-hidden="true" /></div><div><p className="page-intro-kicker">{kicker}</p><h1>{title}</h1></div></div>
    <p className="page-intro-description">{description}</p>
  </section>;
}
