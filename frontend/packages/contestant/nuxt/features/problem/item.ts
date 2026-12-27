import type { Problem } from "../models";
import { problemStatus, type ProblemStatus } from "./status";

/** A problem with the team's state on it, as every list of problems shows it. */
export type ProblemListItem = {
  problem: Problem;
  status: ProblemStatus;
  /** Minutes until the team can submit again; 0 when not cooling down. */
  cooldownMinutes: number;
};

export function problemListItem(
  problem: Problem,
  latest: { score?: unknown } | undefined,
  cooldownMinutes: number,
  resultsHidden: boolean,
): ProblemListItem {
  return {
    problem,
    status: problemStatus(
      problem,
      !!latest,
      !!latest && latest.score === undefined,
      resultsHidden,
    ),
    cooldownMinutes,
  };
}
