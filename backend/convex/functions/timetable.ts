import { action, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { createFetBridge, type FetBridgeConfig } from "../lib/fet-bridge";

// NOTE: This import path is resolved at bundle time by Convex. The bridge module
// lives in apps/web/src/lib/fet-bridge.ts and is shared by both web and mobile.

export const generateTimetable = action({
  args: {
    organizationId: v.id("organizations"),
    cbeMode: v.optional(v.boolean()),
    seniorSchoolPath: v.optional(v.union(v.literal("stem"), v.literal("arts"), v.literal("social"))),
    maxSolvingTimeMs: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const config: FetBridgeConfig = {
      cbeMode: args.cbeMode ?? true,
      maxSolvingTimeMs: args.maxSolvingTimeMs ?? 300000,
      seniorSchoolPaths: {
        stem: 1.0,
        arts: 1.0,
        socialSciences: 1.0,
      },
    };

    // Bridge is constructed against the Decimal convex backend.
    // `ctx` provides convex DB access; bridge methods map to convex table writes.
    const bridge = createFetBridge((id: string) => ctx.db as any, config);

    // Pull current scheduling data from convex tables.
    const [activities, teachers, students, rooms, constraints] = await Promise.all([
      ctx.db.query("fet_activities").filter(q => q.eq(q.field("organizationId"), args.organizationId)).collect(),
      ctx.db.query("fet_teachers").filter(q => q.eq(q.field("organizationId"), args.organizationId)).collect(),
      ctx.db.query("fet_students_sets").filter(q => q.eq(q.field("organizationId"), args.organizationId)).collect(),
      ctx.db.query("fet_rooms").filter(q => q.eq(q.field("organizationId"), args.organizationId)).collect(),
      ctx.db.query("fet_constraints").filter(q => q.eq(q.field("organizationId"), args.organizationId)).collect(),
    ]);

    const result = await bridge.generateTimetable({
      activities,
      teachers,
      students,
      rooms,
      constraints,
    });

    // Persist the generated timetable record.
    const timetableId = await ctx.db.insert("fet_timetables", {
      organizationId: args.organizationId,
      timetableId: result.timetableId,
      status: result.status,
      activitiesScheduled: result.activitiesScheduled.length,
      constraintsSatisfied: result.constraintsSatisfied,
      constraintsViolated: result.constraintsViolated,
      generationTimeMs: result.generationTimeMs,
      createdAt: Date.now(),
    });

    return { timetableId, ...result };
  },
});

export const listTimetables = query({
  args: { organizationId: v.id("organizations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("fet_timetables")
      .filter(q => q.eq(q.field("organizationId"), args.organizationId))
      .order("desc")
      .collect();
  },
});
