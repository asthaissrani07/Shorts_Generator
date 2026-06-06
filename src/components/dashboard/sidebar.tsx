"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  Video,
  BookOpen,
  CreditCard,
  Settings,
  Plus,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const nav = [
  { href: "/dashboard", label: "Series", icon: LayoutGrid },
  { href: "/dashboard/videos", label: "Videos", icon: Video },
  { href: "/dashboard/guides", label: "Guides", icon: BookOpen },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-16 items-center gap-2 border-b border-zinc-200 px-4">
        <Image src="/logo.svg" alt="VidMax" width={32} height={32} />
        <span className="font-bold text-violet-600">VidMax</span>
      </div>
      <div className="p-4">
        <Button className="w-full" asChild>
          <Link href="/dashboard/create">
            <Plus className="mr-2 h-4 w-4" />
            Create new series
          </Link>
        </Button>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-base font-medium transition-colors",
              pathname === href || (href !== "/dashboard" && pathname.startsWith(href))
                ? "bg-violet-100 text-violet-700"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
            )}
          >
            <Icon className="h-5 w-5" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="border-t border-zinc-200 p-4 space-y-2">
        <Button variant="outline" className="w-full" asChild>
          <Link href="/dashboard/billing">
            <Sparkles className="mr-2 h-4 w-4" />
            Upgrade plan
          </Link>
        </Button>
      </div>
    </aside>
  );
}
