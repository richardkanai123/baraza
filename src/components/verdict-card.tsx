import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import type { VerdictStatus } from "@/hooks/use-submission-flow";

export function VerdictCard({
  status,
  text,
  aggregate,
}: {
  status: VerdictStatus;
  text: string;
  aggregate: number | null;
}) {
  return (
    <Card className="border-2 border-primary/50 bg-linear-to-br from-primary/10 via-background to-background ring-primary/20">
      <CardHeader className="flex-row items-center gap-3">
        <span className="text-2xl" aria-hidden>
          ⚖️
        </span>
        <CardTitle className="text-lg">The Council&apos;s Verdict</CardTitle>
        {aggregate !== null && (
          <Badge className="ml-auto h-8 gap-1 bg-primary px-3 text-base text-primary-foreground">
            <span className="font-bold tabular-nums">
              {aggregate.toFixed(1)}
            </span>
            <span className="opacity-70">/10</span>
          </Badge>
        )}
      </CardHeader>
      <CardContent>
        {status === "streaming" && text.length === 0 ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Spinner /> The council confers…
          </div>
        ) : (
          <p className="text-base leading-relaxed text-foreground animate-in fade-in">
            {text}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
