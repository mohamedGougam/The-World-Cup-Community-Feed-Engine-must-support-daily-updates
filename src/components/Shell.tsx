"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/groups", label: "Country Groups" },
  { href: "/drafts", label: "Draft Feed" },
  { href: "/settings", label: "Settings" },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-full flex flex-col bg-slate-50 text-slate-900">
      <header className="bg-[#0b1f33] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
            {/* Logo asset in public/ (JPEG/PNG/SVG); file was mislabeled .svg when it is raster. */}
            <img
              src="/kawn-logo.jpg"
              alt="Kawn"
              width={160}
              height={40}
              fetchPriority="high"
              className="h-9 w-auto max-w-[200px] shrink-0 object-contain object-left"
            />
            <div>
            <div className="text-xs font-medium uppercase tracking-wide text-orange-300">
              Kawn
            </div>
            <h1 className="text-lg font-semibold leading-tight">
              National Team Community Feed Engine
            </h1>
            <p className="text-sm text-slate-300">
              Daily fan content, approvals, and publishing
            </p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-2">
            {nav.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                    active
                      ? "bg-orange-500 text-white"
                      : "bg-white/10 text-white hover:bg-white/15"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
