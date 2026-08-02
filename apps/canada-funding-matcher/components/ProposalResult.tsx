"use client";

import type { ReactNode } from "react";
import { Fragment } from "react";
import type { SuccessCase } from "@/lib/types";

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${keyPrefix}-${i}`}>{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={`${keyPrefix}-${i}`}>{part}</Fragment>;
  });
}

function renderMarkdown(markdown: string): ReactNode[] {
  const lines = markdown.split("\n");
  const nodes: ReactNode[] = [];
  let listBuffer: string[] = [];

  function flushList(key: string) {
    if (listBuffer.length === 0) return;
    nodes.push(
      <ul key={key}>
        {listBuffer.map((item, i) => (
          <li key={i}>{renderInline(item, `${key}-li-${i}`)}</li>
        ))}
      </ul>
    );
    listBuffer = [];
  }

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    const key = `line-${idx}`;

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      listBuffer.push(trimmed.slice(2));
      return;
    }
    flushList(`list-${key}`);

    if (trimmed.startsWith("### ")) {
      nodes.push(<h4 key={key}>{renderInline(trimmed.slice(4), key)}</h4>);
    } else if (trimmed.startsWith("## ")) {
      nodes.push(<h3 key={key}>{renderInline(trimmed.slice(3), key)}</h3>);
    } else if (trimmed.startsWith("# ")) {
      nodes.push(<h2 key={key}>{renderInline(trimmed.slice(2), key)}</h2>);
    } else if (trimmed.length === 0) {
      nodes.push(<div key={key} className="md-spacer" />);
    } else {
      nodes.push(<p key={key}>{renderInline(trimmed, key)}</p>);
    }
  });

  flushList("list-final");
  return nodes;
}

export default function ProposalResult({
  draft,
  casesUsed,
  onCopy,
}: {
  draft: string;
  casesUsed: SuccessCase[];
  onCopy: () => void;
}) {
  return (
    <div className="card">
      <div className="proposal-header">
        <h2>제안서 초안</h2>
        <button onClick={onCopy}>클립보드에 복사</button>
      </div>

      <div className="proposal-body">{renderMarkdown(draft)}</div>

      {casesUsed.length > 0 && (
        <div className="cases-used">
          <h3>참고한 성공 사례 패턴 ({casesUsed.length}건)</h3>
          <ul>
            {casesUsed.map((c) => (
              <li key={c.id}>
                <strong>{c.archetype}</strong> — {c.projectSummary}
              </li>
            ))}
          </ul>
          <p className="muted small">
            위 사례들은 프로그램별로 통상 무엇이 승인 가능성을 높였는지를 보여주는 참고용
            패턴입니다. 실제 회사명·금액이 확인된 사례가 아니므로, 실제 제안서 제출 전 반드시
            최신 프로그램 요건과 사실관계를 직접 확인하세요.
          </p>
        </div>
      )}
    </div>
  );
}
