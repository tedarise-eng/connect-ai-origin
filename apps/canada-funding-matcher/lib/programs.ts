import programsData from "@/data/programs.json";
import type { FundingProgram } from "./types";

export function getAllPrograms(): FundingProgram[] {
  return programsData as FundingProgram[];
}

export function getProgramById(id: string): FundingProgram | undefined {
  return getAllPrograms().find((p) => p.id === id);
}
