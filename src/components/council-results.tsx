import {
  RiArrowRightLine,
  RiAuctionLine,
  RiRefreshLine,
} from "@remixicon/react";
import Link from "next/link";

import { JudgeCard } from "@/components/judge-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { VerdictCard } from "@/components/verdict-card";
import type { CouncilResultsState } from "@/hooks/use-submission-flow";
import { JUDGES } from "@/lib/judges";

function ResultsSubtitle({
  teamName,
  phase,
  allJudgesDone,
  askedCount,
}: Pick<
  CouncilResultsState,
  "teamName" | "phase" | "allJudgesDone" | "askedCount"
>) {
  const status =
    phase === "done"
      ? "The council has ruled."
      : allJudgesDone
        ? "All judges have spoken — call for the verdict."
        : `Summon each judge to hear their critique (${askedCount}/${JUDGES.length}).`;

  return (
    <p className="text-sm text-muted-foreground">
      by {teamName} · {status}
    </p>
  );
}

export function CouncilResults({ results }: { results: CouncilResultsState }) {
  const {
    teamName,
    solutionName,
    phase,
    judgeStates,
    verdict,
    aggregate,
    askJudge,
    getVerdict,
    busy,
    allJudgesDone,
    askedCount,
    canGetVerdict,
    finalizeError,
    isFinalizing,
    canRetryFinalize,
    retryFinalize,
  } = results;

  const canAsk = phase === "judging" && verdict.status === "idle";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {solutionName || "Your solution"}
        </h1>
        <ResultsSubtitle
          teamName={teamName}
          phase={phase}
          allJudgesDone={allJudgesDone}
          askedCount={askedCount}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {JUDGES.map((judge) => (
          <JudgeCard
            key={judge.id}
            judge={judge}
            state={judgeStates[judge.id]}
            onAsk={canAsk ? () => askJudge(judge) : undefined}
            disabled={busy}
          />
        ))}
      </div>

      {canGetVerdict && (
        <div className="flex justify-center">
          <Button size="lg" onClick={() => void getVerdict()}>
            <RiAuctionLine />
            Get the Council&apos;s Verdict
          </Button>
        </div>
      )}

      {verdict.status !== "idle" && (
        <VerdictCard
          status={verdict.status}
          text={verdict.text}
          aggregate={aggregate}
        />
      )}

      {phase === "done" && !finalizeError && (
        <Card className="border-emerald-500/40 bg-emerald-500/5 ring-emerald-500/20">
          <CardContent className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium">
              Saved. Your solution is now on the public leaderboard.
            </p>
            <Button asChild>
              <Link href="/leaderboard">
                View the Leaderboard
                <RiArrowRightLine />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {canRetryFinalize && (
        <Card className="border-destructive/40 bg-destructive/5 ring-destructive/20">
          <CardContent className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium text-destructive">
              We couldn&apos;t save your completed scores. Nothing is lost —
              retry.
            </p>
            <Button
              variant="destructive"
              disabled={isFinalizing}
              onClick={retryFinalize}
            >
              {isFinalizing ? <Spinner /> : <RiRefreshLine />}
              Retry save
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
