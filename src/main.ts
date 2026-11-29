import { DEFAULTS, insights, runMany, withoutLayoff, type Params, type Summary } from "./model";
import { drawChart } from "./chart";
import { setupFeedback } from "./feedback";
import { SCENARIOS, applyScenario, type Scenario } from "./scenarios";

type Key = keyof Params;

interface Control {
  key: Key;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
  help?: string;
  format?: (v: number) => string;
  /** Show an editable number instead of a read-only value, for exact planning figures. */
  typed?: boolean;
}

const pct = (v: number) => `${v}%`;
const months = (v: number) => (v === 0 ? "none" : `month ${v}`);

const GROUPS: { title: string; advanced?: boolean; controls: (Control | { key: "established" | "backfill" | "stopHiringAtLayoff"; label: string; toggle: true; help?: string })[] }[] = [
  {
    title: "Your organisation",
    controls: [
      { key: "startHeadcount", label: "People today", min: 1, max: 500, step: 1, typed: true },
      { key: "established", label: "Existing team", toggle: true, help: "On: your team as it works today, settled in and fully productive. Off: everyone is hired today and starts from scratch." },
      { key: "months", label: "Time horizon", min: 12, max: 96, step: 6, format: (v) => `${v} months` },
    ],
  },
  {
    title: "Hiring",
    controls: [
      { key: "hiresPerYear", label: "New hires per year", min: 0, max: 300, step: 1, typed: true },
      { key: "seniorShare", label: "Seniors among new hires", min: 0, max: 100, step: 5, format: pct },
      { key: "attritionPerYear", label: "Staff turnover per year", min: 0, max: 50, step: 1, format: pct, help: "Share of people who leave voluntarily each year. Above about 10%, the atmosphere suffers." },
      { key: "backfill", label: "Replace people who leave", toggle: true, help: "Each leaver is replaced by a new hire after the vacancy is filled." },
    ],
  },
  {
    title: "Layoff",
    controls: [
      { key: "layoffMonth", label: "Layoff in", min: 0, max: 96, step: 1, format: months },
      { key: "layoffPercent", label: "People laid off", min: 0, max: 80, step: 5, format: pct },
      { key: "stopHiringAtLayoff", label: "Stop growth hiring after the layoff", toggle: true, help: "People who leave are still replaced." },
    ],
  },
  {
    title: "Advanced assumptions",
    advanced: true,
    controls: [
      { key: "splitAt", label: "Split teams at size", min: 6, max: 20, step: 1, help: "A team that grows to this size is split in two." },
      { key: "minTeamSize", label: "Merge teams below size", min: 2, max: 5, step: 1, help: "Smaller teams are merged into others." },
      { key: "freeTeamSize", label: "Team size without extra overhead", min: 2, max: 10, step: 1, help: "Up to this size, a team communicates without losing efficiency." },
      { key: "pairCost", label: "Overhead per extra pair of colleagues", min: 0, max: 0.05, step: 0.001, format: (v) => `${(v * 100).toFixed(1)}%`, help: "Bigger teams have more people who need to stay in sync. This is the efficiency lost for each extra pair beyond that size." },
      { key: "crossTeamCost", label: "Overhead when teams double", min: 0, max: 0.2, step: 0.01, format: (v) => `${Math.round(v * 100)}%`, help: "Time spent aligning across teams, added each time the number of teams doubles." },
      { key: "disruption", label: "Team setback per joiner or leaver", min: 0, max: 0.25, step: 0.01, format: (v) => `${Math.round(v * 100)}%`, help: "How far a team falls back towards forming when someone joins or leaves." },
      { key: "reorgPenalty", label: "Team setback per split or merge", min: 0, max: 0.4, step: 0.01, format: (v) => `${Math.round(v * 100)}%`, help: "How far a team falls back when it is split or merged with another." },
      { key: "monthsToPerform", label: "Months for a new team to perform", min: 2, max: 24, step: 1, help: "Time for an undisturbed new team to reach full output." },
      { key: "seniorRampMonths", label: "Senior ramp-up (months)", min: 1, max: 12, step: 1, help: "Months until an experienced hire knows the work and the people." },
      { key: "juniorRampMonths", label: "Junior ramp-up (months)", min: 1, max: 18, step: 1, help: "Months until a junior hire is onboarded." },
      { key: "juniorToSeniorMonths", label: "Junior to full speed (months)", min: 6, max: 48, step: 1, help: "Months until a junior is as productive as a senior." },
      { key: "knowledgeLoss", label: "Knowledge lost per leaver", min: 0, max: 1, step: 0.05, format: (v) => `${Math.round(v * 100)}%`, help: "Share of a leaver's capability their teammates must rebuild." },
      { key: "backfillMonths", label: "Months to fill a vacancy", min: 0, max: 12, step: 1, help: "How long a seat stays empty before the replacement starts." },
      { key: "healthyTurnover", label: "Healthy turnover", min: 0, max: 30, step: 1, format: (v) => `${v}%/yr`, help: "Turnover below this level does not affect the atmosphere." },
      { key: "turnoverMoraleCost", label: "Atmosphere cost of turnover", min: 0, max: 1.5, step: 0.05, format: (v) => `${Math.round(v * 10)}% per 10 pts`, help: "Output lost by everyone who stays, per 10 points of yearly turnover above the healthy level." },
      { key: "moraleDrop", label: "Survivor morale drop", min: 0, max: 40, step: 1, format: pct, help: "Output lost by remaining staff right after a layoff, recovering over 12 months." },
      { key: "survivorAttritionBoost", label: "Extra turnover after a layoff", min: 0, max: 40, step: 1, format: (v) => `+${v}%/yr`, help: "More people quit in the 12 months after a layoff." },
      { key: "seniorCost", label: "Senior salary vs junior", min: 1, max: 3, step: 0.1, format: (v) => `${v.toFixed(1)}×`, help: "Only used for output per salary, which this page does not show yet." },
      { key: "runs", label: "Simulated runs", min: 10, max: 200, step: 10, help: "More runs give a smoother result but take longer." },
    ],
  },
];

// ---------- state & URL ----------

const params: Params = { ...DEFAULTS };

function readUrl() {
  const q = new URLSearchParams(location.search);
  for (const k of Object.keys(DEFAULTS) as Key[]) {
    const v = q.get(k);
    if (v === null) continue;
    if (typeof DEFAULTS[k] === "boolean") (params as any)[k] = v === "1" || v === "true";
    else if (Number.isFinite(Number(v))) (params as any)[k] = Number(v);
  }
}

function writeUrl() {
  const q = new URLSearchParams();
  for (const k of Object.keys(DEFAULTS) as Key[]) {
    if (params[k] !== DEFAULTS[k]) q.set(k, typeof params[k] === "boolean" ? (params[k] ? "1" : "0") : String(params[k]));
  }
  const s = q.toString();
  history.replaceState(null, "", s ? `?${s}` : location.pathname);
}

/** Notes shown under a control when a value had to be changed to keep the settings consistent. */
const warnings = new Map<Key, string>();

function sanitize() {
  params.minTeamSize = Math.max(2, Math.round(params.minTeamSize));
  const minSplit = params.minTeamSize * 2;
  if (params.splitAt < minSplit) {
    params.splitAt = minSplit;
    warnings.set("splitAt", `Raised to ${minSplit}: a team must reach twice the merge size before it splits.`);
  }
  if (params.layoffMonth > params.months) {
    warnings.set("layoffMonth", `The layoff in month ${params.layoffMonth} was removed: it falls after the ${params.months}-month horizon.`);
    params.layoffMonth = 0;
  }
}

// ---------- controls ----------

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const inputs = new Map<Key, { input: HTMLInputElement; row: HTMLElement; out?: HTMLOutputElement; num?: HTMLInputElement; warn: HTMLElement; c?: Control }>();
let activeScenario: number | null = null;
/** Set once the visitor moves any control; until then a no-change setup shows an invitation instead of results. */
let touched = false;

function setFill(input: HTMLInputElement) {
  const min = Number(input.min), max = Number(input.max);
  const pct = max > min ? ((Number(input.value) - min) / (max - min)) * 100 : 0;
  input.style.setProperty("--fill", `${pct}%`);
}

/** The visitor changed something by hand: the active scenario no longer describes the settings. */
function leaveScenario() {
  if (activeScenario === null) return;
  activeScenario = null;
  renderScenarioState();
}

function buildControls() {
  const root = $("controls");
  for (const g of GROUPS) {
    const box = document.createElement(g.advanced ? "details" : "fieldset");
    const title = document.createElement(g.advanced ? "summary" : "legend");
    title.textContent = g.title;
    box.appendChild(title);
    for (const c of g.controls) {
      const row = document.createElement("label");
      row.className = "control";
      const warn = document.createElement("span");
      warn.className = "warn";
      warn.setAttribute("aria-live", "polite");
      if ("toggle" in c) {
        row.classList.add("toggle");
        row.innerHTML = `<input type="checkbox"><span>${c.label}</span>`;
        const input = row.querySelector("input")!;
        input.addEventListener("change", () => {
          (params as any)[c.key] = input.checked;
          touched = true;
          warnings.delete(c.key);
          leaveScenario();
          update();
        });
        inputs.set(c.key, { input, row, warn });
      } else {
        const value = c.typed
          ? `<input class="num" type="number" inputmode="numeric" min="${c.min}" max="${c.max}" step="${c.step}" aria-label="${c.label}, exact number">`
          : `<output></output>`;
        row.innerHTML = `<span class="row"><span>${c.label}</span>${value}</span><input type="range" min="${c.min}" max="${c.max}" step="${c.step}">`;
        const input = row.querySelector<HTMLInputElement>('input[type="range"]')!;
        const out = row.querySelector("output") ?? undefined;
        const num = row.querySelector<HTMLInputElement>("input.num") ?? undefined;
        const set = (v: number) => {
          (params as any)[c.key] = v;
          if (out) out.textContent = (c.format ?? String)(v);
          setFill(input);
          touched = true;
          warnings.delete(c.key);
          if (c.key === "minTeamSize") warnings.delete("splitAt");
          leaveScenario();
          // A layoff needs both a month and a size: fill in the missing half so the slider has an effect.
          const before = { ...params };
          if (c.key === "layoffPercent" && v > 0 && params.layoffMonth === 0) params.layoffMonth = Math.min(12, params.months);
          if (c.key === "layoffMonth" && v > 0 && params.layoffPercent === 0) params.layoffPercent = 20;
          if (before.layoffMonth !== params.layoffMonth || before.layoffPercent !== params.layoffPercent) {
            syncControls();
            flashChanged(before);
          }
          update();
        };
        input.addEventListener("input", () => {
          if (num) num.value = input.value;
          set(Number(input.value));
        });
        if (num) {
          // A typed number may sit outside the slider's range only up to the allowed maximum.
          num.addEventListener("change", () => {
            const v = Math.round(Math.min(c.max, Math.max(c.min, Number(num.value) || c.min)));
            num.value = String(v);
            input.value = String(v);
            set(v);
          });
        }
        inputs.set(c.key, { input, row, out, num, warn, c });
      }
      if (c.help) {
        const h = document.createElement("small");
        h.textContent = c.help;
        row.appendChild(h);
      }
      row.appendChild(warn);
      box.appendChild(row);
    }
    root.appendChild(box);
  }
}

function syncControls() {
  for (const [k, { input, out, num, c }] of inputs) {
    if (input.type === "checkbox") input.checked = Boolean(params[k]);
    else {
      if (k === "layoffMonth") input.max = String(params.months);
      input.value = String(params[k]);
      if (num) num.value = String(params[k]);
      if (out && c) out.textContent = (c.format ?? String)(Number(params[k]));
      setFill(input);
    }
  }
}

/** Notes for settings that cannot have an effect with the current numbers. */
function hint(k: Key): string {
  const nobodyJoins = params.hiresPerYear === 0 && (params.attritionPerYear === 0 || !params.backfill);
  if (k === "seniorShare" && nobodyJoins) return "No effect yet: nobody is hired. Add new hires or replaced leavers.";
  if (k === "stopHiringAtLayoff" && !(params.layoffMonth > 0 && params.layoffPercent > 0)) return "No effect yet: there is no layoff.";
  return "";
}

function renderWarnings() {
  for (const [k, { warn }] of inputs) warn.textContent = warnings.get(k) ?? hint(k);
}

/** Briefly highlight the controls a scenario changed, so the visitor sees what it did. */
function flashChanged(before: Params) {
  for (const [k, { row }] of inputs) {
    if (before[k] === params[k]) continue;
    row.classList.remove("changed");
    void row.offsetWidth; // restart the animation
    row.classList.add("changed");
    setTimeout(() => row.classList.remove("changed"), 2000);
  }
}

// Tiny figure pictures on the scenario buttons: solid = working, half = ramping up, dashed = empty seat, red = gone.
const MF = '<circle cx="9" cy="5" r="4.5"/><path d="M2 12h14v12h-3v10H5V24H2z"/>';
const MO = '<circle cx="9" cy="5" r="3.8"/><path d="M2.7 12.7h12.6v10.6h-3v10H5.7v-10h-3z"/>';
let miniId = 0;
function mini(pattern: string) {
  const parts = [...pattern].map((ch, i) => {
    const x = i * 21;
    if (ch === "s") return `<g transform="translate(${x} 0)" class="vf">${MF}</g>`;
    if (ch === "h") { const id = `mh${miniId++}`; return `<clipPath id="${id}"><rect width="9" height="34"/></clipPath><g transform="translate(${x} 0)" class="ve">${MO}</g><g transform="translate(${x} 0)" class="vf"><g clip-path="url(#${id})">${MF}</g></g>`; }
    if (ch === "j") return `<g transform="translate(${x + 3} 9) scale(0.72)" class="vf">${MF}</g>`;
    if (ch === "r") return `<g transform="translate(${x} 0)" class="ve red">${MO}</g>`;
    return `<g transform="translate(${x} 0)" class="ve">${MO}</g>`;
  });
  return `<svg class="vignette mini" viewBox="0 0 ${pattern.length * 21 - 3} 34" aria-hidden="true">${parts.join("")}</svg>`;
}
const MINI: Record<string, string> = {
  "Steady growth": "sssh",
  "Hypergrowth": "shhee",
  "Grow with juniors only": "ssjj",
  "Hire fast, then cut": "shhr",
  "20% layoff": "ssssr",
  "Hiring freeze": "sssr",
};

const presetButtons: HTMLButtonElement[] = [];

function buildPresets() {
  const root = $("presets");
  const groups: [Scenario["group"], string][] = [["grow", "Growing"], ["shrink", "Shrinking"]];
  for (const [g, label] of groups) {
    const row = document.createElement("div");
    row.className = "preset-group";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", label);
    row.classList.add(g);
    row.innerHTML = `<span class="group-label" aria-hidden="true">${label}</span>`;
    SCENARIOS.forEach((sc, idx) => {
      if (sc.group !== g) return;
      const b = document.createElement("button");
      b.type = "button";
      b.innerHTML = `${MINI[sc.name] ? mini(MINI[sc.name]) : ""}<span>${sc.name}</span>`;
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        const before = { ...params };
        Object.assign(params, applyScenario(params, sc));
        activeScenario = idx;
        warnings.clear();
        renderScenarioState();
        update(true);
        flashChanged(before);
      });
      presetButtons[idx] = b;
      row.appendChild(b);
    });
    root.appendChild(row);
  }
}

function renderScenarioState() {
  presetButtons.forEach((b, i) => b?.setAttribute("aria-pressed", String(i === activeScenario)));
  const note = $("scenario-note");
  if (activeScenario === null) {
    note.hidden = true;
    return;
  }
  const sc = SCENARIOS[activeScenario];
  note.innerHTML = `<b>${sc.name}:</b> ${sc.description}${sheetQuery.matches ? "" : " The changed numbers are highlighted on the left."}`;
  note.hidden = false;
}

// ---------- rendering ----------

const fmt = (v: number, d = 0) => v.toLocaleString("en", { maximumFractionDigits: d, minimumFractionDigits: d });
const STAGES = ["forming", "storming", "norming", "performing"] as const;
let summary: Summary;

function render(base?: Summary) {
  const i = insights(params, summary, base);

  let lead = `After ${params.months} months you have <b>${fmt(i.finalHeadcount)} people</b>, ${i.efficiency >= 1 ? "and" : "but"} they deliver what <b>${fmt(i.finalOutput, 1)}</b> people working at today's pace would: <em>${fmt(i.efficiency * 100)}%</em> of what headcount suggests.`;
  if (i.layoff) {
    lead = `Three months after the layoff you have <b>${fmt(i.layoff.headcountCut)}% fewer people</b> than without it, but <em>${fmt(i.layoff.outputCut)}% less output</em>. ` + lead;
  }
  const avgGap = i.lostPersonMonths / params.months;
  const sub: string[] = [];
  if (avgGap >= 0.5) sub.push(`On average, the gap between headcount and output is the work of <b>${fmt(avgGap, avgGap < 10 ? 1 : 0)} full-time people</b>.`);
  if (i.layoff) {
    const lostYears = i.layoff.lostPersonMonths / 12;
    const savedYears = i.layoff.savedPersonMonths / 12;
    sub.push(`From the layoff on, you save about ${fmt(savedYears, 1)} years of salaries but lose ${fmt(lostYears, 1)} years of full-speed work.`);
  }
  // Nothing changes: before the visitor touches anything, invite them; afterwards, explain the flat result.
  const flat =
    params.established && params.hiresPerYear === 0 && params.attritionPerYear === 0 && !(params.layoffMonth > 0 && params.layoffPercent > 0);
  const nothingChanges = flat && !touched;
  if (flat) {
    lead = `Nothing changes yet: your <b>${fmt(params.startHeadcount)} people</b> keep delivering <em>100%</em> for ${params.months} months.`;
    sub.length = 0;
    sub.push(`Add new hires, staff turnover or a layoff ${sheetQuery.matches ? "under Adjust the numbers" : "on the left"} to see what the change costs.`);
  }
  $("headline").innerHTML = `<p>${lead}</p>${sub.length ? `<p>${sub.join(" ")}</p>` : ""}`;
  $("headline").hidden = nothingChanges;
  $("chart-empty").hidden = !nothingChanges;
  $("team-panel").hidden = nothingChanges;

  $("figures").hidden = nothingChanges;
  $("figures").innerHTML = figureRows(i.finalHeadcount, i.finalOutput, i.efficiency);

  $("nruns").textContent = String(params.runs);
  $("legend-base").hidden = !base;
  const hasLayoff = params.layoffMonth > 0 && params.layoffPercent > 0;
  const chartSummary = nothingChanges
    ? `Chart: with nothing changing, headcount and output both stay at ${fmt(i.finalHeadcount)} people.`
    : `Chart of headcount and real output over ${params.months} months. Headcount ends at ${fmt(i.finalHeadcount)}, real output at ${fmt(i.finalOutput, 1)} people${hasLayoff ? `, with a layoff in month ${params.layoffMonth}` : ""}.`;
  $("chart-summary").textContent = chartSummary;
  drawChart($("chart"), summary.bands, base?.bands, hasLayoff ? params.layoffMonth : 0, chartSummary);

  const slider = $<HTMLInputElement>("month-slider");
  slider.max = String(params.months);
  if (Number(slider.value) > params.months || slider.dataset.follow !== "0") slider.value = String(params.months);
  renderTeams();
  renderWarnings();
}

// ---------- figures (Isotype) ----------

const FIG_HEAD = '<circle cx="9" cy="5" r="4.5"/><path d="M2 12h14v12h-3v10H5V24H2z"/>';
const FIG_OUTLINE = '<g fill="none" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2.6 1.8"><circle cx="9" cy="5" r="3.8"/><path d="M2.7 12.7h12.6v10.6h-3v10H5.7v-10h-3z"/></g>';
let figId = 0;

/** One figure: `fill` 0..1 is the share drawn solid; `outline` draws the empty remainder dashed. */
function figure(fill: number, outline: boolean) {
  const id = `fc${figId++}`;
  const solid = fill >= 0.999 ? `<g fill="currentColor">${FIG_HEAD}</g>`
    : fill > 0.02 ? `<clipPath id="${id}"><rect width="${(18 * fill).toFixed(2)}" height="34"/></clipPath><g fill="currentColor" clip-path="url(#${id})">${FIG_HEAD}</g>` : "";
  return `<svg viewBox="0 0 18 34" aria-hidden="true">${outline && fill < 0.999 ? FIG_OUTLINE : ""}${solid}</svg>`;
}

/** People per figure, so the larger row stays at about 20 figures or fewer. */
function figureUnit(v: number) {
  for (const u of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000]) if (v / u <= 20) return u;
  return Math.ceil(v / 20);
}

function figureRows(head: number, out: number, eff: number, when = `in month ${params.months}`) {
  const unit = figureUnit(Math.max(head, out));
  const n = head / unit;
  const headFigs: string[] = [];
  for (let k = 0; k < n - 0.02; k++) headFigs.push(figure(Math.min(1, n - k), false));
  const o = out / unit;
  const slots = Math.max(headFigs.length, Math.ceil(o - 0.02));
  const outFigs: string[] = [];
  for (let k = 0; k < slots; k++) outFigs.push(figure(Math.max(0, Math.min(1, o - k)), k < n - 0.02));
  const per = unit === 1 ? "1 person" : `${fmt(unit)} people`;
  return `
<div class="fig-row head" role="img" aria-label="Headcount: ${fmt(head)} people">
  <span class="label">Headcount</span><span class="figs">${headFigs.join("")}</span>
  <span class="total"><b>${fmt(head)}</b><span>people ${when}</span></span>
</div>
<div class="fig-row out" role="img" aria-label="Real output: what ${fmt(out, 1)} people at today's pace would deliver, ${fmt(eff * 100)}% of headcount">
  <span class="label">Real output</span><span class="figs">${outFigs.join("")}</span>
  <span class="total"><b>${fmt(out, 1)}</b><span>${fmt(eff * 100)}% of headcount</span></span>
</div>
<p class="fig-key"><span>${figure(1, false)}Each figure = ${per}</span><span class="out-key">${figure(0, true)}Empty figure = output you pay for but don't get</span></p>`;
}

function renderTeams() {
  const slider = $<HTMLInputElement>("month-slider");
  setFill(slider);
  const m = Number(slider.value);
  $("team-month").textContent = String(m);
  const snap = summary.sample.snapshots[m] ?? [];
  const teams = [...snap].sort((a, b) => a.id - b.id);
  const shown = teams.slice(0, 120);
  const counts = STAGES.map((st) => [st, teams.filter((t) => t.stage === st).length] as const).filter(([, c]) => c > 0);
  $("team-summary").textContent = `${teams.length} ${teams.length === 1 ? "team" : "teams"}: ${counts.map(([st, c]) => `${c} ${st}`).join(", ")}.`;
  $("teams").innerHTML =
    shown
      .map((t) => `<div class="team st-${t.stage}" title="Team of ${t.size}, ${t.stage}">${"<i></i>".repeat(t.size)}</div>`)
      .join("") + (teams.length > shown.length ? `<div class="more">+${teams.length - shown.length} more teams</div>` : "");
}

let timer = 0;
function update(syncInputs = false) {
  sanitize();
  if (syncInputs) syncControls();
  else if (warnings.size) syncControls(); // a sanitised value must show on its control
  renderWarnings();
  writeUrl();
  clearTimeout(timer);
  timer = window.setTimeout(() => {
    summary = runMany(params);
    const hasLayoff = params.layoffMonth > 0 && params.layoffPercent > 0;
    render(hasLayoff ? runMany(withoutLayoff(params)) : undefined);
  }, 60);
}

// ---------- mobile sheet ----------

const sheetQuery = window.matchMedia("(max-width: 860px)");

function setSheet(open: boolean) {
  const aside = $("controls");
  const btn = $("adjust");
  aside.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", String(open));
  if (open) {
    // Keep the headline and chart in view above the sheet while adjusting.
    const target = $("headline").hidden ? document.querySelector(".results") : document.querySelector(".chart-wrap")?.closest(".panel");
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
    aside.focus({ preventScroll: true });
  } else if (sheetQuery.matches) {
    btn.focus({ preventScroll: true });
  }
}

// ---------- info popovers ----------

function setupInfo() {
  const buttons = [...document.querySelectorAll<HTMLButtonElement>("button.info")];
  const closeAll = (except?: HTMLButtonElement) => buttons.forEach((b) => b !== except && b.setAttribute("aria-expanded", "false"));
  for (const b of buttons) {
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = b.getAttribute("aria-expanded") !== "true";
      closeAll(b);
      b.setAttribute("aria-expanded", String(open));
    });
  }
  document.addEventListener("click", () => closeAll());
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    closeAll();
    if ($("controls").classList.contains("open")) setSheet(false);
  });
}

// ---------- boot ----------

readUrl();
buildPresets();
buildControls();
setupInfo();
$<HTMLInputElement>("month-slider").addEventListener("input", (e) => {
  const s = e.target as HTMLInputElement;
  s.dataset.follow = s.value === s.max ? "1" : "0";
  renderTeams();
});
$("open-advanced").addEventListener("click", (e) => {
  e.preventDefault();
  const adv = document.querySelector<HTMLDetailsElement>("#controls details");
  if (!adv) return;
  adv.open = true;
  if (sheetQuery.matches) {
    setSheet(true);
    adv.scrollIntoView({ block: "start" });
  } else adv.scrollIntoView({ behavior: "smooth", block: "start" });
});
$("adjust").addEventListener("click", () => setSheet(true));
// The floating button appears once the scenario rows are out of view, so it never hides the chosen scenario.
new IntersectionObserver(([e]) => $("adjust").classList.toggle("show", !e.isIntersecting)).observe(document.querySelector(".presets")!);
$("sheet-close").addEventListener("click", () => setSheet(false));
sheetQuery.addEventListener("change", () => setSheet(false));
$("share").addEventListener("click", async () => {
  const b = $("share");
  try {
    await navigator.clipboard.writeText(location.href);
    b.textContent = "Link copied";
  } catch {
    b.textContent = "Copy the address bar";
  }
  setTimeout(() => (b.textContent = "Copy link to share this result"), 1600);
});
let undoState: { params: Params; scenario: number | null } | null = null;
let undoTimer = 0;
$("reset").addEventListener("click", () => {
  undoState = { params: { ...params }, scenario: activeScenario };
  Object.assign(params, DEFAULTS);
  activeScenario = null;
  touched = false;
  warnings.clear();
  renderScenarioState();
  update(true);
  $("undo").hidden = false;
  clearTimeout(undoTimer);
  undoTimer = window.setTimeout(() => ($("undo").hidden = true), 10000);
});
$("undo").addEventListener("click", () => {
  if (!undoState) return;
  Object.assign(params, undoState.params);
  activeScenario = undoState.scenario;
  undoState = null;
  $("undo").hidden = true;
  renderScenarioState();
  update(true);
});
// ---------- hero proof: a live example next to the headline ----------

function renderHeroProof() {
  const p: Params = { ...DEFAULTS, startHeadcount: 20, hiresPerYear: 20, attritionPerYear: 0, months: 12, runs: 60 };
  const s = runMany(p);
  const i = insights(p, s);
  $("hero-proof").innerHTML = `
<p class="proof-lead"><b>Example:</b> a team of 20 hires 20 people this year.</p>
${figureRows(i.finalHeadcount, i.finalOutput, i.efficiency, "after 12 months")}
<p class="proof-foot">After a year the team has doubled, but the 20 new hires add the work of about ${fmt(Math.max(0, i.finalOutput - 20), 0)} people so far. Typical result of ${p.runs} simulated runs of the model below.</p>`;
}

// ---------- light / dark ----------

function currentTheme(): "light" | "dark" {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function renderThemeButton() {
  const dark = currentTheme() === "dark";
  const b = $("theme");
  b.textContent = dark ? "Light mode" : "Dark mode";
}
$("theme").addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch {}
  renderThemeButton();
});
window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", renderThemeButton);
renderThemeButton();
renderHeroProof();
update(true);
setupFeedback();
