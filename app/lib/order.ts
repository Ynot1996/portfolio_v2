import type { Project } from "../data";

/** By the month a project was started, latest first; within a month, by position. */
export const newestFirst = (a: Project, b: Project) => b.dateValue - a.dateValue || (b.rank ?? 0) - (a.rank ?? 0);

/** The order chosen in the CMS ("Position"); projects without one follow, newest first. */
export const byRank = (a: Project, b: Project) => {
  const [x, y] = [a.rank ?? Infinity, b.rank ?? Infinity];
  return x === y ? newestFirst(a, b) : x - y;
};
