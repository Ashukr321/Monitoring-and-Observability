import { getAssets, readAsset } from "@/lib/content";

// Only the files listed here are served; any other path is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAssets().map((p) => ({ path: p.split("/") }));
}

const TYPES: Record<string, string> = {
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  html: "text/html; charset=utf-8",
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const repoPath = (await params).path.map(decodeURIComponent).join("/");
  const file = readAsset(repoPath);
  if (!file) return new Response("Not found", { status: 404 });
  const ext = repoPath.slice(repoPath.lastIndexOf(".") + 1).toLowerCase();
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": TYPES[ext] ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
