"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import type { NavCategory } from "@/lib/content";

// Every typed word must appear (cmdk's default fuzzy match is too loose).
function filter(_value: string, search: string, keywords?: string[]) {
  const hay = (keywords ?? []).join(" ").toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
    ? 1
    : 0;
}

export default function SearchPalette({
  nav,
  open,
  onOpenChange,
}: {
  nav: NavCategory[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  return (
    <Command.Dialog open={open} onOpenChange={onOpenChange} label="Search topics" filter={filter}>
      <Command.Input placeholder="Search topics…" />
      <Command.List>
        <Command.Empty>No topics found.</Command.Empty>
        {nav.map((cat) => (
          <Command.Group key={cat.slug} heading={cat.title}>
            {cat.docs.map((d) => (
              <Command.Item
                key={d.slug}
                value={d.slug}
                keywords={[d.title, d.group ?? "", cat.title]}
                onSelect={() => {
                  onOpenChange(false);
                  router.push(`/docs/${d.slug}`);
                }}
              >
                <span className="truncate">{d.title}</span>
                {d.group && <span className="shrink-0 text-xs text-zinc-500">{d.group}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
