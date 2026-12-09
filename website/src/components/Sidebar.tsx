"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { NavCategory } from "@/lib/content";

function CategorySection({
  cat,
  pathname,
  onNavigate,
}: {
  cat: NavCategory;
  pathname: string;
  onNavigate: () => void;
}) {
  const isActive = cat.docs.some((d) => pathname === `/docs/${d.slug}`);
  const [toggled, setToggled] = useState<boolean | null>(null);
  const open = toggled ?? isActive;

  return (
    <li>
      <button
        type="button"
        onClick={() => setToggled(!open)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800/70"
      >
        {cat.title}
        <ChevronRight
          className={`size-4 shrink-0 text-zinc-400 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
        />
      </button>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <ul className="overflow-hidden" inert={!open}>
          {cat.docs.map((d, i) => {
            const active = pathname === `/docs/${d.slug}`;
            const showGroup = d.group && d.group !== cat.docs[i - 1]?.group;
            return (
              <li key={d.slug}>
                {showGroup && (
                  <p className="mt-2 mb-0.5 pl-4 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                    {d.group}
                  </p>
                )}
                <Link
                  href={`/docs/${d.slug}`}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={`my-0.5 ml-2 block rounded-md border-l-2 px-3 py-1 text-sm ${
                    active
                      ? "border-accent bg-accent/10 font-medium text-zinc-900 dark:text-white"
                      : "border-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-100"
                  }`}
                >
                  {d.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export default function Sidebar({ nav, onNavigate }: { nav: NavCategory[]; onNavigate: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Topics" className="px-3 pb-8">
      <ul className="space-y-0.5">
        {nav.map((cat) => (
          <CategorySection key={cat.slug} cat={cat} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </ul>
    </nav>
  );
}
