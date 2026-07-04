import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { z } from "zod";

const bodySchema = z.object({
  pitchText: z.string().min(1).max(8000),
  judgeFeedback: z.object({
    investor: z.string(),
    engineer: z.string(),
    elder: z.string(),
    climate_data: z.string(),
  }),
});

const MODEL = "gemini-2.5-flash";

const SYSTEM_PROMPT = `You are "Baraza la Bahari" — the council of the sea — speaking as one unified voice after your four judges have deliberated. Your judges are a blue-economy investor, a marine technologist, a community elder, and a climate/data/compliance officer.

Synthesize their four critiques into ONE short, credible closing verdict of 2 to 3 sentences. Speak with quiet authority and warmth, like a council delivering its ruling. Weave together the strongest theme from each lens (business, technical, community, sustainability/compliance) without listing them mechanically or quoting the judges. Do NOT invent a numeric score, do NOT use bullet points, and do NOT exceed 3 sentences.`;

export async function POST(req: Request) {
  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return new Response("Invalid request body", { status: 400 });
  }

  const { pitchText, judgeFeedback } = parsed;

  const prompt = `The pitch under review:\n"""\n${pitchText}\n"""\n\nThe four judges said:\n\nInvestor (Bi Amina): ${judgeFeedback.investor}\n\nMarine Technologist (Mhandisi Juma): ${judgeFeedback.engineer}\n\nCommunity Elder (Mzee Bakari): ${judgeFeedback.elder}\n\nClimate, Data & Compliance (Dr. Zawadi): ${judgeFeedback.climate_data}\n\nNow deliver the council's closing verdict.`;

  const result = streamText({
    model: google(MODEL),
    system: SYSTEM_PROMPT,
    prompt,
  });

  return result.toTextStreamResponse();
}
