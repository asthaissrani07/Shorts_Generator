"use client";

import { UserButton } from "@clerk/nextjs";

export function DashboardHeader({ title }: { title: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-zinc-200 bg-white px-6">
      <h1 className="text-xl font-semibold text-zinc-900">{title}</h1>
      <UserButton />
    </header>
  );
}
