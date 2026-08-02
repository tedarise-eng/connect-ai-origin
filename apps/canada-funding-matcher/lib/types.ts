export interface FundingProgram {
  id: string;
  name: string;
  nameKo: string;
  agency: string;
  type: string;
  description: string;
  fundingRange: { min: number; max: number; currency: string; note?: string };
  eligibility: string[];
  sectors: string[];
  stage: string[];
  province: string[];
  keywords: string[];
  applicationUrl: string;
  notes?: string;
}

export interface SuccessCase {
  id: string;
  programId: string;
  sector: string;
  archetype: string;
  projectSummary: string;
  keySuccessFactors: string[];
  proposalStructureNotes: string;
  outcomeNote: string;
  lessonsLearned: string[];
}

export interface ApplicantProfile {
  companyName: string;
  sector: string;
  province: string;
  stage: string;
  teamSize: number;
  fundingNeedCad: number;
  projectDescription: string;
  goals?: string;
}

export interface ProgramMatch {
  programId: string;
  score: number;
  reasoning: string;
  strengths: string[];
  gaps: string[];
}

export interface ProgramMatchResult extends ProgramMatch {
  program: FundingProgram;
}
