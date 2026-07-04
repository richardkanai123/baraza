"use client";

import { useMutation } from "convex/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";

import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import type { JudgeState } from "@/components/judge-card";
import {
  type Judge,
  JUDGES,
  type JudgeId,
  parseScore,
  stripScoreLine,
} from "@/lib/judges";
import { streamTextRequest } from "@/lib/stream-client";

export type Phase = "form" | "judging" | "done";
export type VerdictStatus = "idle" | "streaming" | "done" | "error";
export interface Verdict {
  status: VerdictStatus;
  text: string;
}

interface FinalizePayload {
  id: Id<"submissions">;
  scoreInvestor?: number;
  feedbackInvestor: string;
  scoreEngineer?: number;
  feedbackEngineer: string;
  scoreElder?: number;
  feedbackElder: string;
  scoreClimateData?: number;
  feedbackClimateData: string;
  aggregateScore?: number;
  verdictText: string;
}

function initialJudgeStates(): Record<JudgeId, JudgeState> {
  return {
    investor: { status: "pending", text: "", score: null },
    engineer: { status: "pending", text: "", score: null },
    elder: { status: "pending", text: "", score: null },
    climate_data: { status: "pending", text: "", score: null },
  };
}

/**
 * Owns the entire submission -> per-judge critique -> verdict -> persist flow.
 * Kept separate from the UI so pages/components stay presentational.
 */
export function useSubmissionFlow() {
  const submit = useMutation(api.submissions.submit);
  const finalize = useMutation(api.submissions.finalize);

  const [phase, setPhase] = useState<Phase>("form");
  const [teamName, setTeamName] = useState("");
  const [solutionName, setSolutionName] = useState("");
  const [category, setCategory] = useState("");
  const [pitchText, setPitchText] = useState("");

  const [submissionId, setSubmissionId] = useState<Id<"submissions"> | null>(
    null,
  );
  const [judgingPitch, setJudgingPitch] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [judgeStates, setJudgeStates] =
    useState<Record<JudgeId, JudgeState>>(initialJudgeStates);
  const [verdict, setVerdict] = useState<Verdict>({ status: "idle", text: "" });
  const [aggregate, setAggregate] = useState<number | null>(null);
  const [finalizeError, setFinalizeError] = useState(false);
  const [isFinalizing, setIsFinalizing] = useState(false);

  const finalizePayloadRef = useRef<FinalizePayload | null>(null);

  const updateJudge = useCallback((id: JudgeId, patch: Partial<JudgeState>) => {
    setJudgeStates((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
  }, []);

  const runFinalize = useCallback(
    async (payload: FinalizePayload) => {
      setIsFinalizing(true);
      setFinalizeError(false);
      try {
        await finalize(payload);
        finalizePayloadRef.current = null;
        setPhase("done");
      } catch {
        setFinalizeError(true);
        toast.error(
          "Could not save the results. Your scores are safe — retry.",
        );
      } finally {
        setIsFinalizing(false);
      }
    },
    [finalize],
  );

  const retryFinalize = useCallback(() => {
    if (finalizePayloadRef.current) {
      void runFinalize(finalizePayloadRef.current);
    }
  }, [runFinalize]);

  // Summon a single judge on demand and stream their critique.
  const askJudge = useCallback(
    async (judge: Judge) => {
      updateJudge(judge.id, { status: "streaming", text: "", score: null });
      try {
        const full = await streamTextRequest(
          "/api/judge",
          { judgeId: judge.id, pitchText: judgingPitch },
          (partial) => {
            updateJudge(judge.id, { text: stripScoreLine(partial) });
          },
        );
        updateJudge(judge.id, {
          status: "done",
          text: stripScoreLine(full),
          score: parseScore(full),
        });
      } catch {
        updateJudge(judge.id, { status: "error", score: null });
        toast.error(`${judge.name} could not respond. Try again.`);
      }
    },
    [judgingPitch, updateJudge],
  );

  // Once every judge has spoken, synthesize the verdict and persist everything.
  const getVerdict = useCallback(async () => {
    if (!submissionId) return;

    const byId = {} as Record<
      JudgeId,
      { score: number | null; feedback: string }
    >;
    for (const judge of JUDGES) {
      const s = judgeStates[judge.id];
      byId[judge.id] = {
        score: s.score,
        feedback:
          s.text.trim().length > 0
            ? s.text
            : `${judge.name} could not respond in time.`,
      };
    }

    const validScores = JUDGES.map((j) => byId[j.id].score).filter(
      (s): s is number => s !== null,
    );
    const agg =
      validScores.length > 0
        ? Math.round(
            (validScores.reduce((a, b) => a + b, 0) / validScores.length) * 10,
          ) / 10
        : null;
    setAggregate(agg);

    setVerdict({ status: "streaming", text: "" });
    let verdictText = "";
    try {
      verdictText = await streamTextRequest(
        "/api/verdict",
        {
          pitchText: judgingPitch,
          judgeFeedback: {
            investor: byId.investor.feedback,
            engineer: byId.engineer.feedback,
            elder: byId.elder.feedback,
            climate_data: byId.climate_data.feedback,
          },
        },
        (partial) => setVerdict({ status: "streaming", text: partial }),
      );
      setVerdict({ status: "done", text: verdictText });
    } catch {
      verdictText = "The council could not reach a closing verdict this time.";
      setVerdict({ status: "error", text: verdictText });
    }

    const payload: FinalizePayload = {
      id: submissionId,
      scoreInvestor: byId.investor.score ?? undefined,
      feedbackInvestor: byId.investor.feedback,
      scoreEngineer: byId.engineer.score ?? undefined,
      feedbackEngineer: byId.engineer.feedback,
      scoreElder: byId.elder.score ?? undefined,
      feedbackElder: byId.elder.feedback,
      scoreClimateData: byId.climate_data.score ?? undefined,
      feedbackClimateData: byId.climate_data.feedback,
      aggregateScore: agg ?? undefined,
      verdictText,
    };
    finalizePayloadRef.current = payload;
    await runFinalize(payload);
  }, [judgeStates, judgingPitch, runFinalize, submissionId]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (
        !teamName.trim() ||
        !solutionName.trim() ||
        !category ||
        !pitchText.trim()
      ) {
        toast.error("Please fill in every field before submitting.");
        return;
      }

      setIsSubmitting(true);
      setJudgeStates(initialJudgeStates());
      setVerdict({ status: "idle", text: "" });
      setAggregate(null);
      setFinalizeError(false);

      try {
        const id = await submit({
          teamName: teamName.trim(),
          solutionName: solutionName.trim(),
          category,
          pitchText: pitchText.trim(),
        });
        setSubmissionId(id);
        setJudgingPitch(pitchText.trim());
        setPhase("judging");
      } catch {
        toast.error("Could not submit your idea. Please try again.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [category, pitchText, solutionName, submit, teamName],
  );

  // Derived state (computed during render, not via effects).
  const anyJudgeStreaming = JUDGES.some(
    (j) => judgeStates[j.id].status === "streaming",
  );
  const allJudgesDone = JUDGES.every(
    (j) =>
      judgeStates[j.id].status === "done" ||
      judgeStates[j.id].status === "error",
  );
  const askedCount = JUDGES.filter(
    (j) => judgeStates[j.id].status !== "pending",
  ).length;
  const busy =
    anyJudgeStreaming || verdict.status === "streaming" || isFinalizing;
  const canGetVerdict =
    allJudgesDone && verdict.status === "idle" && !isFinalizing;
  const canRetryFinalize = finalizeError && finalizePayloadRef.current !== null;

  return {
    phase,
    form: {
      teamName,
      solutionName,
      category,
      pitchText,
      submitting: isSubmitting,
      setTeamName,
      setSolutionName,
      setCategory,
      setPitchText,
      onSubmit: handleSubmit,
    },
    results: {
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
    },
  };
}

export type SubmissionFlow = ReturnType<typeof useSubmissionFlow>;
export type SubmissionFormState = SubmissionFlow["form"];
export type CouncilResultsState = SubmissionFlow["results"];
