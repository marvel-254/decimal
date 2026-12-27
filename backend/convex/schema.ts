import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const memberRole = v.union(
  v.literal("super_admin"),
  v.literal("principal"),
  v.literal("teacher"),
  v.literal("finance"),
  v.literal("admissions_officer"),
  v.literal("secretary"),
  v.literal("parent"),
  v.literal("timetable_manager"),
);

export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    status: v.union(v.literal("active"), v.literal("invited"), v.literal("suspended")),
  }).index("by_email", ["email"]),

  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("approved"),
      v.literal("active"),
      v.literal("suspended"),
      v.literal("archived"),
    ),
  }).index("by_slug", ["slug"]),

  memberships: defineTable({
    organizationId: v.id("organizations"),
    userId: v.id("users"),
    role: memberRole,
    status: v.union(v.literal("active"), v.literal("inactive")),
  })
    .index("by_organizationId_userId", ["organizationId", "userId"])
    .index("by_userId", ["userId"]),

  staff: defineTable({
    organizationId: v.id("organizations"),
    userId: v.optional(v.id("users")),
    firstName: v.string(),
    lastName: v.string(),
    role: memberRole,
    status: v.union(v.literal("active"), v.literal("inactive")),
  })
    .index("by_organizationId", ["organizationId"])
    .index("by_userId", ["userId"]),

  students: defineTable({
    organizationId: v.id("organizations"),
    admissionNumber: v.string(),
    firstName: v.string(),
    lastName: v.string(),
    status: v.union(v.literal("active"), v.literal("inactive"), v.literal("alumni")),
  })
    .index("by_organizationId", ["organizationId"])
    .index("by_organizationId_admissionNumber", ["organizationId", "admissionNumber"]),
});

// FET Timetabling Integration Tables
fet_activities: defineTable({
  organizationId: v.id("organizations"),
  subjectName: v.string(),
  duration: v.number(),
  totalDuration: v.number(),
  active: v.boolean(),
  comments: v.optional(v.string()),
  teachersNames: v.array(v.string()),
  studentsNames: v.array(v.string()),
  activityTagsNames: v.array(v.string()),
  activityGroupId: v.number(),
  nTotalStudents: v.number(),
  computeNTotalStudents: v.boolean(),
}).index("by_organizationId", ["organizationId"]),

fet_teachers: defineTable({
  organizationId: v.id("organizations"),
  name: v.string(),
  targetNumberOfHours: v.number(),
  comments: v.optional(v.string()),
  qualifiedSubjects: v.array(v.string()),
  activitiesForTeacher: v.array(v.number()),
}).index("by_organizationId", ["organizationId"]),

fet_students_sets: defineTable({
  organizationId: v.id("organizations"),
  name: v.string(),
  numberOfStudents: v.number(),
  type: v.union(
    v.literal("STUDENTS_SET"),
    v.literal("STUDENTS_YEAR"),
    v.literal("STUDENTS_GROUP"),
    v.literal("STUDENTS_SUBGROUP"),
  ),
  comments: v.optional(v.string()),
}).index("by_organizationId", ["organizationId"]),

fet_rooms: defineTable({
  organizationId: v.id("organizations"),
  name: v.string(),
  capacity: v.number(),
  building: v.string(),
  buildingIndex: v.number(),
  comments: v.optional(v.string()),
}).index("by_organizationId", ["organizationId"]),

fet_subjects: defineTable({
  organizationId: v.id("organizations"),
  name: v.string(),
  comments: v.optional(v.string()),
}).index("by_organizationId", ["organizationId"]),

fet_constraints: defineTable({
  organizationId: v.id("organizations"),
  constraintType: v.string(),
  weightPercentage: v.union(
    v.literal(0),
    v.literal(1),
    v.literal(2),
    v.literal(3),
    v.literal(4),
    v.literal(5),
    v.literal(10),
    v.literal(15),
    v.literal(20),
    v.literal(25),
    v.literal(30),
    v.literal(40),
    v.literal(50),
    v.literal(60),
    v.literal(70),
    v.literal(80),
    v.literal(90),
    v.literal(100),
  ),
  active: v.boolean(),
  comments: v.optional(v.string()),
}).index("by_organizationId", ["organizationId"]),

fet_timetables: defineTable({
  organizationId: v.id("organizations"),
  timetableId: v.string(),
  status: v.union(v.literal("SOLVED"), v.literal("TIMEOUT"), v.literal("UNSOLVABLE")),
  activitiesScheduled: v.number(),
  constraintsSatisfied: v.number(),
  constraintsViolated: v.number(),
  generationTimeMs: v.number(),
  createdAt: v.number(),
}).index("by_organizationId", ["organizationId"]),
