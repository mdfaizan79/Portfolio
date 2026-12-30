import { experienceSchema, type Experience } from "./schemas";

/**
 * TCS experience, written only from the facts supplied for this portfolio.
 * Client and program names are intentionally withheld.
 */
export const experience: Experience = experienceSchema.parse({
  id: "tcs",
  company: "TCS",
  role: "Software Engineer",
  location: "Bengaluru, India",
  start: "2025-09",
  end: null,
  periodLabel: "Sept 2025 — Present",
  summary:
    "Embedded software and safety-critical avionics work on FADEC control systems, from requirement analysis through model-based development and verification.",
  highlights: [
    "Requirement analysis and embedded software design/model-based development for FADEC control systems using MATLAB, Simulink, and Embedded Coder with C generation.",
    "MIL/PIL testing, MC/DC coverage, and Polyspace checks supporting DO-178C Level A and MISRA C compliance.",
    "Defect resolution, refactoring, coding standards, and integration support.",
  ],
  stages: [
    {
      id: "requirements",
      name: "Requirements",
      summary:
        "Requirement analysis that anchors the V-model for FADEC control-system software.",
      work: [
        "Analyse requirements for FADEC control-system software.",
        "Carry requirements into embedded software design and model-based development.",
      ],
      tools: ["Requirement analysis", "MATLAB", "Simulink"],
      output: "Analysed requirements feeding the model",
    },
    {
      id: "design",
      name: "Design",
      summary: "Embedded software design and model-based development in Simulink.",
      work: [
        "Design embedded software for FADEC control systems.",
        "Build and refine models in MATLAB and Simulink for C generation.",
      ],
      tools: ["MATLAB", "Simulink", "Model-based development"],
      output: "Control-system models ready for code generation",
    },
    {
      id: "code-generation",
      name: "Code generation",
      summary:
        "C generation with Embedded Coder, held to coding standards and MISRA C.",
      work: [
        "Generate C code from Simulink models using Embedded Coder.",
        "Refactor code and apply coding standards, including MISRA C.",
      ],
      tools: ["Embedded Coder", "C", "MISRA C"],
      output: "Generated and refactored C code",
    },
    {
      id: "mil",
      name: "MIL",
      summary: "Model-in-the-loop verification of control-system models.",
      work: [
        "Run MIL testing to check model behaviour against requirements.",
        "Investigate defects found during model-level verification.",
      ],
      tools: ["MATLAB", "Simulink", "MIL testing"],
      output: "MIL results and defect findings",
    },
    {
      id: "pil",
      name: "PIL",
      summary: "Processor-in-the-loop verification of generated code.",
      work: [
        "Run PIL testing on generated code.",
        "Support integration as defects are resolved and code is refactored.",
      ],
      tools: ["PIL testing", "Embedded Coder", "C"],
      output: "PIL results and integration feedback",
    },
    {
      id: "verification",
      name: "Verification",
      summary:
        "MC/DC coverage, Polyspace checks, and standards support closing the loop.",
      work: [
        "Perform MC/DC coverage analysis and Polyspace checks supporting DO-178C Level A and MISRA C compliance.",
        "Resolve defects, refactor code, and support integration.",
      ],
      tools: ["MC/DC analysis", "Polyspace", "DO-178C Level A", "MISRA C"],
      output: "Verification evidence feeding back into requirements",
    },
  ],
  constraints: [
    {
      label: "MC/DC coverage",
      detail: "Structural coverage analysis on safety-related code.",
    },
    {
      label: "Polyspace",
      detail: "Static analysis checks run alongside verification.",
    },
    {
      label: "DO-178C Level A",
      detail: "Work supports the strictest airborne software assurance level.",
    },
    {
      label: "MISRA C",
      detail: "Coding standards applied to generated and refactored C code.",
    },
    {
      label: "MIL / PIL",
      detail: "Model-in-the-loop and processor-in-the-loop testing.",
    },
    {
      label: "Integration support",
      detail: "Defect resolution, refactoring, and coding standards.",
    },
  ],
  note: "Client and program names are intentionally omitted.",
});
