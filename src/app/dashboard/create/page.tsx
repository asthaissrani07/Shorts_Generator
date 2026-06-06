import { Suspense } from "react";
import { DashboardHeader } from "@/components/dashboard/header";
import { CreateSeriesFlow } from "@/components/create/create-series-flow";

export default function CreateSeriesPage() {
  return (
    <>
      <DashboardHeader title="Create series" />
      <div className="p-6 text-zinc-900">
        <Suspense fallback={<p className="text-zinc-600">Loading...</p>}>
          <CreateSeriesFlow />
        </Suspense>
      </div>
    </>
  );
}
