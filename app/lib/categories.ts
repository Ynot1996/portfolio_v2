// Apart from data.ts so the browser can use it without downloading all the content.

export const categories = ["AI & Data", "Full-stack", "Game", "Hackathon", "Team", "Course"] as const;

export type Category = (typeof categories)[number];
