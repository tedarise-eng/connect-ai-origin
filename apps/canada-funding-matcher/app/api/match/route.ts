import { NextResponse } from "next/server";
import { matchPrograms } from "@/lib/matching";
import type { ApplicantProfile } from "@/lib/types";

export async function POST(request: Request) {
  let profile: ApplicantProfile;
  try {
    profile = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (!profile?.companyName || !profile?.sector || !profile?.projectDescription) {
    return NextResponse.json(
      { error: "companyName, sector, and projectDescription are required." },
      { status: 400 }
    );
  }

  try {
    const matches = await matchPrograms(profile);
    return NextResponse.json({ matches });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to compute matches.";
    const status = message.includes("ANTHROPIC_API_KEY") ? 500 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
