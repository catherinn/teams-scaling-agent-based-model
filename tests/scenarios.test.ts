import { describe, expect, it } from "vitest";
import { DEFAULTS, insights, runMany, withoutLayoff, type Params } from "../src/model";
import { SCENARIOS, applyScenario } from "../src/scenarios";

const SIZES = [5, 20, 100, 500];
const scenario = (name: string) => SCENARIOS.find((s) => s.name === name)!;
const run = (name: string, size: number) => {
  const p = applyScenario({ ...DEFAULTS, startHeadcount: size, runs: size >= 500 ? 15 : 40 }, scenario(name));
  const s = runMany(p);
  return { p, s, i: insights(p, s, p.layoffMonth ? runMany(withoutLayoff(p)) : undefined) };
};
const at = (r: ReturnType<typeof run>, m: number) => r.s.bands[Math.min(m, r.p.months)];

describe.each(SIZES)("scenarios on a team of %i", (size) => {
  it("keep the visitor's team size and start from 100%", () => {
    for (const sc of SCENARIOS) {
      const p = applyScenario({ ...DEFAULTS, startHeadcount: size }, sc);
      expect(p.startHeadcount).toBe(size);
      expect(p.established).toBe(true);
    }
  });

  it("steady growth: the team grows and keeps most of its productivity", () => {
    const r = run("Steady growth", size);
    expect(at(r, 48).headcount).toBeGreaterThan(size * 1.6);
    expect(at(r, 48).median).toBeGreaterThan(size);
    // A team of 5 stays a single team of up to 9 people, so it absorbs all newcomers itself.
    expect(r.i.efficiency).toBeGreaterThan(size < 10 ? 0.55 : 0.7);
  });

  it("hypergrowth: more output than steady growth, but less per person", () => {
    const steady = run("Steady growth", size);
    const hyper = run("Hypergrowth", size);
    expect(at(hyper, 48).median).toBeGreaterThan(at(steady, 48).median);
    expect(hyper.i.efficiency).toBeLessThan(steady.i.efficiency - 0.05);
  });

  it("hire fast, then cut: output drops after the layoff and hiring stops", () => {
    const r = run("Hire fast, then cut", size);
    expect(at(r, 26).median).toBeLessThan(at(r, 23).median);
    expect(at(r, 48).headcount).toBeLessThan(at(r, 23).headcount);
    expect(r.i.layoff!.outputCut).toBeGreaterThan(r.i.layoff!.headcountCut);
  });

  it("20% layoff: output falls by more than headcount", () => {
    const r = run("20% layoff", size);
    expect(r.i.layoff!.headcountCut).toBeGreaterThan(15);
    expect(r.i.layoff!.outputCut).toBeGreaterThan(r.i.layoff!.headcountCut);
  });

  it("hiring freeze: the team shrinks and output follows", () => {
    const r = run("Hiring freeze", size);
    expect(at(r, 36).headcount).toBeLessThan(size * 0.9);
    expect(at(r, 36).median).toBeLessThan(size);
  });

  it("juniors only: less output than the same growth with seniors, for at least the first year", () => {
    const juniors = run("Grow with juniors only", size);
    const mixed = applyScenario({ ...DEFAULTS, startHeadcount: size, runs: 40 }, scenario("Grow with juniors only"));
    const withSeniors = runMany({ ...mixed, seniorShare: 50 });
    expect(at(juniors, 12).median).toBeLessThan(withSeniors.bands[12].median);
  });
});
