"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { RiArrowDownSLine, RiTrophyLine } from "@remixicon/react";

import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { categoryBadgeClass } from "@/lib/categories";
import { JUDGES_BY_ID } from "@/lib/judges";
import { cn } from "@/lib/utils";

const COLUMN_COUNT = 5;

function rankStyle(rank: number): string {
  if (rank === 1) return "bg-amber-400 text-amber-950";
  if (rank === 2) return "bg-zinc-300 text-zinc-800";
  if (rank === 3) return "bg-orange-400/80 text-orange-950";
  return "bg-muted text-muted-foreground";
}

export default function LeaderboardPage() {
  const rows = useQuery(api.submissions.leaderboard);

  return (
    <div className="flex min-h-full flex-col bg-linear-to-b from-background to-muted/30">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:py-10">
        <div className="mb-6 flex items-center gap-3">
          <RiTrophyLine className="size-7 text-amber-500" />
          <div>
            <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Leaderboard
            </h1>
            <p className="text-sm text-muted-foreground sm:text-base">
              Live rankings from the council of the sea.
            </p>
          </div>
        </div>

        {rows === undefined ? (
          <div className="flex items-center justify-center gap-2 py-24 text-muted-foreground">
            <Spinner /> Loading rankings…
          </div>
        ) : rows.length === 0 ? (
          <EmptyState />
        ) : (
          <Card className="overflow-hidden py-0 rounded-none">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-16 text-center">#</TableHead>
                    <TableHead>Solution</TableHead>
                    <TableHead className="hidden sm:table-cell">
                      Category
                    </TableHead>
                    <TableHead className="text-right">Score</TableHead>
                    <TableHead className="w-10">
                      <span className="sr-only">Toggle details</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row, index) => (
                    <LeaderboardRow
                      key={row._id}
                      row={row}
                      rank={index + 1}
                      index={index}
                    />
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="py-16">
      <CardContent className="flex flex-col items-center gap-4 text-center">
        <span className="text-4xl" aria-hidden>
          🌊
        </span>
        <div>
          <p className="font-heading text-lg font-semibold">No verdicts yet</p>
          <p className="text-sm text-muted-foreground">
            Be the first to bring an idea before the council.
          </p>
        </div>
        <Button asChild>
          <Link href="/">Submit a solution</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function LeaderboardRow({
  row,
  rank,
  index,
}: {
  row: Doc<"submissions">;
  rank: number;
  index: number;
}) {
  const [expanded, setExpanded] = useState(false);
  const detailId = useId();
  const toggle = () => setExpanded((v) => !v);

  return (
    <>
      <TableRow
        onClick={toggle}
        style={{ animationDelay: `${Math.min(index, 12) * 40}ms` }}
        className={cn(
          "cursor-pointer fade-in animate-in fill-mode-both duration-500",
          "motion-reduce:animate-none",
          rank === 1 && "bg-amber-400/5",
        )}
      >
        <TableCell className="text-center">
          <span
            className={cn(
              "inline-flex size-9 items-center justify-center rounded-full font-heading text-base font-bold tabular-nums",
              rankStyle(rank),
            )}
          >
            {rank}
          </span>
        </TableCell>

        <TableCell className="whitespace-normal">
          <span className="block font-heading text-base font-semibold sm:text-lg">
            {row.solutionName}
          </span>
          <span className="block text-sm text-muted-foreground">
            {row.teamName}
          </span>
          <Badge
            variant="outline"
            className={cn(
              "mt-1.5 w-fit sm:hidden",
              categoryBadgeClass(row.category),
            )}
          >
            {row.category}
          </Badge>
        </TableCell>

        <TableCell className="hidden sm:table-cell">
          <Badge variant="outline" className={categoryBadgeClass(row.category)}>
            {row.category}
          </Badge>
        </TableCell>

        <TableCell className="text-right">
          <span className="font-heading text-2xl font-bold tabular-nums sm:text-3xl">
            {row.aggregateScore !== undefined
              ? row.aggregateScore.toFixed(1)
              : "—"}
          </span>
          <span className="ml-1 text-xs text-muted-foreground">/10</span>
        </TableCell>

        <TableCell className="text-right">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggle();
            }}
            aria-expanded={expanded}
            aria-controls={detailId}
            className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring active:scale-95"
          >
            <span className="sr-only">
              {expanded ? "Hide details" : "Show details"}
            </span>
            <RiArrowDownSLine
              aria-hidden
              className={cn(
                "size-5 transition-transform duration-200 ease-out",
                expanded && "rotate-180",
              )}
            />
          </button>
        </TableCell>
      </TableRow>

      {expanded && (
        <TableRow id={detailId} className="hover:bg-transparent">
          <TableCell colSpan={COLUMN_COUNT} className="whitespace-normal p-0">
            <RowDetail id={row._id} />
          </TableCell>
        </TableRow>
      )}
    </>
  );
}

function RowDetail({ id }: { id: Id<"submissions"> }) {
  const detail = useQuery(api.submissions.getById, { id });

  if (detail === undefined) {
    return (
      <div className="flex items-center gap-2 bg-muted/30 px-5 py-4 text-sm text-muted-foreground">
        <Spinner /> Loading feedback…
      </div>
    );
  }
  if (detail === null) return null;

  const judgeRows = [
    {
      judge: JUDGES_BY_ID.investor,
      score: detail.scoreInvestor,
      feedback: detail.feedbackInvestor,
    },
    {
      judge: JUDGES_BY_ID.engineer,
      score: detail.scoreEngineer,
      feedback: detail.feedbackEngineer,
    },
    {
      judge: JUDGES_BY_ID.elder,
      score: detail.scoreElder,
      feedback: detail.feedbackElder,
    },
    {
      judge: JUDGES_BY_ID.climate_data,
      score: detail.scoreClimateData,
      feedback: detail.feedbackClimateData,
    },
  ];

  return (
    <div className="flex flex-col gap-5 bg-muted/30 px-5 py-5 fade-in slide-in-from-top-1 animate-in duration-200 motion-reduce:animate-none">
      {detail.verdictText && (
        <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
          <p className="mb-1 flex items-center gap-2 text-sm font-semibold">
            <span aria-hidden>⚖️</span> The Council&apos;s Verdict
          </p>
          <p className="text-sm leading-relaxed text-foreground/90">
            {detail.verdictText}
          </p>
        </div>
      )}

      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        {judgeRows.map(({ judge, score, feedback }) => (
          <div key={judge.id} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xl" aria-hidden>
                {judge.emoji}
              </span>
              <span className="text-sm font-semibold">{judge.name}</span>
              <Badge variant="outline" className="ml-auto tabular-nums">
                {score !== undefined ? `${score}/10` : "N/A"}
              </Badge>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {feedback ?? "Score unavailable"}
            </p>
          </div>
        ))}
      </div>

      <Separator />

      <p className="text-sm leading-relaxed text-foreground/80">
        <span className="font-semibold">Pitch: </span>
        {detail.pitchText}
      </p>
    </div>
  );
}
