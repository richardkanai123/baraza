import { RiSendPlaneLine } from "@remixicon/react";

import { MeetTheCouncil } from "@/components/meet-the-council";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { SubmissionFormState } from "@/hooks/use-submission-flow";
import { CATEGORIES, categoryDotClass } from "@/lib/categories";
import { cn } from "@/lib/utils";

const PITCH_MAX = 8000;

export function SubmissionForm({ form }: { form: SubmissionFormState }) {
  const {
    teamName,
    solutionName,
    category,
    pitchText,
    submitting,
    setTeamName,
    setSolutionName,
    setCategory,
    setPitchText,
    onSubmit,
  } = form;

  return (
    <div className="mx-auto grid w-full max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <Card
        size="default"
        className="order-2 overflow-hidden  lg:order-1"
      >
        <CardHeader>
          <Badge variant="secondary" className="w-fit font-normal">
            Step 1 · The petition
          </Badge>
          <CardTitle className="font-heading text-2xl">
            Present your solution
          </CardTitle>
          <CardDescription>
            The council hears one judge at a time, then rules together. Say what
            you built, who it serves, and why it holds on the coast.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit}>
            <FieldGroup>
              <div className="grid gap-6 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor="teamName">Team name</FieldLabel>
                  <Input
                    id="teamName"
                    value={teamName}
                    onChange={(e) => setTeamName(e.target.value)}
                    placeholder="e.g. Pwani Innovators"
                    maxLength={80}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="solutionName">Solution name</FieldLabel>
                  <Input
                    id="solutionName"
                    value={solutionName}
                    onChange={(e) => setSolutionName(e.target.value)}
                    placeholder="e.g. SamakiTrack"
                    maxLength={80}
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel>Category</FieldLabel>
                <ToggleGroup
                  type="single"
                  size="sm"
                  variant="outline"
                  value={category}
                  onValueChange={(value) => value && setCategory(value)}
                  className="w-full flex-wrap justify-start gap-2"
                >
                  {CATEGORIES.map((c) => (
                    <ToggleGroupItem
                      key={c.value}
                      value={c.value}
                      aria-label={c.value}
                      className="gap-2 rounded-full transition-colors data-[state=on]:border-primary/70 data-[state=on]:bg-primary/10 data-[state=on]:text-foreground"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "size-2 rounded-full",
                          categoryDotClass(c.value),
                        )}
                      />
                      {c.value}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
                <FieldDescription>
                  Pick the arena your idea competes in.
                </FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="pitch">Your pitch</FieldLabel>
                <Textarea
                  id="pitch"
                  value={pitchText}
                  onChange={(e) => setPitchText(e.target.value)}
                  rows={10}
                  maxLength={PITCH_MAX}
                  placeholder="Sketch the problem, your solution, and who it helps — fisherfolk, traders, tour operators. What makes it work on the coast?"
                  className="resize-y"
                />
                <FieldDescription className="flex items-center justify-between gap-2">
                  <span>Problem, solution, and who it serves.</span>
                  <span
                    className={cn(
                      "tabular-nums",
                      pitchText.length > PITCH_MAX * 0.95 && "text-destructive",
                    )}
                  >
                    {pitchText.length}/{PITCH_MAX}
                  </span>
                </FieldDescription>
              </Field>

              <Button
                type="submit"
                size="lg"
                className="w-full active:scale-[0.99]"
                disabled={submitting}
              >
                {submitting ? (
                  <Spinner />
                ) : (
                  <RiSendPlaneLine data-icon="inline-start" />
                )}
                Bring it before the council
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      <MeetTheCouncil />
    </div>
  );
}
