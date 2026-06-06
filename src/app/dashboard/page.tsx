import { DashboardHeader } from "@/components/dashboard/header";
import { SeriesList } from "@/components/dashboard/series-list";

export default function DashboardPage() {
  return (
    <>
      <DashboardHeader title="Your series" />
      <SeriesList />
    </>
  );
}
