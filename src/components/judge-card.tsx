import { RiChat3Line, RiRefreshLine } from "@remixicon/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { Judge } from "@/lib/judges";
import { cn } from "@/lib/utils";

export type JudgeStatus = "pending" | "streaming" | "done" | "error";

export interface JudgeState {
  status: JudgeStatus;
  text: string;
  score: number | null;
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) {
    return (
      <Badge variant="outline" className="text-muted-foreground">
        Score unavailable
      </Badge>
    );
  }
  return (
    <Badge className="h-6 gap-1 bg-foreground px-2.5 text-sm text-background">
      <span className="font-semibold tabular-nums">{score}</span>
      <span className="opacity-70">/10</span>
    </Badge>
  );
}

export function JudgeCard({
  judge,
  state,
  onAsk,
  disabled = false,
}: {
  judge: Judge;
  state: JudgeState;
  onAsk?: () => void;
  disabled?: boolean;
}) {
  return (
    <Card
      size="sm"
      className={cn(
        "h-full ring-1 transition-shadow",
        state.status === "done" || state.status === "error"
          ? judge.accent
          : "ring-border",
      )}
    >
      <CardHeader className="flex-row items-center gap-3">
        <span
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-muted text-2xl"
          aria-hidden
        >
          {judge.emoji}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-heading text-base font-semibold">
            {judge.name}
          </span>
          <span className="truncate text-xs text-muted-foreground">
            {judge.role}
          </span>
        </div>
        <div className="ml-auto">
          {(state.status === "done" || state.status === "error") && (
            <ScoreBadge score={state.score} />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {state.status === "pending" && (
          <>
            <p className="text-sm italic text-muted-foreground">
              {judge.tagline}
            </p>
            {onAsk && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full"
                disabled={disabled}
                onClick={onAsk}
              >
                <RiChat3Line />
                Ask {judge.name}
              </Button>
            )}
          </>
        )}

        {state.status === "streaming" && state.text.length === 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner /> Deliberating…
          </div>
        )}

        {state.text.length > 0 && (
          <p className="animate-in fade-in text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
            {state.text}
            {state.status === "streaming" && (
              <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-pulse bg-foreground/60" />
            )}
          </p>
        )}

        {state.status === "error" && (
          <div className="space-y-2">
            {state.text.length === 0 && (
              <p className="text-sm text-muted-foreground">
                {judge.name} could not be reached.
              </p>
            )}
            {onAsk && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={onAsk}
              >
                <RiRefreshLine />
                Retry {judge.name}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
