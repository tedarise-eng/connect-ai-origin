"use client";

import { useState } from "react";
import type { ApplicantProfile } from "@/lib/types";

const SECTORS = [
  "ai",
  "software",
  "technology",
  "hardware",
  "manufacturing",
  "cleantech",
  "energy",
  "life-sciences",
  "agriculture",
  "logistics",
  "retail",
  "e-commerce",
  "consumer-goods",
  "export",
  "services",
  "other",
];

const STAGES = ["idea", "startup", "sme", "scaleup", "enterprise"];

const PROVINCES = [
  "ontario",
  "quebec",
  "british-columbia",
  "alberta",
  "saskatchewan",
  "manitoba",
  "atlantic",
  "territories",
  "other",
];

const EMPTY_PROFILE: ApplicantProfile = {
  companyName: "",
  sector: "ai",
  province: "ontario",
  stage: "startup",
  teamSize: 5,
  fundingNeedCad: 100000,
  projectDescription: "",
  goals: "",
};

export default function ProfileForm({
  onSubmit,
  isSubmitting,
}: {
  onSubmit: (profile: ApplicantProfile) => void;
  isSubmitting: boolean;
}) {
  const [profile, setProfile] = useState<ApplicantProfile>(EMPTY_PROFILE);

  function update<K extends keyof ApplicantProfile>(key: K, value: ApplicantProfile[K]) {
    setProfile((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <form
      className="card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit(profile);
      }}
    >
      <h2>회사/프로젝트 정보</h2>

      <label>
        회사명
        <input
          required
          value={profile.companyName}
          onChange={(e) => update("companyName", e.target.value)}
          placeholder="예: Connect AI Inc."
        />
      </label>

      <div className="grid-2">
        <label>
          업종
          <select value={profile.sector} onChange={(e) => update("sector", e.target.value)}>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          지역(주/준주)
          <select value={profile.province} onChange={(e) => update("province", e.target.value)}>
            {PROVINCES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid-2">
        <label>
          단계
          <select value={profile.stage} onChange={(e) => update("stage", e.target.value)}>
            {STAGES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label>
          팀 규모(명)
          <input
            type="number"
            min={1}
            required
            value={profile.teamSize}
            onChange={(e) => update("teamSize", Number(e.target.value))}
          />
        </label>
      </div>

      <label>
        필요 자금 규모 (CAD)
        <input
          type="number"
          min={0}
          required
          value={profile.fundingNeedCad}
          onChange={(e) => update("fundingNeedCad", Number(e.target.value))}
        />
      </label>

      <label>
        프로젝트 설명
        <textarea
          required
          rows={5}
          value={profile.projectDescription}
          onChange={(e) => update("projectDescription", e.target.value)}
          placeholder="어떤 제품/기술/프로젝트에 자금을 사용할 계획인지 구체적으로 적어주세요."
        />
      </label>

      <label>
        목표 (선택)
        <textarea
          rows={3}
          value={profile.goals}
          onChange={(e) => update("goals", e.target.value)}
          placeholder="이 자금으로 달성하고자 하는 목표 (예: 신규 시장 진출, R&D 완료 등)"
        />
      </label>

      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? "매칭 분석 중..." : "정책자금 매칭 시작"}
      </button>
    </form>
  );
}
