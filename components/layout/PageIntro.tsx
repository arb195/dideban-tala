import type { LucideIcon } from "lucide-react";

/** Page heading. `kicker` is kept for API compatibility but intentionally not rendered:
 *  the title carries its own weight and the nav already shows where the user is. */
export function PageIntro({ title, description, icon: Icon }: { kicker?: string; title: string; description: string; icon: LucideIcon }) {
  return <section className="page-intro" aria-label={title}>
    <div className="page-intro-title"><div className="page-intro-icon"><Icon className="size-5" strokeWidth={1.7} aria-hidden="true" /></div><h1>{title}</h1></div>
    <p className="page-intro-description">{description}</p>
  </section>;
}
