import { google } from "@ai-sdk/google";
import { createTextStreamResponse, streamText, toTextStream } from "ai";
import { z } from "zod";
import { JUDGES_BY_ID, type JudgeId } from "@/lib/judges";

const bodySchema = z.object({
  judgeId: z.enum(["investor", "engineer", "elder", "climate_data"]),
  pitchText: z.string().min(1).max(8000),
});

const MODEL = "gemini-2.5-flash";

export async function POST(req: Request) {
  let parsed: { judgeId: JudgeId; pitchText: string };
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return new Response("Invalid request body", { status: 400 });
  }

  const judge = JUDGES_BY_ID[parsed.judgeId];

  const result = streamText({
    model: google(MODEL),
    system: judge.systemPrompt,
    prompt: `Here is the hackathon pitch to judge:\n\n"""\n${parsed.pitchText}\n"""`,
  });

  return createTextStreamResponse({
    stream: toTextStream({ stream: result.stream }),
  });
}
