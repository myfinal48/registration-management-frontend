"use client";

import { ApplicationDetail } from "@/components/modules/dashboard/admin/applications";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

function ApplicationDetailContent() {
  const searchParams = useSearchParams();
  const applicationId = searchParams.get("id");

  if (!applicationId) {
    return (
      <div className="flex justify-center items-center py-8">
        <p className="text-muted-foreground">ID de candidature manquant</p>
      </div>
    );
  }

  return <ApplicationDetail applicationId={parseInt(applicationId)} />;
}

export default function ApplicationDetailPage() {
  return (
    <Suspense fallback={
      <div className="flex justify-center py-8">
        <LoadingSpinner />
      </div>
    }>
      <ApplicationDetailContent />
    </Suspense>
  );
}