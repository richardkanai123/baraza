import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  submissions: defineTable({
    teamName: v.string(),
    solutionName: v.string(),
    category: v.string(),
    pitchText: v.string(),
    status: v.union(v.literal("visible"), v.literal("hidden")),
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
  })
    .index("by_status_scored", ["status", "scored"])
    .index("by_aggregate_score", ["aggregateScore"]),
});
