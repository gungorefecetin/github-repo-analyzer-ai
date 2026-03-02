"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/80 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-lg font-bold text-white">
          RepoLens
        </Link>
        <nav className="flex gap-6 text-sm">
          <Link
            href="/"
            className={`transition-colors hover:text-white ${
              pathname === "/" ? "text-white" : "text-gray-400"
            }`}
          >
            Analyze
          </Link>
          <Link
            href="/compare"
            className={`transition-colors hover:text-white ${
              pathname === "/compare" ? "text-white" : "text-gray-400"
            }`}
          >
            Compare
          </Link>
        </nav>
      </div>
    </header>
  );
}
