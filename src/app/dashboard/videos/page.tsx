import { DashboardHeader } from "@/components/dashboard/header";
import { VideosList } from "@/components/dashboard/videos-list";

export default function VideosPage() {
  return (
    <>
      <DashboardHeader title="Videos" />
      <VideosList />
    </>
  );
}
