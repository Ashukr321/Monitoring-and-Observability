import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import Markdown from "@/components/Markdown";
import { getAllDocs, getDoc, getNeighbours } from "@/lib/content";
import { site } from "@/lib/site";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllDocs().map((d) => ({ slug: d.slug.split("/") }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) return {};
  const title = `${doc.title} — ${doc.category}`;
  const description = doc.description ?? site.description;
  const url = `/docs/${doc.slug}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", title, description, url, section: doc.category },
  };
}

export default async function DocPage({ params }: Props) {
  const doc = getDoc((await params).slug.join("/"));
  if (!doc) notFound();
  const { prev, next } = getNeighbours(doc.slug);
  const crumbs = [site.name, doc.category, doc.group].filter(Boolean);

  return (
    <article className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1 text-sm text-zinc-500">
        {crumbs.map((c, i) => (
          <span key={i} className="flex items-center gap-1">
            {i === 0 ? (
              <Link href="/" className="hover:text-zinc-900 dark:hover:text-zinc-100">
                {c}
              </Link>
            ) : (
              c
            )}
            <ChevronRight className="size-3.5" />
          </span>
        ))}
        <span className="text-zinc-900 dark:text-zinc-100">{doc.title}</span>
      </nav>

      <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">{doc.title}</h1>

      <div className="prose prose-zinc dark:prose-invert prose-a:text-accent prose-headings:scroll-mt-20 prose-img:rounded-lg mt-6 max-w-none prose-table:text-sm prose-pre:overflow-x-auto">
        {doc.body.trim() ? (
          <Markdown>{doc.body}</Markdown>
        ) : !doc.images.length ? (
          <p className="text-zinc-500 italic">This topic is still being written.</p>
        ) : null}

        {doc.images.map((img) => (
          <figure key={img.path}>
            <a href={img.src} target="_blank" rel="noopener">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.caption} loading="lazy" className="w-full bg-white" />
            </a>
            <figcaption>{img.caption}</figcaption>
          </figure>
        ))}

        {doc.visualizations.map((v) => (
          <figure key={v.src}>
            <iframe
              src={v.src}
              title={v.title}
              sandbox="allow-scripts"
              loading="lazy"
              className="h-[32rem] w-full rounded-lg border border-zinc-200 bg-white dark:border-zinc-800"
            />
            <figcaption className="flex items-center justify-between gap-2">
              {v.title}
              <a href={v.src} target="_blank" rel="noopener" className="inline-flex items-center gap-1">
                Open full screen <ExternalLink className="size-3.5" />
              </a>
            </figcaption>
          </figure>
        ))}
      </div>

      {(prev || next) && (
        <nav aria-label="Pagination" className="mt-12 grid gap-4 border-t border-zinc-200 pt-6 sm:grid-cols-2 dark:border-zinc-800">
          {prev ? (
            <Link
              href={`/docs/${prev.slug}`}
              className="group rounded-xl border border-zinc-200 p-4 hover:border-accent dark:border-zinc-800"
            >
              <span className="flex items-center gap-1 text-xs text-zinc-500">
                <ChevronLeft className="size-3.5" /> Previous
              </span>
              <span className="mt-1 block font-medium group-hover:text-accent">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/docs/${next.slug}`}
              className="group rounded-xl border border-zinc-200 p-4 text-right hover:border-accent dark:border-zinc-800"
            >
              <span className="flex items-center justify-end gap-1 text-xs text-zinc-500">
                Next <ChevronRight className="size-3.5" />
              </span>
              <span className="mt-1 block font-medium group-hover:text-accent">{next.title}</span>
            </Link>
          )}
        </nav>
      )}
    </article>
  );
}
