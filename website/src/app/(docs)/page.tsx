import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getAllDocs, getCategories } from "@/lib/content";
import { site } from "@/lib/site";

export default function Home() {
  const categories = getCategories();
  const docs = getAllDocs();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16">
      <section className="max-w-3xl">
        <span className="inline-block rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {docs.length} topic{docs.length === 1 ? "" : "s"} · {categories.length} {categories.length === 1 ? "category" : "categories"}
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">{site.name}</h1>
        <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">{site.description}</p>
        {docs[0] && (
          <Link
            href={`/docs/${docs[0].slug}`}
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            Start reading <ArrowRight className="size-4" />
          </Link>
        )}
      </section>

      <section aria-label="Categories" className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <div
            key={c.slug}
            className="rounded-xl border border-zinc-200 bg-zinc-50/60 p-5 dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <h2 className="font-semibold">{c.title}</h2>
            <ul className="mt-3 space-y-1.5">
              {c.docs.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/docs/${d.slug}`}
                    className="text-sm text-zinc-600 hover:text-accent dark:text-zinc-400 dark:hover:text-accent"
                  >
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
