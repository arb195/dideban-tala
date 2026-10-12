import type { LucideIcon } from "lucide-react";

/** Lightweight section divider that groups related cards on long pages. */
export function GroupTitle({ id, title, description, icon: Icon }: { id?: string; title: string; description?: string; icon?: LucideIcon }) {
  return (
    <div className="group-title" id={id}>
      <div className="group-title-copy">
        <h2 className="flex items-center gap-2">{Icon ? <Icon className="size-4 text-[var(--gold)]" aria-hidden="true" /> : null}{title}</h2>
        {description ? <p>{description}</p> : null}
      </div>
    </div>
  );
}
