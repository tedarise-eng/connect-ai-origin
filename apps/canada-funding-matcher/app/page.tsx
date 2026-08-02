"use client";

import { useState } from "react";
import ProfileForm from "@/components/ProfileForm";
import ProgramCard from "@/components/ProgramCard";
import ProposalResult from "@/components/ProposalResult";
import type { ApplicantProfile, ProgramMatchResult, SuccessCase } from "@/lib/types";

type ProposalState = {
  programId: string;
  draft: string;
  casesUsed: SuccessCase[];
};

export default function Home() {
  const [profile, setProfile] = useState<ApplicantProfile | null>(null);
  const [matches, setMatches] = useState<ProgramMatchResult[]>([]);
  const [isMatching, setIsMatching] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);

  const [generatingProgramId, setGeneratingProgramId] = useState<string | null>(null);
  const [proposal, setProposal] = useState<ProposalState | null>(null);
  const [proposalError, setProposalError] = useState<string | null>(null);

  async function handleMatch(newProfile: ApplicantProfile) {
    setProfile(newProfile);
    setIsMatching(true);
    setMatchError(null);
    setMatches([]);
    setProposal(null);

    try {
      const res = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProfile),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "매칭에 실패했습니다.");
      setMatches(data.matches);
    } catch (err) {
      setMatchError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setIsMatching(false);
    }
  }

  async function handleGenerateProposal(programId: string) {
    if (!profile) return;
    setGeneratingProgramId(programId);
    setProposalError(null);

    try {
      const res = await fetch("/api/proposal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, programId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "제안서 생성에 실패했습니다.");
      setProposal({ programId, draft: data.draft, casesUsed: data.casesUsed });
    } catch (err) {
      setProposalError(err instanceof Error ? err.message : "알 수 없는 오류가 발생했습니다.");
    } finally {
      setGeneratingProgramId(null);
    }
  }

  return (
    <main>
      <header className="hero">
        <h1>캐나다 정책자금 매칭 AI</h1>
        <p>
          사업 프로필을 입력하면 캐나다 연방/지역 정책자금 프로그램 중 적합한 항목을 AI가
          찾아드리고, 과거 성공 사례 패턴을 학습해 제안서 초안까지 생성합니다.
        </p>
      </header>

      <ProfileForm onSubmit={handleMatch} isSubmitting={isMatching} />

      {matchError && <p className="error">{matchError}</p>}

      {matches.length > 0 && (
        <section>
          <h2>매칭 결과 ({matches.length}개 프로그램)</h2>
          <div className="results-grid">
            {matches.map((m) => (
              <ProgramCard
                key={m.programId}
                match={m}
                onGenerateProposal={handleGenerateProposal}
                isGenerating={generatingProgramId === m.programId}
              />
            ))}
          </div>
        </section>
      )}

      {proposalError && <p className="error">{proposalError}</p>}

      {proposal && (
        <ProposalResult
          draft={proposal.draft}
          casesUsed={proposal.casesUsed}
          onCopy={() => navigator.clipboard.writeText(proposal.draft)}
        />
      )}
    </main>
  );
}
