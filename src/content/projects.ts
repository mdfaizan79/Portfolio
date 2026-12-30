import { projectSchema, type Project, type ProjectSlug } from "./schemas";

/**
 * Project facts only. Narrative fields (Problem, My role, Challenges,
 * Decisions), screenshots, demo URLs and code URLs are pending user input and
 * render as labelled placeholders until supplied.
 */
export const projects: Project[] = [
  projectSchema.parse({
    slug: "mockinterviewai",
    name: "MockInterviewAI",
    kicker: "AI interview practice",
    tagline:
      "Practice technical, HR, and voice interviews with automated evaluation and improvement plans.",
    summary:
      "An AI mock-interview platform with PDF/DOCX resume parsing, technical, HR, and voice interviews, automated evaluation, analytics, and improvement plans.",
    overview:
      "MockInterviewAI is a full-stack AI application for practising job interviews. It parses PDF and DOCX resumes, supports technical, HR, and voice interview modes, evaluates answers automatically, and turns results into analytics and improvement plans. The stack spans a React and Tailwind front end, a Node.js and Express API, MongoDB, and the Gemini API, with OTP and JWT authentication, rate limiting, secure uploads, automated tests, and CI.",
    tags: ["ai", "fullstack"],
    stack: [
      "React",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "MongoDB",
      "Gemini API",
      "JWT",
      "Docker",
      "Nginx",
    ],
    features: [
      "PDF and DOCX resume parsing",
      "Technical, HR, and voice interview modes",
      "Automated evaluation",
      "Analytics and improvement plans",
      "OTP authentication with JWT sessions",
      "Rate limiting and secure uploads",
      "Automated tests and CI",
    ],
    quality: ["Automated tests", "CI pipeline", "Rate limiting", "Secure uploads"],
    architecture: {
      summary:
        "A React + Tailwind client talks to a Node.js + Express API. The API handles auth, rate limiting, resume parsing, interview flows, and evaluation, calling Gemini for AI capabilities and persisting data in MongoDB.",
      infrastructure: ["Docker", "Nginx"],
      layers: [
        {
          id: "client",
          title: "Client",
          caption: "React + Tailwind",
          nodes: [
            {
              id: "web",
              label: "React + Tailwind",
              detail: "Interview, evaluation, and analytics views",
              kind: "client",
            },
            {
              id: "upload",
              label: "Secure uploads",
              detail: "PDF and DOCX resumes sent for parsing",
              kind: "security",
            },
          ],
        },
        {
          id: "api",
          title: "Application API",
          caption: "Node.js + Express",
          nodes: [
            {
              id: "auth",
              label: "OTP auth + JWT",
              detail: "One-time-password sign-in with JWT sessions",
              kind: "security",
            },
            {
              id: "limits",
              label: "Rate limiting",
              detail: "Throttles incoming API requests",
              kind: "security",
            },
            {
              id: "parser",
              label: "Resume parser",
              detail: "Extracts content from PDF and DOCX uploads",
              kind: "service",
            },
            {
              id: "interviews",
              label: "Interview engine",
              detail: "Technical, HR, and voice interview modes",
              kind: "service",
            },
            {
              id: "evaluation",
              label: "Evaluation & analytics",
              detail: "Automated evaluation, analytics, and improvement plans",
              kind: "service",
            },
          ],
        },
        {
          id: "platform",
          title: "AI & data",
          caption: "Gemini API + MongoDB",
          nodes: [
            {
              id: "gemini",
              label: "Gemini API",
              detail: "AI capabilities behind interview and evaluation features",
              kind: "ai",
            },
            {
              id: "mongo",
              label: "MongoDB",
              detail: "Application data store",
              kind: "data",
            },
          ],
        },
      ],
      edges: [
        { from: "web", to: "auth", label: "OTP sign-in / JWT" },
        { from: "web", to: "limits", label: "API requests" },
        { from: "upload", to: "parser", label: "PDF / DOCX" },
        { from: "web", to: "interviews", label: "interview flows" },
        { from: "web", to: "evaluation", label: "analytics" },
        { from: "interviews", to: "gemini", label: "AI responses" },
        { from: "evaluation", to: "gemini", label: "evaluation support" },
        { from: "auth", to: "mongo", label: "account data" },
        { from: "parser", to: "mongo", label: "resume data" },
        { from: "interviews", to: "mongo", label: "interview data" },
        { from: "evaluation", to: "mongo", label: "analytics data" },
      ],
    },
    narrative: {
      problem: null,
      role: null,
      challenges: null,
      decisions: null,
    },
    gallery: [
      {
        id: "interview-flow",
        src: null,
        alt: "Placeholder for a MockInterviewAI interview screen screenshot",
        caption: "Interview flow — screenshot pending",
      },
      {
        id: "evaluation-report",
        src: null,
        alt: "Placeholder for a MockInterviewAI evaluation report screenshot",
        caption: "Evaluation and analytics — screenshot pending",
      },
      {
        id: "resume-upload",
        src: null,
        alt: "Placeholder for a MockInterviewAI resume upload screenshot",
        caption: "Resume upload — screenshot pending",
      },
    ],
    links: { demo: null, code: null },
    visual: "interviews",
  }),
  projectSchema.parse({
    slug: "family-care",
    name: "Family Care",
    kicker: "Healthcare web app",
    tagline:
      "Book appointments by date and slot, manage patient records, and view doctor availability.",
    summary:
      "A healthcare web app for booking appointments by date and time slot, managing patient records, and viewing doctor availability.",
    overview:
      "Family Care is a full-stack web application built with React, Tailwind CSS, Node.js, MongoDB, and REST APIs. It supports appointment booking by date and time slot, patient records management, and doctor availability.",
    tags: ["fullstack", "healthcare"],
    stack: ["React", "Tailwind CSS", "Node.js", "MongoDB", "REST APIs"],
    features: [
      "Appointment booking by date and time slot",
      "Patient records management",
      "Doctor availability view",
    ],
    quality: [],
    architecture: {
      summary:
        "A React + Tailwind client calls Node.js REST APIs for booking, records, and availability, with MongoDB as the data store.",
      layers: [
        {
          id: "client",
          title: "Client",
          caption: "React + Tailwind",
          nodes: [
            {
              id: "ui",
              label: "React + Tailwind",
              detail: "Booking, patient records, and doctor availability views",
              kind: "client",
            },
          ],
        },
        {
          id: "api",
          title: "REST API",
          caption: "Node.js",
          nodes: [
            {
              id: "booking",
              label: "Appointment booking",
              detail: "Book by date and time slot",
              kind: "service",
            },
            {
              id: "records",
              label: "Patient records",
              detail: "Manage patient record data",
              kind: "service",
            },
            {
              id: "availability",
              label: "Doctor availability",
              detail: "View doctor availability",
              kind: "service",
            },
          ],
        },
        {
          id: "data",
          title: "Data",
          caption: "MongoDB",
          nodes: [
            {
              id: "mongo",
              label: "MongoDB",
              detail: "Stores application data",
              kind: "data",
            },
          ],
        },
      ],
      edges: [
        { from: "ui", to: "booking", label: "date & slot" },
        { from: "ui", to: "records", label: "record requests" },
        { from: "ui", to: "availability", label: "availability requests" },
        { from: "booking", to: "mongo", label: "appointments" },
        { from: "records", to: "mongo", label: "patient data" },
        { from: "availability", to: "mongo", label: "availability data" },
      ],
    },
    narrative: {
      problem: null,
      role: null,
      challenges: null,
      decisions: null,
    },
    gallery: [
      {
        id: "booking",
        src: null,
        alt: "Placeholder for a Family Care appointment booking screenshot",
        caption: "Appointment booking — screenshot pending",
      },
      {
        id: "records",
        src: null,
        alt: "Placeholder for a Family Care patient records screenshot",
        caption: "Patient records — screenshot pending",
      },
      {
        id: "availability",
        src: null,
        alt: "Placeholder for a Family Care doctor availability screenshot",
        caption: "Doctor availability — screenshot pending",
      },
    ],
    links: { demo: null, code: null },
    visual: "care",
  }),
];

export const projectSlugs: ProjectSlug[] = projects.map((project) => project.slug);

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export const projectFilters = [
  { id: "all", label: "All" },
  { id: "ai", label: "AI" },
  { id: "fullstack", label: "Full-stack" },
  { id: "healthcare", label: "Healthcare" },
] as const;

export type ProjectFilterId = (typeof projectFilters)[number]["id"];
