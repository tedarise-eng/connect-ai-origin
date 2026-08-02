import casesData from "@/data/success-cases.json";
import type { SuccessCase } from "./types";

export function getAllCases(): SuccessCase[] {
  return casesData as SuccessCase[];
}

/**
 * Retrieval step of the "learn from past successful applications" flow.
 * Ranks cached case patterns by relevance to a given program + sector so the
 * proposal generator can ground its draft in what worked before, instead of
 * writing generic boilerplate.
 */
export function retrieveRelevantCases(
  programId: string,
  sector: string,
  limit = 3
): SuccessCase[] {
  const all = getAllCases();
  const normalizedSector = sector.toLowerCase();

  const scored = all.map((c) => {
    let score = 0;
    if (c.programId === programId) score += 10;
    if (c.sector.toLowerCase() === normalizedSector) score += 5;
    return { case: c, score };
  });

  const relevant = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((s) => s.case);

  if (relevant.length >= limit) {
    return relevant.slice(0, limit);
  }

  // Fall back to any remaining cases so the generator still has some
  // reference pattern even when there is no exact program/sector match yet.
  const fallback = all.filter((c) => !relevant.includes(c));
  return [...relevant, ...fallback].slice(0, limit);
}
