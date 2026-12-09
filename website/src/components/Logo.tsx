import Link from "next/link";
import { site } from "@/lib/site";

export default function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="flex items-center gap-2 font-semibold tracking-tight">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.svg" alt="" width={24} height={24} className="size-6" />
      <span className="truncate">{site.name}</span>
    </Link>
  );
}
