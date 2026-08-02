import type Anthropic from "@anthropic-ai/sdk";
import { getAnthropicClient, CLAUDE_MODEL } from "./anthropic";
import { getAllPrograms, getProgramById } from "./programs";
import type { ApplicantProfile, ProgramMatch, ProgramMatchResult } from "./types";

const SUBMIT_MATCHES_TOOL = {
  name: "submit_matches",
  description:
    "Return a ranked list of funding program matches for the applicant, one entry per program considered.",
  input_schema: {
    type: "object" as const,
    properties: {
      matches: {
        type: "array" as const,
        items: {
          type: "object" as const,
          properties: {
            programId: { type: "string" as const, description: "The id field of the program." },
            score: {
              type: "number" as const,
              description: "Fit score from 0 (not eligible / not relevant) to 100 (excellent fit).",
            },
            reasoning: {
              type: "string" as const,
              description: "1-3 sentence explanation of the score, referencing the applicant's specifics.",
            },
            strengths: {
              type: "array" as const,
              items: { type: "string" as const },
              description: "Concrete reasons the applicant fits this program.",
            },
            gaps: {
              type: "array" as const,
              items: { type: "string" as const },
              description: "Eligibility gaps or missing information the applicant should address.",
            },
          },
          required: ["programId", "score", "reasoning", "strengths", "gaps"],
        },
      },
    },
    required: ["matches"],
  },
};

function buildMatchingPrompt(profile: ApplicantProfile): string {
  const programs = getAllPrograms().map((p) => ({
    id: p.id,
    name: p.name,
    type: p.type,
    agency: p.agency,
    description: p.description,
    fundingRange: p.fundingRange,
    eligibility: p.eligibility,
    sectors: p.sectors,
    stage: p.stage,
    province: p.province,
  }));

  return `You are an expert advisor on Canadian government business/innovation funding programs.
Score how well each program below fits the applicant. Be honest and specific: a low score with
a clear reasoning is more useful than an inflated score. Consider sector, company stage, province,
funding amount needed vs. program range, and eligibility criteria.

Applicant profile:
${JSON.stringify(profile, null, 2)}

Candidate programs:
${JSON.stringify(programs, null, 2)}

Score every program in the candidate list (do not skip any). Use the submit_matches tool to respond.`;
}

export async function matchPrograms(profile: ApplicantProfile): Promise<ProgramMatchResult[]> {
  const client = getAnthropicClient();

  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    tools: [SUBMIT_MATCHES_TOOL],
    tool_choice: { type: "tool", name: "submit_matches" },
    messages: [{ role: "user", content: buildMatchingPrompt(profile) }],
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("Claude did not return a structured match result.");
  }

  const { matches } = toolUse.input as { matches: ProgramMatch[] };

  const results: ProgramMatchResult[] = matches
    .map((m) => {
      const program = getProgramById(m.programId);
      if (!program) return null;
      return { ...m, program };
    })
    .filter((r): r is ProgramMatchResult => r !== null)
    .sort((a, b) => b.score - a.score);

  return results;
}
