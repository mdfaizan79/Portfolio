import { educationSchema, type Education } from "./schemas";

export const education: Education = educationSchema.parse({
  institution: "VIT Chennai",
  degree: "B.Tech",
  field: "Electronics and Computer Engineering",
  location: "Chennai, India",
  start: "2021",
  end: "2025",
  periodLabel: "2021 — 2025",
  grade: "8.58 / 10",
  gradeLabel: "CGPA",
});
