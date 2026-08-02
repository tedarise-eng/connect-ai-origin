"use client";

import type { ProgramMatchResult } from "@/lib/types";

function scoreClass(score: number): string {
  if (score >= 70) return "score-high";
  if (score >= 40) return "score-mid";
  return "score-low";
}

export default function ProgramCard({
  match,
  onGenerateProposal,
  isGenerating,
}: {
  match: ProgramMatchResult;
  onGenerateProposal: (programId: string) => void;
  isGenerating: boolean;
}) {
  const { program } = match;

  return (
    <div className="card program-card">
      <div className="program-card-header">
        <div>
          <h3>{program.nameKo}</h3>
          <p className="muted">
            {program.name} · {program.agency}
          </p>
        </div>
        <span className={`score-badge ${scoreClass(match.score)}`}>{match.score}</span>
      </div>

      <p>{match.reasoning}</p>

      <p className="muted small">
        지원 규모: {program.fundingRange.min.toLocaleString()}–
        {program.fundingRange.max.toLocaleString()} {program.fundingRange.currency}
      </p>

      {match.strengths.length > 0 && (
        <div className="tag-list">
          {match.strengths.map((s, i) => (
            <span key={i} className="tag tag-pos">
              ✓ {s}
            </span>
          ))}
        </div>
      )}

      {match.gaps.length > 0 && (
        <div className="tag-list">
          {match.gaps.map((g, i) => (
            <span key={i} className="tag tag-neg">
              ⚠ {g}
            </span>
          ))}
        </div>
      )}

      <div className="program-card-actions">
        <a href={program.applicationUrl} target="_blank" rel="noreferrer">
          공식 프로그램 페이지 →
        </a>
        <button onClick={() => onGenerateProposal(program.id)} disabled={isGenerating}>
          {isGenerating ? "제안서 생성 중..." : "이 프로그램으로 제안서 초안 생성"}
        </button>
      </div>
    </div>
  );
}
