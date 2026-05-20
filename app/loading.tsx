import { Header } from "@/components/header";
import { PageSkeleton } from "@/components/page-skeleton";

export default function Loading() {
  return (
    <div className="min-h-screen">
      <Header />
      <PageSkeleton />
    </div>
  );
}
