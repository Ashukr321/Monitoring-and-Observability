import type { MetadataRoute } from "next";
import { getAllDocs } from "@/lib/content";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "weekly", priority: 1 },
    ...getAllDocs().map((d) => ({
      url: `${site.url}/docs/${d.slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
