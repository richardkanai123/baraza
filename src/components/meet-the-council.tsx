import { RiArrowRightSLine, RiCheckLine } from "@remixicon/react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Separator } from "@/components/ui/separator";
import { type Judge, JUDGES } from "@/lib/judges";
import { cn } from "@/lib/utils";

export function MeetTheCouncil() {
  return (
    <div className="order-1 flex flex-col gap-3 lg:order-2">
      <div className="flex flex-col gap-0.5">
        <h2 className="font-heading text-lg font-semibold">Meet the council</h2>
        <p className="text-sm text-muted-foreground">
          Tap a judge to see how they score.
        </p>
      </div>
      {JUDGES.map((judge, index) => (
        <PanelistCard key={judge.id} judge={judge} index={index} />
      ))}
    </div>
  );
}

function PanelistCard({ judge, index }: { judge: Judge; index: number }) {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button
          type="button"
          style={{ animationDelay: `${index * 70}ms` }}
          className={cn(
            "group w-full rounded-xl border bg-card p-4 text-left shadow-sm ring-1 ring-transparent",
            judge.accent,
            "fade-in-0 slide-in-from-bottom-2 animate-in fill-mode-both duration-300",
            "cursor-pointer transition-transform ease-out outline-none",
            "hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99]",
            "motion-reduce:animate-none motion-reduce:transition-none",
          )}
        >
          <span className="flex items-center gap-3">
            <span
              aria-hidden
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-background/60 text-xl"
            >
              {judge.emoji}
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-heading text-sm font-semibold">
                {judge.name}
              </span>
              <span className="block truncate text-sm text-muted-foreground">
                {judge.role}
              </span>
            </span>
            <RiArrowRightSLine
              aria-hidden
              className="size-5 shrink-0 text-muted-foreground transition-transform ease-out group-hover:translate-x-0.5"
            />
          </span>
        </button>
      </DrawerTrigger>

      <DrawerContent>
        <div className="mx-auto w-full max-w-md">
          <DrawerHeader>
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-full border bg-background text-2xl",
                  judge.accent,
                )}
              >
                {judge.emoji}
              </span>
              <div className="min-w-0">
                <DrawerTitle>{judge.name}</DrawerTitle>
                <DrawerDescription>{judge.role}</DrawerDescription>
              </div>
            </div>
          </DrawerHeader>

          <div className="flex flex-col gap-4 px-4 pb-2">
            <p
              className={cn(
                "border-l-2 pl-3 text-sm font-medium italic",
                judge.accent,
              )}
            >
              &ldquo;{judge.tagline}&rdquo;
            </p>
            <p className="text-sm text-muted-foreground">{judge.bio}</p>

            <Separator />

            <div className="flex flex-col gap-2">
              <p className="text-sm font-medium">What they weigh</p>
              <ul className="flex flex-col gap-1.5">
                {judge.focus.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <RiCheckLine className="mt-0.5 size-4 shrink-0 text-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">Close</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
