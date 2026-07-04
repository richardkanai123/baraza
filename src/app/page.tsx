"use client";

import { CouncilResults } from "@/components/council-results";
import { SiteHeader } from "@/components/site-header";
import { SubmissionForm } from "@/components/submission-form";
import { useSubmissionFlow } from "@/hooks/use-submission-flow";

export default function SubmitPage() {
  const { phase, form, results } = useSubmissionFlow();

  return (
    <div className="flex min-h-full flex-col bg-linear-to-b from-background to-muted/30">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:py-10">
        {phase === "form" ? (
          <SubmissionForm form={form} />
        ) : (
          <CouncilResults results={results} />
        )}
      </main>
    </div>
  );
}
