import { getAnthropicClient, CLAUDE_MODEL } from "./anthropic";
import { getProgramById } from "./programs";
import { retrieveRelevantCases } from "./cases";
import type { ApplicantProfile, SuccessCase } from "./types";

function formatCaseForPrompt(c: SuccessCase): string {
  return `- Case ${c.id} (program: ${c.programId}, sector: ${c.sector})
  Archetype: ${c.archetype}
  Project: ${c.projectSummary}
  What made it succeed: ${c.keySuccessFactors.join("; ")}
  Proposal structure used: ${c.proposalStructureNotes}
  Lessons learned: ${c.lessonsLearned.join("; ")}`;
}

function buildProposalPrompt(
  profile: ApplicantProfile,
  program: ReturnType<typeof getProgramById>,
  relevantCases: SuccessCase[]
): string {
  return `You are an expert grant-writing advisor specializing in Canadian government funding programs.

Draft a tailored funding proposal for the applicant below, targeting the specified program.
Ground the structure and framing in the success patterns extracted from the historical case
patterns provided — these describe what reviewers responded well to in similar applications.
Adapt the patterns to this applicant; do not copy case text verbatim, and do not invent this
applicant's factual details (financials, metrics, dates). Where a real number, citation, or
verified fact is needed and was not given by the applicant, insert a clear placeholder like
"[INSERT VERIFIED FIGURE]" instead of fabricating one.

Target program:
${JSON.stringify(program, null, 2)}

Applicant profile:
${JSON.stringify(profile, null, 2)}

Historical success patterns to learn from (composite/illustrative reference cases, not this
applicant's own data):
${relevantCases.map(formatCaseForPrompt).join("\n\n")}

Write the proposal draft in Markdown with these sections:
1. Executive Summary
2. Project Description & Technical/Business Approach
3. Alignment with Program Eligibility (address each eligibility criterion explicitly)
4. Milestones & Timeline
5. Budget Overview (use placeholders for any figure not provided by the applicant)
6. Expected Impact & Outcomes

After the proposal, add a short section titled "## Why This Draft Follows Proven Patterns"
that lists which specific success factors from the reference cases were applied and how.`;
}

export interface ProposalResult {
  draft: string;
  casesUsed: SuccessCase[];
}

export async function generateProposal(
  profile: ApplicantProfile,
  programId: string
): Promise<ProposalResult> {
  const program = getProgramById(programId);
  if (!program) {
    throw new Error(`Unknown program id: ${programId}`);
  }

  const relevantCases = retrieveRelevantCases(programId, profile.sector, 3);

  const client = getAnthropicClient();
  const response = await client.messages.create({
    model: CLAUDE_MODEL,
    max_tokens: 4096,
    messages: [{ role: "user", content: buildProposalPrompt(profile, program, relevantCases) }],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  const draft = textBlock && "text" in textBlock ? textBlock.text : "";

  return { draft, casesUsed: relevantCases };
}
