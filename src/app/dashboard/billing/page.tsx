"use client";

import React from "react";
import { PricingTable } from "@clerk/nextjs";
import { DashboardHeader } from "@/components/dashboard/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

class BillingErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: any, errorInfo: any) {
    console.error("Clerk billing component failed to load:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function BillingFallback() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "Perfect for testing the pipeline",
      features: [
        "1 active series",
        "Manual video generation",
        "Local rendering fallback",
        "Email notifications",
      ],
      buttonText: "Current Plan",
      current: true,
    },
    {
      name: "Basic",
      price: "$9.99",
      period: "/month",
      description: "For growing creators",
      features: [
        "3 active series",
        "Automated scheduling",
        "YouTube Shorts integration",
        "Standard priority queue",
      ],
      buttonText: "Upgrade to Basic",
      current: false,
    },
    {
      name: "Unlimited",
      price: "$19.99",
      period: "/month",
      description: "For power publishers",
      features: [
        "Unlimited active series",
        "All platforms (IG, TikTok, YouTube)",
        "Priority rendering queue",
        "Auto-publishing on autopilot",
      ],
      buttonText: "Upgrade to Unlimited",
      current: false,
    },
  ];

  return (
    <div className="mt-8 space-y-6">
      <div className="rounded-lg border border-yellow-500/30 bg-yellow-50/50 p-4 text-sm text-yellow-800">
        <p className="font-semibold">Clerk Billing is disabled or not configured in your development dashboard.</p>
        <p className="mt-1">
          Showing local pricing mockup plans. To enable real payments, go to the Clerk Dashboard → Configure → Billing.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`relative flex flex-col justify-between rounded-2xl border bg-white p-6 shadow-sm transition-all hover:shadow-md ${
              p.name === "Basic" ? "border-violet-500 ring-1 ring-violet-500" : "border-zinc-200"
            }`}
          >
            {p.name === "Basic" && (
              <span className="absolute -top-3 right-6 rounded-full bg-violet-600 px-3 py-1 text-xs font-semibold text-white">
                Popular
              </span>
            )}
            <div>
              <h3 className="text-xl font-bold text-zinc-900">{p.name}</h3>
              <p className="mt-1 text-xs text-zinc-500">{p.description}</p>
              <div className="mt-4 flex items-baseline text-zinc-950">
                <span className="text-4xl font-extrabold tracking-tight">{p.price}</span>
                {p.period && <span className="ml-1 text-sm font-semibold text-zinc-500">{p.period}</span>}
              </div>
              <ul className="mt-6 space-y-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-xs text-zinc-600">
                    <svg
                      className="h-4 w-4 shrink-0 text-violet-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-8">
              <button
                type="button"
                disabled={p.current}
                className={`w-full rounded-lg px-4 py-2 text-center text-sm font-semibold transition-colors ${
                  p.current
                    ? "bg-zinc-100 text-zinc-500 cursor-default"
                    : "bg-violet-600 text-white hover:bg-violet-700 cursor-pointer"
                }`}
              >
                {p.buttonText}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BillingPage() {
  const isDev = process.env.NODE_ENV === "development";

  return (
    <>
      <DashboardHeader title="Billing & subscription" />
      <div className="mx-auto max-w-4xl space-y-6 p-6">
        <Card>
          <CardHeader>
            <CardTitle>Choose your plan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-6 text-sm text-zinc-400">
              Enable Clerk Billing in your Clerk dashboard (Configure → Billing).
              Set user metadata <code className="text-violet-400">plan</code> to{" "}
              <code>basic</code> or <code>unlimited</code> after subscription.
              Free plan allows 1 series.
            </p>
            <div className="clerk-pricing-wrapper">
              {isDev ? (
                <BillingFallback />
              ) : (
                <BillingErrorBoundary fallback={<BillingFallback />}>
                  <PricingTable />
                </BillingErrorBoundary>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
