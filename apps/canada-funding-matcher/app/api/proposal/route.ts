import { NextResponse } from "next/server";
import { generateProposal } from "@/lib/proposal";
import type { ApplicantProfile } from "@/lib/types";

export async function POST(request: Request) {
  let body: { profile: ApplicantProfile; programId: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!body?.profile || !body?.programId) {
    return NextResponse.json({ error: "profile and programId are required." }, { status: 400 });
  }

  try {
    const result = await generateProposal(body.profile, body.programId);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate proposal.";
    const status = message.includes("ANTHROPIC_API_KEY")
      ? 500
      : message.startsWith("Unknown program")
        ? 404
        : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
