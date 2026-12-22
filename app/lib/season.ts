// What falls across the page at certain times of year. To add a season, add a row
// (and, for a new kind of effect, teach components/Seasonal.tsx to draw it).

export type Effect = "snow" | "petals" | "leaves";

export interface Season {
  key: string;
  /** Used in the switch: "Turn off the snow". */
  label: string;
  effect: Effect;
  /** First and last day, as month and day. A season may run over New Year. */
  from: [number, number];
  to: [number, number];
}

export const seasons: Season[] = [
  { key: "christmas", label: "snow", effect: "snow", from: [12, 1], to: [1, 6] },
  { key: "blossom", label: "blossom", effect: "petals", from: [3, 20], to: [4, 20] },
  { key: "autumn", label: "falling leaves", effect: "leaves", from: [10, 1], to: [11, 15] },
];

export function seasonOn(date: Date): Season | null {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return (
    seasons.find(({ from, to }) => {
      const a = from[0] * 100 + from[1], b = to[0] * 100 + to[1];
      return a <= b ? day >= a && day <= b : day >= a || day <= b;
    }) ?? null
  );
}
