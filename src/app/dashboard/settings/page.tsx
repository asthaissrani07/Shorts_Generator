"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { DashboardHeader } from "@/components/dashboard/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { SocialConnection } from "@/lib/types";

const PLATFORMS = [
  { id: "youtube", label: "YouTube", color: "text-red-500" },
  { id: "instagram", label: "Instagram", color: "text-pink-500" },
  { id: "tiktok", label: "TikTok", color: "text-zinc-900" },
] as const;

export default function SettingsPage() {
  const { user } = useUser();
  const [connections, setConnections] = useState<SocialConnection[]>([]);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    const res = await fetch("/api/social");
    const data = await res.json();
    if (Array.isArray(data)) setConnections(data);
  };

  useEffect(() => {
    load();
  }, []);

  const isConnected = (platform: string) =>
    connections.some((c) => c.platform === platform && c.connected);

  const connect = async (platform: string) => {
    const res = await fetch("/api/social/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform }),
    });
    const data = await res.json();
    if (data.redirectUrl) {
      window.location.href = data.redirectUrl;
      return;
    }
    if (!res.ok) {
      toast.error(data.error || "Failed to connect");
      return;
    }
    toast.success(data.message || "Connected");
    load();
  };

  const disconnect = async (platform: string) => {
    await fetch("/api/social/disconnect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ platform }),
    });
    toast.success("Disconnected");
    load();
  };

  const deleteAccount = async () => {
    if (
      !confirm(
        "Delete your account and all data? This cannot be undone."
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      const res = await fetch("/api/account/delete", { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      window.location.href = "/";
    } catch {
      toast.error("Could not delete account");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <DashboardHeader title="Settings" />
      <div className="mx-auto max-w-2xl space-y-6 p-6">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Full name</Label>
              <Input
                readOnly
                value={user?.fullName ?? ""}
                className="mt-1"
              />
            </div>
            <div>
              <Label>Email</Label>
              <Input
                readOnly
                value={user?.primaryEmailAddress?.emailAddress ?? ""}
                className="mt-1"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Social accounts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-zinc-400">
              Connect platforms to auto-publish scheduled videos. YouTube uses
              Google OAuth; Instagram/TikTok need production app review.
            </p>
            {PLATFORMS.map((p) => {
              const connected = isConnected(p.id);
              const conn = connections.find((c) => c.platform === p.id);
              return (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded-lg border border-zinc-200 bg-zinc-50 p-4"
                >
                  <div>
                    <p className={`font-medium ${p.color}`}>{p.label}</p>
                    {connected && conn?.account_name && (
                      <p className="text-xs text-zinc-500">
                        {conn.account_name}
                      </p>
                    )}
                  </div>
                  {connected ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => disconnect(p.id)}
                    >
                      Disconnect
                    </Button>
                  ) : (
                    <Button size="sm" onClick={() => connect(p.id)}>
                      Connect account
                    </Button>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="border-red-900/50">
          <CardHeader>
            <CardTitle className="text-red-400">Danger zone</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-sm text-zinc-400">
              Permanently delete your account and all series, videos, and
              connections.
            </p>
            <Button
              variant="destructive"
              onClick={deleteAccount}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete account"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
