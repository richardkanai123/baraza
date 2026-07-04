import { mutation, query } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import { v } from "convex/values";

const statusValidator = v.union(v.literal("visible"), v.literal("hidden"));

const submissionDoc = v.object({
  _id: v.id("submissions"),
  _creationTime: v.number(),
  teamName: v.string(),
  solutionName: v.string(),
  category: v.string(),
  pitchText: v.string(),
  status: statusValidator,
  scored: v.boolean(),
  scoreInvestor: v.optional(v.number()),
  feedbackInvestor: v.optional(v.string()),
  scoreEngineer: v.optional(v.number()),
  feedbackEngineer: v.optional(v.string()),
  scoreElder: v.optional(v.number()),
  feedbackElder: v.optional(v.string()),
  scoreClimateData: v.optional(v.number()),
  feedbackClimateData: v.optional(v.string()),
  aggregateScore: v.optional(v.number()),
  verdictText: v.optional(v.string()),
});

/**
 * Intentionally lightweight gate: good enough to keep a live event clean,
 * not meant to be bulletproof security. Compares against a Convex env var
 * (set via `npx convex env set ADMIN_PASSWORD ...`).
 */
function assertAdmin(password: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    throw new Error(
      "ADMIN_PASSWORD is not configured on the Convex deployment",
    );
  }
  if (password !== expected) {
    throw new Error("Invalid admin password");
  }
}

export const submit = mutation({
  args: {
    teamName: v.string(),
    solutionName: v.string(),
    category: v.string(),
    pitchText: v.string(),
  },
  returns: v.id("submissions"),
  handler: async (ctx, args) => {
    return await ctx.db.insert("submissions", {
      teamName: args.teamName,
      solutionName: args.solutionName,
      category: args.category,
      pitchText: args.pitchText,
      status: "visible",
      scored: false,
    });
  },
});

export const finalize = mutation({
  args: {
    id: v.id("submissions"),
    scoreInvestor: v.optional(v.number()),
    feedbackInvestor: v.string(),
    scoreEngineer: v.optional(v.number()),
    feedbackEngineer: v.string(),
    scoreElder: v.optional(v.number()),
    feedbackElder: v.string(),
    scoreClimateData: v.optional(v.number()),
    feedbackClimateData: v.string(),
    aggregateScore: v.optional(v.number()),
    verdictText: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    const { id, ...rest } = args;
    const existing = await ctx.db.get("submissions", id);
    if (!existing) {
      throw new Error("Submission not found");
    }
    await ctx.db.patch("submissions", id, {
      ...rest,
      scored: true,
    });
    return null;
  },
});

export const leaderboard = query({
  args: {},
  returns: v.array(submissionDoc),
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("submissions")
      .withIndex("by_status_scored", (q) =>
        q.eq("status", "visible").eq("scored", true),
      )
      .collect();

    return rows.sort(
      (a, b) =>
        (b.aggregateScore ?? -Infinity) - (a.aggregateScore ?? -Infinity),
    );
  },
});

export const getById = query({
  args: { id: v.id("submissions") },
  returns: v.union(submissionDoc, v.null()),
  handler: async (ctx, args) => {
    return await ctx.db.get("submissions", args.id);
  },
});

export const adminList = query({
  args: { password: v.string() },
  returns: v.array(submissionDoc),
  handler: async (ctx: QueryCtx, args) => {
    assertAdmin(args.password);
    return await ctx.db.query("submissions").order("desc").collect();
  },
});

export const setStatus = mutation({
  args: {
    id: v.id("submissions"),
    status: statusValidator,
    password: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    assertAdmin(args.password);
    await ctx.db.patch("submissions", args.id, { status: args.status });
    return null;
  },
});

export const removeSubmission = mutation({
  args: {
    id: v.id("submissions"),
    password: v.string(),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    assertAdmin(args.password);
    await ctx.db.delete("submissions", args.id);
    return null;
  },
});
