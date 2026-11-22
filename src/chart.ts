import type { Band } from "./model";

/** Round tick step (1, 2, 2.5 or 5 × 10^k) giving about `intervals` intervals up to v. */
function niceStep(v: number, intervals = 4) {
  const raw = Math.max(v, 1) / intervals;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  for (const f of [1, 2, 2.5, 5, 10]) if (f * p >= raw) return Math.max(1, f * p);
  return 10 * p;
}

interface ChartArgs {
  bands: Band[];
  base?: Band[];
  layoffMonth: number;
  summary: string;
}

const state = new WeakMap<HTMLElement, { args: ChartArgs; observer: ResizeObserver; width: number; month: number | null }>();

/**
 * Draws the chart at the container's real pixel size, so text stays readable on a phone
 * and the chart gets a taller shape there. Redraws itself when the container is resized.
 */
export function drawChart(el: HTMLElement, bands: Band[], base: Band[] | undefined, layoffMonth: number, summary: string) {
  const args = { bands, base, layoffMonth, summary };
  let s = state.get(el);
  if (!s) {
    const observer = new ResizeObserver(() => {
      const st = state.get(el)!;
      const w = Math.round(el.clientWidth);
      if (w && w !== st.width) render(el);
    });
    s = { args, observer, width: 0, month: null };
    state.set(el, s);
    observer.observe(el);
  }
  s.args = args;
  render(el);
}

function render(el: HTMLElement) {
  const s = state.get(el)!;
  const { bands, base, layoffMonth, summary } = s.args;
  const W = Math.max(280, Math.round(el.clientWidth));
  s.width = W;
  const narrow = W < 560;
  const H = narrow ? Math.round(W * 0.82) : Math.round(Math.min(400, Math.max(280, W * 0.44)));
  const M = { t: 30, r: narrow ? 10 : 16, b: 34, l: narrow ? 38 : 48 };
  const plotW = W - M.l - M.r;

  const n = bands.length - 1;
  const top = Math.max(...bands.map((b) => Math.max(b.headcount, b.p90)), ...(base ?? []).map((b) => b.median));
  const step = niceStep(top, narrow ? 4 : 5);
  // Leave headroom so a line at the maximum does not sit on the top edge.
  const ymax = Math.ceil((top * 1.04) / step - 1e-9) * step;
  const x = (m: number) => M.l + (m / n) * plotW;
  const y = (v: number) => H - M.b - (v / ymax) * (H - M.t - M.b);
  const f = (v: number) => v.toFixed(1);
  const line = (pts: [number, number][]) => pts.map(([a, b], i) => `${i ? "L" : "M"}${f(x(a))},${f(y(b))}`).join("");

  const band =
    bands.map((b, i) => `${i ? "L" : "M"}${f(x(b.month))},${f(y(b.p90))}`).join("") +
    [...bands].reverse().map((b) => `L${f(x(b.month))},${f(y(b.p10))}`).join("") +
    "Z";
  // The gap between what headcount suggests and what the team delivers.
  const gap =
    bands.map((b, i) => `${i ? "L" : "M"}${f(x(b.month))},${f(y(b.headcount))}`).join("") +
    [...bands].reverse().map((b) => `L${f(x(b.month))},${f(y(Math.min(b.median, b.headcount)))}`).join("") +
    "Z";
  // Label the gap where it is widest, if there is room for it.
  let gm = 0;
  const nearLayoff = (m: number) => layoffMonth > 0 && Math.abs(m - layoffMonth) <= Math.max(3, n / 10);
  for (const b of bands) {
    if (nearLayoff(b.month) && !nearLayoff(gm)) continue;
    if (nearLayoff(gm) && !nearLayoff(b.month)) { gm = b.month; continue; }
    if (b.headcount - b.median > bands[gm].headcount - bands[gm].median) gm = b.month;
  }
  const gapPx = y(bands[gm].median) - y(bands[gm].headcount);
  const gx = Math.min(Math.max(x(gm), M.l + 50), W - M.r - 50);
  const gapLabel = gapPx > 30 ? `<text class="gap-t" x="${f(gx)}" y="${f((y(bands[gm].median) + y(bands[gm].headcount)) / 2 + 5)}" text-anchor="middle">lost output</text>` : "";

  const yTicks = Array.from({ length: Math.round(ymax / step) + 1 }, (_, i) => i * step);
  const xStep = [3, 6, 12, 24].find((st) => (st / n) * plotW >= (narrow ? 40 : 52)) ?? 24;
  const xTicks = Array.from({ length: Math.floor(n / xStep) + 1 }, (_, i) => i * xStep);

  el.innerHTML = `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="${summary} Use the left and right arrow keys to read month by month.">
  <defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--gap)" opacity="0.12"/><line x1="0" y1="0" x2="0" y2="6" stroke="var(--gap)" stroke-width="2" opacity="0.55"/></pattern></defs>
  ${yTicks.map((v) => `<line class="grid" x1="${M.l}" x2="${W - M.r}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${M.l - 8}" y="${f(y(v) + 4)}" text-anchor="end">${+v.toFixed(1)}</text>`).join("")}
  ${xTicks.map((m) => `<text class="ax" x="${f(x(m))}" y="${H - M.b + 18}" text-anchor="middle">${m}</text>`).join("")}
  <text class="ax" x="${W - M.r}" y="${H - 2}" text-anchor="end">months</text>
  <text class="ax" x="2" y="12">people</text>
  <path class="gap" d="${gap}"/>
  ${layoffMonth ? `<line class="layoff" x1="${f(x(layoffMonth))}" x2="${f(x(layoffMonth))}" y1="${M.t}" y2="${H - M.b}"/><text class="ax" x="${f(x(layoffMonth))}" y="${M.t - 8}" text-anchor="middle">layoff</text>` : ""}
  ${base ? `<path class="base" d="${line(base.map((b) => [b.month, b.median]))}"/>` : ""}
  <path class="band" d="${band}"/>
  <path class="head" d="${line(bands.map((b) => [b.month, b.headcount]))}"/>
  <path class="real" d="${line(bands.map((b) => [b.month, b.median]))}"/>
  ${gapLabel}
  <line class="cursor" y1="${M.t}" y2="${H - M.b}" visibility="hidden"/>
  <rect class="hit" x="${M.l}" y="${M.t}" width="${plotW}" height="${H - M.t - M.b}"/>
</svg>
<div class="tip" hidden></div>`;

  const svg = el.querySelector("svg")!;
  const tip = el.querySelector<HTMLDivElement>(".tip")!;
  const cursor = el.querySelector<SVGLineElement>(".cursor")!;
  const show = (m: number) => {
    m = Math.max(0, Math.min(n, m));
    s.month = m;
    const b = bands[m];
    cursor.setAttribute("x1", String(x(m)));
    cursor.setAttribute("x2", String(x(m)));
    cursor.setAttribute("visibility", "visible");
    const eff = b.headcount > 0 ? Math.round((b.median / b.headcount) * 100) : 0;
    tip.innerHTML = `<b>Month ${m}</b><br>Headcount ${b.headcount.toFixed(0)}<br>Real output ${b.median.toFixed(1)} (${eff}%)${base ? `<br>Without the layoff ${base[m].median.toFixed(1)}` : ""}`;
    tip.hidden = false;
    tip.style.left = `${Math.max(0, Math.min(x(m) + 12, W - 184))}px`;
    tip.style.top = `8px`;
  };
  const hide = () => {
    tip.hidden = true;
    cursor.setAttribute("visibility", "hidden");
  };
  const fromPointer = (ev: PointerEvent) => {
    const r = svg.getBoundingClientRect();
    show(Math.round(((ev.clientX - r.left - M.l) / plotW) * n));
  };
  svg.addEventListener("pointermove", fromPointer);
  svg.addEventListener("pointerdown", fromPointer);
  svg.addEventListener("pointerleave", hide);
  svg.addEventListener("blur", hide);
  svg.addEventListener("keydown", (ev) => {
    const cur = s.month ?? n;
    const big = Math.max(1, Math.round(n / 8));
    const next = { ArrowRight: cur + 1, ArrowLeft: cur - 1, PageUp: cur + big, PageDown: cur - big, Home: 0, End: n }[ev.key];
    if (next === undefined) return;
    ev.preventDefault();
    show(next);
  });
  svg.addEventListener("focus", () => show(s.month ?? n));
}
