export type Severity = "critical" | "high" | "medium" | "low";

export interface AttentionItem {
  id: string;
  title: string;
  detail: string;
  severity: Severity;
  href: string;
  action: string;
  meta: string;
}

export interface Student {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  grade: string;
  stream: string;
  status: "active" | "inactive" | "alumni";
  gender: "F" | "M";
  guardian: string;
  guardianPhone: string;
  attendance: number;
  feeBalance: number;
  pathway?: "STEM" | "Arts & Sports" | "Social Sciences";
  upi: string;
  lan?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  tscNumber: string;
  subjects: string[];
  lessonsPerWeek: number;
  targetLessons: number;
  status: "active" | "on leave";
  email: string;
}

export interface TimetableCell {
  day: string;
  period: string;
  subject?: string;
  teacher?: string;
  room?: string;
  tone?: "blue" | "green" | "orange" | "violet" | "slate";
  conflict?: boolean;
}

export interface Transaction {
  id: string;
  student: string;
  grade: string;
  amount: number;
  date: string;
  method: "M-Pesa STK" | "M-Pesa C2B" | "Bank" | "Cash";
  status: "Completed" | "Pending" | "Failed";
  reference: string;
}

export interface Announcement {
  id: string;
  title: string;
  audience: string;
  author: string;
  date: string;
  status: "Published" | "Scheduled" | "Draft";
  channel: string;
  excerpt: string;
}

export const school = {
  name: "Green Valley Academy",
  slug: "green-valley",
  county: "Kericho",
  subCounty: "Kikuyu",
  level: "Junior & Senior School",
  term: "Term 1, 2026",
  principal: "Grace Mwangi",
  role: "Principal",
};

export const currentUser = {
  name: "Grace Mwangi",
  role: "Principal",
  email: "grace.mwangi@greenvalley.ac.ke",
  initials: "GM",
};

export const attentionItems: AttentionItem[] = [
  {
    id: "attendance",
    title: "12 students need attendance follow-up",
    detail: "Absent 3+ days this week — 4 have no guardian reason recorded.",
    severity: "high",
    href: "/attendance",
    action: "Review attendance",
    meta: "Updated 20 min ago",
  },
  {
    id: "fees",
    title: "8 fee accounts are overdue",
    detail: "KES 412,500 outstanding across Term 1. 5 reminders not yet sent.",
    severity: "high",
    href: "/finance",
    action: "Review fees",
    meta: "Term 1 billing",
  },
  {
    id: "admissions",
    title: "3 admission applications await review",
    detail: "Grade 7 and Grade 10 transfers submitted in the last 48 hours.",
    severity: "medium",
    href: "/admissions",
    action: "Open admissions",
    meta: "48-hour review target",
  },
  {
    id: "timetable",
    title: "Senior School timetable draft is ready",
    detail: "STEM pathway draft generated with 98% preference satisfaction.",
    severity: "low",
    href: "/timetable",
    action: "Review timetable",
    meta: "Generated 1 hr ago",
  },
  {
    id: "staff",
    title: "2 teachers are absent today",
    detail: "Mr. Otieno and Ms. Chebet — cover lessons assigned for 4 periods.",
    severity: "medium",
    href: "/staff",
    action: "View staff",
    meta: "Today, 07:42",
  },
];

export const todayStats = [
  { label: "Student attendance", value: "94.2%", delta: "+1.8%", trend: "up" as const, hint: "1,108 of 1,176 present", href: "/attendance" },
  { label: "Staff attendance", value: "97.1%", delta: "2 absent", trend: "down" as const, hint: "66 of 68 on site", href: "/staff" },
  { label: "Fee collection", value: "82%", delta: "+6.4%", trend: "up" as const, hint: "KES 5.1M of KES 6.2M collected", href: "/finance" },
  { label: "Active learners", value: "1,176", delta: "+23", trend: "up" as const, hint: "Term 1 enrolment", href: "/students" },
];

export const attendanceTrend = [
  { label: "Wk 1", value: 91 },
  { label: "Wk 2", value: 93 },
  { label: "Wk 3", value: 92 },
  { label: "Wk 4", value: 94 },
  { label: "Wk 5", value: 93 },
  { label: "Wk 6", value: 95 },
  { label: "Wk 7", value: 94 },
];

export const feeTrend = [
  { label: "Wk 1", value: 58 },
  { label: "Wk 2", value: 64 },
  { label: "Wk 3", value: 69 },
  { label: "Wk 4", value: 72 },
  { label: "Wk 5", value: 77 },
  { label: "Wk 6", value: 80 },
  { label: "Wk 7", value: 82 },
];

export const students: Student[] = [
  { id: "s1", admissionNumber: "GVA-2026-0101", firstName: "Jane", lastName: "Wanjiku", grade: "Grade 8", stream: "A", status: "active", gender: "F", guardian: "Mary Wanjiku", guardianPhone: "+254 712 000 101", attendance: 96, feeBalance: 0, upi: "U1234567890A" },
  { id: "s2", admissionNumber: "GVA-2026-0102", firstName: "Brian", lastName: "Otieno", grade: "Grade 8", stream: "A", status: "active", gender: "M", guardian: "Peter Otieno", guardianPhone: "+254 712 000 102", attendance: 89, feeBalance: 18500, upi: "U1234567890B", lan: "1002345678" },
  { id: "s3", admissionNumber: "GVA-2026-0103", firstName: "Amina", lastName: "Hassan", grade: "Grade 9", stream: "B", status: "active", gender: "F", guardian: "Halima Hassan", guardianPhone: "+254 712 000 103", attendance: 98, feeBalance: 0, upi: "U1234567890C", lan: "1002345679" },
  { id: "s4", admissionNumber: "GVA-2026-0104", firstName: "Kevin", lastName: "Mwangi", grade: "Grade 10", stream: "STEM", status: "active", gender: "M", guardian: "Josephine Mwangi", guardianPhone: "+254 712 000 104", attendance: 92, feeBalance: 32000, pathway: "STEM", upi: "U1234567890D", lan: "1002345680" },
  { id: "s5", admissionNumber: "GVA-2026-0105", firstName: "Faith", lastName: "Achieng", grade: "Grade 10", stream: "Arts", status: "active", gender: "F", guardian: "Rose Achieng", guardianPhone: "+254 712 000 105", attendance: 97, feeBalance: 12000, pathway: "Arts & Sports", upi: "U1234567890E", lan: "1002345681" },
  { id: "s6", admissionNumber: "GVA-2026-0106", firstName: "Daniel", lastName: "Kiptoo", grade: "Grade 11", stream: "Social", status: "active", gender: "M", guardian: "Elena Kiptoo", guardianPhone: "+254 712 000 106", attendance: 85, feeBalance: 45000, pathway: "Social Sciences", upi: "U1234567890F", lan: "1002345682" },
  { id: "s7", admissionNumber: "GVA-2026-0107", firstName: "Mercy", lastName: "Njeri", grade: "Grade 7", stream: "A", status: "active", gender: "F", guardian: "Samuel Njeri", guardianPhone: "+254 712 000 107", attendance: 94, feeBalance: 0, upi: "U1234567890G" },
  { id: "s8", admissionNumber: "GVA-2026-0108", firstName: "Samuel", lastName: "Mutua", grade: "Grade 9", stream: "A", status: "active", gender: "M", guardian: "Catherine Mutua", guardianPhone: "+254 712 000 108", attendance: 91, feeBalance: 27500, upi: "U1234567890H", lan: "1002345683" },
  { id: "s9", admissionNumber: "GVA-2026-0109", firstName: "Grace", lastName: "Wambui", grade: "Grade 12", stream: "STEM", status: "active", gender: "F", guardian: "Anne Wambui", guardianPhone: "+254 712 000 109", attendance: 99, feeBalance: 0, pathway: "STEM", upi: "U1234567890J", lan: "1002345684" },
  { id: "s10", admissionNumber: "GVA-2026-0110", firstName: "Victor", lastName: "Omondi", grade: "Grade 11", stream: "Arts", status: "inactive", gender: "M", guardian: "Lilian Omondi", guardianPhone: "+254 712 000 110", attendance: 62, feeBalance: 61000, pathway: "Arts & Sports", upi: "U1234567890K", lan: "1002345685" },
  { id: "s11", admissionNumber: "GVA-2026-0111", firstName: "Cynthia", lastName: "Chebet", grade: "Grade 8", stream: "B", status: "active", gender: "F", guardian: "Isaac Chebet", guardianPhone: "+254 712 000 111", attendance: 95, feeBalance: 0, upi: "U1234567890L" },
  { id: "s12", admissionNumber: "GVA-2026-0112", firstName: "Joseph", lastName: "Maina", grade: "Grade 10", stream: "Social", status: "active", gender: "M", guardian: "Ruth Maina", guardianPhone: "+254 712 000 112", attendance: 90, feeBalance: 15000, pathway: "Social Sciences", upi: "U1234567890M", lan: "1002345686" },
];

export const staff: StaffMember[] = [
  { id: "t1", name: "James Kamau", role: "Teacher", tscNumber: "TSC 456781", subjects: ["Mathematics", "Physics"], lessonsPerWeek: 22, targetLessons: 24, status: "active", email: "j.kamau@greenvalley.ac.ke" },
  { id: "t2", name: "Faith Njeri", role: "Teacher", tscNumber: "TSC 456782", subjects: ["English", "Literature"], lessonsPerWeek: 20, targetLessons: 24, status: "active", email: "f.njeri@greenvalley.ac.ke" },
  { id: "t3", name: "Peter Ochieng", role: "Teacher", tscNumber: "TSC 456783", subjects: ["Physics", "Pre-Technical Studies"], lessonsPerWeek: 24, targetLessons: 24, status: "active", email: "p.ochieng@greenvalley.ac.ke" },
  { id: "t4", name: "Mary Wanjiru", role: "HOD Sciences", tscNumber: "TSC 456784", subjects: ["Biology", "Integrated Science"], lessonsPerWeek: 16, targetLessons: 20, status: "active", email: "m.wanjiru@greenvalley.ac.ke" },
  { id: "t5", name: "David Mutua", role: "Teacher", tscNumber: "TSC 456785", subjects: ["History", "Social Studies"], lessonsPerWeek: 18, targetLessons: 22, status: "on leave", email: "d.mutua@greenvalley.ac.ke" },
  { id: "t6", name: "Sarah Achieng", role: "HOD Languages", tscNumber: "TSC 456786", subjects: ["Kiswahili", "CRE"], lessonsPerWeek: 19, targetLessons: 22, status: "active", email: "s.achieng@greenvalley.ac.ke" },
  { id: "t7", name: "Daniel Kiprotich", role: "Teacher", tscNumber: "TSC 456787", subjects: ["Computer Studies", "Mathematics"], lessonsPerWeek: 21, targetLessons: 24, status: "active", email: "d.kiprotich@greenvalley.ac.ke" },
  { id: "t8", name: "Lilian Ochieng", role: "Finance / Bursar", tscNumber: "—", subjects: [], lessonsPerWeek: 0, targetLessons: 0, status: "active", email: "l.ochieng@greenvalley.ac.ke" },
];

export const subjects = ["Mathematics", "English", "Kiswahili", "Integrated Science", "Social Studies", "CRE", "Pre-Technical Studies", "Creative Arts", "Physical Education"];

export const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export const periods = ["08:00", "08:40", "09:20", "10:20", "11:00", "11:40", "14:00"];

export const timetableGrid: TimetableCell[] = [
  // Monday
  { day: "Mon", period: "08:00", subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
  { day: "Mon", period: "08:40", subject: "English", teacher: "F. Njeri", room: "Room 12", tone: "green" },
  { day: "Mon", period: "09:20", subject: "Integrated Science", teacher: "M. Wanjiru", room: "Lab 2", tone: "orange" },
  { day: "Mon", period: "10:20", subject: "Kiswahili", teacher: "S. Achieng", room: "Room 12", tone: "violet" },
  { day: "Mon", period: "11:00", subject: "Social Studies", teacher: "D. Mutua", room: "Room 12", tone: "slate" },
  { day: "Mon", period: "11:40", subject: "Pre-Technical", teacher: "P. Ochieng", room: "Workshop", tone: "orange" },
  { day: "Mon", period: "14:00", subject: "Creative Arts", teacher: "R. Atieno", room: "Art Room", tone: "green" },
  // Tuesday
  { day: "Tue", period: "08:00", subject: "English", teacher: "F. Njeri", room: "Room 12", tone: "green" },
  { day: "Tue", period: "08:40", subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
  { day: "Tue", period: "09:20", subject: "Kiswahili", teacher: "S. Achieng", room: "Room 12", tone: "violet" },
  { day: "Tue", period: "10:20", subject: "Integrated Science", teacher: "M. Wanjiru", room: "Lab 2", tone: "orange" },
  { day: "Tue", period: "11:00", subject: "CRE", teacher: "S. Achieng", room: "Room 12", tone: "slate" },
  { day: "Tue", period: "11:40", subject: "Physical Education", teacher: "D. Kiprotich", room: "Field", tone: "green" },
  { day: "Tue", period: "14:00", subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
  // Wednesday
  { day: "Wed", period: "08:00", subject: "Integrated Science", teacher: "M. Wanjiru", room: "Lab 2", tone: "orange" },
  { day: "Wed", period: "08:40", subject: "Social Studies", teacher: "D. Mutua", room: "Room 12", tone: "slate" },
  { day: "Wed", period: "09:20", subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
  { day: "Wed", period: "10:20", subject: "English", teacher: "F. Njeri", room: "Room 12", tone: "green" },
  { day: "Wed", period: "11:00", subject: "Creative Arts", teacher: "R. Atieno", room: "Art Room", tone: "green" },
  { day: "Wed", period: "11:40", subject: "Kiswahili", teacher: "S. Achieng", room: "Room 12", tone: "violet" },
  { day: "Wed", period: "14:00", subject: "Pre-Technical", teacher: "P. Ochieng", room: "Workshop", tone: "orange" },
  // Thursday
  { day: "Thu", period: "08:00", subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
  { day: "Thu", period: "08:40", subject: "English", teacher: "F. Njeri", room: "Room 12", tone: "green" },
  { day: "Thu", period: "09:20", subject: "Social Studies", teacher: "D. Mutua", room: "Room 12", tone: "slate" },
  { day: "Thu", period: "10:20", subject: "Integrated Science", teacher: "M. Wanjiru", room: "Lab 2", tone: "orange" },
  { day: "Thu", period: "11:00", subject: "Kiswahili", teacher: "S. Achieng", room: "Room 12", tone: "violet" },
  { day: "Thu", period: "11:40", subject: "CRE", teacher: "S. Achieng", room: "Room 12", tone: "slate" },
  { day: "Thu", period: "14:00", subject: "Physical Education", teacher: "D. Kiprotich", room: "Field", tone: "green" },
  // Friday
  { day: "Fri", period: "08:00", subject: "English", teacher: "F. Njeri", room: "Room 12", tone: "green" },
  { day: "Fri", period: "08:40", subject: "Mathematics", teacher: "J. Kamau", room: "Room 12", tone: "blue" },
  { day: "Fri", period: "09:20", subject: "Integrated Science", teacher: "M. Wanjiru", room: "Lab 2", tone: "orange" },
  { day: "Fri", period: "10:20", subject: "Social Studies", teacher: "D. Mutua", room: "Room 12", tone: "slate" },
  { day: "Fri", period: "11:00", subject: "Creative Arts", teacher: "R. Atieno", room: "Art Room", tone: "green" },
  { day: "Fri", period: "11:40", subject: "Kiswahili", teacher: "S. Achieng", room: "Room 12", tone: "violet" },
  { day: "Fri", period: "14:00", subject: "Club & Service", teacher: "Staff", room: "Various", tone: "slate" },
];

export const transactions: Transaction[] = [
  { id: "tx1", student: "Jane Wanjiku", grade: "Grade 8A", amount: 25000, date: "27 Dec, 09:14", method: "M-Pesa STK", status: "Completed", reference: "SFK8H2L9Q1" },
  { id: "tx2", student: "Grace Wambui", grade: "Grade 12 STEM", amount: 38000, date: "27 Dec, 08:42", method: "M-Pesa STK", status: "Completed", reference: "SFK8H2L8P4" },
  { id: "tx3", student: "Brian Otieno", grade: "Grade 8A", amount: 18500, date: "26 Dec, 16:20", method: "M-Pesa C2B", status: "Pending", reference: "SFK8H2K7M2" },
  { id: "tx4", student: "Kevin Mwangi", grade: "Grade 10 STEM", amount: 32000, date: "26 Dec, 14:03", method: "Bank", status: "Completed", reference: "EQ-882734" },
  { id: "tx5", student: "Victor Omondi", grade: "Grade 11 Arts", amount: 20000, date: "26 Dec, 11:47", method: "M-Pesa STK", status: "Failed", reference: "SFK8H2J6N9" },
  { id: "tx6", student: "Daniel Kiptoo", grade: "Grade 11 Social", amount: 45000, date: "25 Dec, 10:12", method: "M-Pesa C2B", status: "Completed", reference: "SFK8H2H5R7" },
];

export const announcements: Announcement[] = [
  { id: "a1", title: "Term 1 closing day and report collection", audience: "All parents & guardians", author: "Grace Mwangi", date: "27 Dec 2026", status: "Published", channel: "SMS · App", excerpt: "Reports will be available on the parent portal from 2:00 PM. Collection closes at 4:30 PM." },
  { id: "a2", title: "Senior School pathway orientation — Grade 9 parents", audience: "Grade 9 parents", author: "Grace Mwangi", date: "29 Dec 2026", status: "Scheduled", channel: "SMS · WhatsApp", excerpt: "Join us in the main hall to learn about STEM, Arts & Sports, and Social Sciences pathways." },
  { id: "a3", title: "Staff TPAD appraisal window opens", audience: "Teaching staff", author: "Grace Mwangi", date: "24 Dec 2026", status: "Published", channel: "In-app", excerpt: "Complete self-assessments in the HR module before 10 January 2027." },
  { id: "a4", title: "Science lab safety refresher", audience: "Grade 10–12 learners", author: "Mary Wanjiru", date: "22 Dec 2026", status: "Draft", channel: "In-app", excerpt: "Mandatory brief session before practical assessments resume." },
];

export const learningAreas = [
  { name: "Mathematics", grade: "Grade 8", strand: "Numbers & Algebra", mastery: 78, assessments: 4 },
  { name: "English", grade: "Grade 8", strand: "Reading & Comprehension", mastery: 84, assessments: 5 },
  { name: "Integrated Science", grade: "Grade 8", strand: "Living Things & Environment", mastery: 71, assessments: 3 },
  { name: "Kiswahili", grade: "Grade 8", strand: "Kusikiliza na Kuzungumza", mastery: 81, assessments: 4 },
  { name: "Social Studies", grade: "Grade 9", strand: "Natural & Built Environments", mastery: 76, assessments: 3 },
  { name: "Pre-Technical Studies", grade: "Grade 9", strand: "Technical Processes", mastery: 69, assessments: 2 },
];

export const admissionApplications = [
  { id: "ap1", name: "Naomi Wangari", applyingFor: "Grade 7", from: "Riverside Primary", submitted: "26 Dec 2026", status: "Awaiting review", score: "—" },
  { id: "ap2", name: "Ibrahim Yusuf", applyingFor: "Grade 10 · STEM", from: "St. Peter's Academy", submitted: "26 Dec 2026", status: "Awaiting review", score: "—" },
  { id: "ap3", name: "Diana Kerubo", applyingFor: "Grade 10 · Arts & Sports", from: "Nyamira Girls", submitted: "27 Dec 2026", status: "Documents pending", score: "—" },
  { id: "ap4", name: "Brian Ouma", applyingFor: "Grade 8", from: "Lakeview Junior", submitted: "20 Dec 2026", status: "Approved", score: "—" },
];

export const classRegister = [
  { grade: "Grade 7A", present: 38, total: 40, marked: true },
  { grade: "Grade 8A", present: 39, total: 40, marked: true },
  { grade: "Grade 8B", present: 36, total: 39, marked: true },
  { grade: "Grade 9A", present: 38, total: 42, marked: false },
  { grade: "Grade 9B", present: 40, total: 41, marked: true },
  { grade: "Grade 10 STEM", present: 34, total: 36, marked: true },
  { grade: "Grade 11 Arts", present: 31, total: 35, marked: false },
  { grade: "Grade 12 STEM", present: 29, total: 31, marked: true },
];
