export type PlanId = "free" | "basic" | "unlimited";

export const PLAN_LIMITS: Record<
  PlanId,
  { maxSeries: number; socialPublish: boolean; label: string }
> = {
  free: { maxSeries: 9999, socialPublish: true, label: "Free" },
  basic: { maxSeries: 9999, socialPublish: true, label: "Basic" },
  unlimited: { maxSeries: 9999, socialPublish: true, label: "Unlimited" },
};

export function getPlanFromMetadata(
  metadata?: Record<string, unknown> | null
): PlanId {
  const plan = metadata?.plan as string | undefined;
  if (plan === "basic" || plan === "unlimited") return plan;
  return "free";
}
