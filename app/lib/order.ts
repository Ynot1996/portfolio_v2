import type { Project } from "../data";

export const newestFirst = (a: Project, b: Project) => b.dateValue - a.dateValue;

/** The order chosen in the CMS ("Position"); projects without one follow, newest first. */
export const byRank = (a: Project, b: Project) => {
  const [x, y] = [a.rank ?? Infinity, b.rank ?? Infinity];
  return x === y ? newestFirst(a, b) : x - y;
};
