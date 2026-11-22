import type { Params } from "./model";

// Scenarios apply a change to the visitor's own team: they keep its size, the time
// horizon (extended if the scenario needs more time) and any advanced assumptions.
// Hiring is sized relative to the current team so every scenario works for 5 or 500 people.

export interface Scenario {
  name: string;
  group: "grow" | "shrink";
  description: string;
  apply: (p: Params) => Partial<Params>;
}

const people = (p: Params, share: number) => Math.max(1, Math.round(p.startHeadcount * share));

const NO_CHANGE: Partial<Params> = {
  established: true,
  hiresPerYear: 0,
  seniorShare: 50,
  attritionPerYear: 0,
  backfill: true,
  layoffMonth: 0,
  layoffPercent: 0,
};

export const SCENARIOS: Scenario[] = [
  {
    name: "Steady growth",
    group: "grow",
    description: "Grow the team by a quarter every year, with normal turnover (10%) that gets replaced.",
    apply: (p) => ({ ...NO_CHANGE, hiresPerYear: people(p, 0.25), attritionPerYear: 10 }),
  },
  {
    name: "Hypergrowth",
    group: "grow",
    description: "Hire as many people every year as the team has today, with 12% turnover that gets replaced.",
    apply: (p) => ({ ...NO_CHANGE, hiresPerYear: people(p, 1), seniorShare: 40, attritionPerYear: 12 }),
  },
  {
    name: "Hire fast, then cut",
    group: "shrink",
    description: "Hypergrowth for two years, then lay off a quarter of the company and stop hiring.",
    apply: (p) => ({
      ...NO_CHANGE,
      hiresPerYear: people(p, 1),
      seniorShare: 40,
      attritionPerYear: 12,
      layoffMonth: 24,
      layoffPercent: 25,
      months: Math.max(p.months, 48),
    }),
  },
  {
    name: "20% layoff",
    group: "shrink",
    description: "Lay off a fifth of the team in month 6. Normal turnover (10%) continues and gets replaced.",
    apply: (p) => ({ ...NO_CHANGE, attritionPerYear: 10, layoffMonth: 6, layoffPercent: 20, months: Math.max(p.months, 24) }),
  },
  {
    name: "Hiring freeze",
    group: "shrink",
    description: "No hiring at all: people who leave (10% a year) are not replaced.",
    apply: () => ({ ...NO_CHANGE, attritionPerYear: 10, backfill: false }),
  },
  {
    name: "Grow with juniors only",
    group: "grow",
    description: "Grow the team by half every year, hiring only juniors.",
    apply: (p) => ({ ...NO_CHANGE, hiresPerYear: people(p, 0.5), seniorShare: 0, attritionPerYear: 10 }),
  },
];

export function applyScenario(p: Params, s: Scenario): Params {
  return { ...p, ...s.apply(p) };
}
