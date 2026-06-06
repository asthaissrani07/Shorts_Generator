"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  MoreVertical,
  Pencil,
  Trash2,
  Play,
  Pause,
  Zap,
  Workflow,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Series } from "@/lib/types";
import { formatDate, utcToLocal } from "@/lib/utils";
import { VIDEO_STYLES } from "@/lib/constants";

export function SeriesList() {
  const router = useRouter();
  const [series, setSeries] = useState<Series[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuId, setMenuId] = useState<string | null>(null);

  const load = async () => {
    const res = await fetch("/api/series");
    const data = await res.json();
    if (Array.isArray(data)) setSeries(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (s: Series) => {
    const next = s.status === "active" ? "paused" : "active";
    await fetch(`/api/series/${s.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    load();
  };

  const deleteSeries = async (id: string) => {
    if (!confirm("Delete this series?")) return;
    await fetch(`/api/series/${id}`, { method: "DELETE" });
    toast.success("Series deleted");
    load();
  };

  const generate = async (id: string) => {
    const res = await fetch("/api/videos/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seriesId: id }),
    });
    if (!res.ok) {
      const err = await res.json();
      toast.error(err.error || "Failed to start generation");
      return;
    }
    toast.success("Video generation started");
    router.push("/dashboard/videos");
  };

  const testWorkflow = async (id: string) => {
    await fetch("/api/videos/workflow-test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seriesId: id }),
    });
    toast.success("Schedule workflow triggered");
    router.push("/dashboard/videos");
  };

  if (loading) {
    return <p className="p-8 text-zinc-400">Loading series...</p>;
  }

  if (series.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 p-16">
        <p className="text-zinc-400">No series yet. Create your first one!</p>
        <Button asChild>
          <Link href="/dashboard/create">Create new series</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-6 p-6 sm:grid-cols-2 lg:grid-cols-3">
      {series.map((s) => {
        const style = VIDEO_STYLES.find((v) => v.id === s.video_style);
        return (
          <Card key={s.id} className="overflow-hidden">
            <div className="relative aspect-[9/16] max-h-48 bg-gradient-to-b from-violet-100 to-zinc-100">
              <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-600">
                {style?.label ?? s.video_style}
              </div>
              <Link
                href={`/dashboard/create?id=${s.id}`}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-2 shadow hover:bg-zinc-100"
              >
                <Pencil className="h-4 w-4" />
              </Link>
            </div>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-semibold text-zinc-900">{s.name}</h3>
                  <p className="text-xs text-zinc-500">
                    {formatDate(s.created_at)} · {s.status}
                  </p>
                  {s.publish_time && (
                    <p className="text-xs text-violet-600 mt-1 font-semibold">
                      Publish Time: {utcToLocal(s.publish_time)} (Local)
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setMenuId(menuId === s.id ? null : s.id)}
                  className="text-zinc-500 hover:text-zinc-900"
                >
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>
              {menuId === s.id && (
                <div className="mt-2 flex flex-col gap-1 rounded-lg border border-zinc-200 bg-zinc-50 p-2 text-sm">
                  <button
                    type="button"
                    className="flex items-center gap-2 px-2 py-1 hover:bg-zinc-100 rounded"
                    onClick={() => toggleStatus(s)}
                  >
                    {s.status === "active" ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4" />
                    )}
                    {s.status === "active" ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    className="flex items-center gap-2 px-2 py-1 text-red-600 hover:bg-red-50 rounded"
                    onClick={() => deleteSeries(s.id)}
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" onClick={() => generate(s.id)}>
                  <Zap className="mr-1 h-3 w-3" /> Generate
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => testWorkflow(s.id)}
                >
                  <Workflow className="mr-1 h-3 w-3" /> Test workflow
                </Button>
              </div>
              <Button
                variant="link"
                className="mt-2 h-auto p-0 text-violet-600"
                asChild
              >
                <Link href="/dashboard/videos">View videos</Link>
              </Button>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
