---
name: Team Scaling
description: Isotype pictorial statistics for what hiring and layoffs really do to team output.
colors:
  isotype-blue: "#1f3b73"
  blue-soft: "#e6ebf5"
  signal-red: "#d63a26"
  signal-red-ink: "#b42d1b"
  paper: "#ffffff"
  sunk: "#f3f4f6"
  ink: "#1b1d21"
  ink-2: "#3c4048"
  muted: "#5d626c"
  line: "#e2e4e8"
  line-strong: "#c7cbd2"
  band-muted: "#c9d4ea"
  stage-storming: "#e3e9f5"
  stage-norming: "#a9bce2"
  espresso-bg: "#1c1714"
  espresso-surface: "#2e2620"
  espresso-sunk: "#3a3029"
  espresso-ink: "#efe9e2"
  espresso-ink-2: "#d6cdc3"
  espresso-muted: "#b3a89d"
  espresso-line: "#43382f"
  espresso-line-strong: "#5e4f43"
  espresso-blue: "#8fb0f2"
  espresso-blue-ink: "#aec6f6"
  espresso-blue-soft: "#2b3246"
  espresso-red: "#ff7a5f"
  espresso-red-ink: "#ff9a83"
  espresso-stage-storming: "#3a4566"
  espresso-stage-norming: "#556fae"
typography:
  display:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "40px"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "26px"
    fontWeight: 800
    letterSpacing: "-0.01em"
  lede:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.35
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "17px"
    fontWeight: 800
  figure-total:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "32px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
    fontFeature: "\"pnum\", \"lnum\""
  body:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  small:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.4
  label:
    fontFamily: "Schibsted Grotesk Variable, Helvetica Neue, Arial, sans-serif"
    fontSize: "12.5px"
    fontWeight: 700
    letterSpacing: "0.08em"
rounded:
  hairline: "1px"
  team: "3px"
  sm: "4px"
  round: "50%"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  header-band:
    backgroundColor: "{colors.isotype-blue}"
    textColor: "{colors.paper}"
    padding: "28px 0 26px"
  button-primary:
    backgroundColor: "{colors.isotype-blue}"
    textColor: "{colors.paper}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
    height: "40px"
  button-primary-espresso:
    backgroundColor: "{colors.espresso-blue}"
    textColor: "{colors.espresso-bg}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
    height: "40px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.isotype-blue}"
    rounded: "{rounded.sm}"
    padding: "9px 16px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.sunk}"
  scenario-chip:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
  scenario-chip-selected:
    backgroundColor: "{colors.isotype-blue}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "8px 15px"
  band-button:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "6px 14px"
    height: "38px"
  panel:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "16px 20px"
  panel-espresso:
    backgroundColor: "{colors.espresso-surface}"
    rounded: "{rounded.sm}"
    padding: "16px 20px"
  input-number:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.isotype-blue}"
    rounded: "{rounded.sm}"
    padding: "2px 6px"
  tooltip:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.small}"
    rounded: "{rounded.sm}"
    padding: "8px 10px"
  team-performing:
    backgroundColor: "{colors.isotype-blue}"
    rounded: "{rounded.team}"
    padding: "6px"
---

# Design System: Team Scaling

## Overview

**Creative North Star: "Count People as People"**

Team Scaling is drawn in the Isotype tradition of Otto Neurath and Gerd Arntz: pictorial statistics where one standing figure stands for a fixed number of people, and quantity is read by counting, not by estimating bar lengths. The figure is the unit everywhere: in the result rows, in the team view (each person a tiny masked figure), in the legend key and in the explanation vignettes. Colour is semantic and sparse. Isotype blue is people and headcount; signal red is real output and the output that goes missing. Everything else is ink on a flat ground.

The surface is flat and printed-feeling. A solid blue header band carries the title, flat fills and 1px rules carry the rest, corners are small (4px) and there are no shadows or gradients used for depth. One typeface, Schibsted Grotesk, does every job: heavy proportional numerals for totals, uppercase tracked labels for row names and fieldset legends, plain sentences for the quotable headline. Schibsted was chosen as strong and clear and is deliberately not Geist.

There are two modes. Light is a white ground with near-black ink. Dark, called **Espresso**, is a very dark warm brown ground (#1c1714) with a lighter brown panel surface so panels stay visible; blue and red are lifted to lighter tints to keep their roles legible. The header band stays Isotype blue in both modes. The system rejects the KPI-card dashboard and the warm editorial cream-and-serif look.

**Key Characteristics:**
- The pictogram figure is the unit of quantity; partial figures are clipped solids, missing output is a dashed empty outline.
- Two semantic hues only: blue = people/headcount, red = real output and its loss.
- One typeface (Schibsted Grotesk), heavy numerals, uppercase tracked labels.
- Flat fills, 1px rules, 2px ink rules to open major blocks; no shadows, no decorative gradients.
- Solid Isotype-blue header band in both light and Espresso modes.

## Colors

A two-hue Isotype palette on a neutral ground: blue counts people, red counts output, ink and greys carry everything else.

### Primary
- **Isotype Blue** (`isotype-blue`): headcount figures, the headcount chart line, the header band, primary buttons, selected scenario chip, range-slider fill and thumb ring, focus outlines, links and control values. In Espresso, figures, lines and fills switch to **Lifted Blue** (`espresso-blue`) and text to **Pale Blue Ink** (`espresso-blue-ink`); the header band does not switch.
- **Blue Wash** (`blue-soft`, Espresso `espresso-blue-soft`): selection highlight, info-button hover, the "value changed" halo on a control.

### Secondary
- **Signal Red** (`signal-red`, Espresso `espresso-red`): real-output figures, the real-output chart line (3px, heavier than headcount), the likely-range band (13% opacity) and the hatched lost-output area.
- **Deep Red Ink** (`signal-red-ink`, Espresso `espresso-red-ink`): red used as text: the output row label and total, the emphasised loss in the headline, the "lost output" chart label, control warnings.

### Tertiary (team stages, blue fill states)
- **Storming Tint** (`stage-storming`, Espresso `espresso-stage-storming`), **Norming Blue** (`stage-norming`, Espresso `espresso-stage-norming`), and Isotype Blue for Performing. Forming is unfilled. These are fill states of the people hue, not new hues.

### Neutral
- **Paper** (`paper`): page ground and panel surface in light mode (panels separate by a 1px line, not a tone shift); also text on blue.
- **Sunk Grey** (`sunk`): hover fill for ghost buttons and scenario chips.
- **Ink** (`ink`): body text, the 2px rule that opens the figure block and the explanation sections, tooltip background in light mode.
- **Ink 2** (`ink-2`): secondary prose, layoff marker in the chart.
- **Muted** (`muted`): axis labels, captions, legends, group labels, the dashed "without the layoff" baseline, the Forming stage border.
- **Line / Line Strong** (`line`, `line-strong`): 1px rules, panel and fieldset borders, grid lines; stronger border for chips, ghost buttons and inputs.
- **Band Muted** (`band-muted`): the disclaimer text inside the header band.
- **Espresso set** (`espresso-bg`, `espresso-surface`, `espresso-sunk`, `espresso-ink`, `espresso-ink-2`, `espresso-muted`, `espresso-line`, `espresso-line-strong`): the warm-brown dark counterparts of the neutrals, role for role. Text on lifted-blue fills in Espresso is `espresso-bg`; tooltips invert to `espresso-ink` ground with `espresso-bg` text.

### Named Rules
**The Two Hues Rule.** Blue means people and headcount; red means real output and its loss. Nothing else gets a hue. A new chart series, state or badge is expressed in ink, grey, fill level or line style, never a third colour.

**The Fill-State Rule.** Team stages are blue fill states (empty, tint, mid, solid) each with a distinct border style (dashed, dotted, solid, none). Never add hues for stages; the border style keeps stage readable without colour vision.

**The Fixed Band Rule.** The header band is Isotype blue (`isotype-blue`) with white text in both modes. Espresso changes the page, not the masthead.

**The Visible Panel Rule.** In Espresso, panels sit on `espresso-surface`, one step lighter than `espresso-bg`, so they read as panels without shadows.

## Typography

**Display Font:** Schibsted Grotesk Variable (with Helvetica Neue, Arial, sans-serif)
**Body Font:** Schibsted Grotesk Variable
**Label/Mono Font:** Schibsted Grotesk Variable (no second family, no mono)

**Character:** One sturdy, clear grotesk at many weights. Heavy (800) for titles and numerals, medium (500) for the quotable sentence, regular for prose, bold uppercase tracked for labels: the Isotype poster voice.

### Hierarchy
- **Display** (800, 40px, 1.05, -0.02em; 32px under 860px): the "Team Scaling" title in the header band only.
- **Headline** (800, 26px, -0.01em): section heads (How it works, Research). Scenario section title uses 21px/800.
- **Lede** (500, 22px, 1.35; 20px on phones; max 52ch): the one quotable headline sentence above the figure rows; bold spans at 800, the loss in red ink at 800. The header tagline uses the same voice at 21px.
- **Title** (800, 17px): panel heads ("Output over time", "Teams in month N") and explanation point heads.
- **Figure total** (800, 32px, 1.1; 26px on phones; proportional lining numerals): the number at the end of each figure row, coloured by its row's hue.
- **Body** (400, 16px, 1.5; prose capped at 62 to 75ch): explanations, notes.
- **Small** (400, 13.5px, 1.4): control hints, figure key, chart tooltip, row sub-captions. Legends and citations use 14px.
- **Label** (700, 12.5px, 0.08em, uppercase): figure-row names, scenario group labels, fieldset legends and summaries.

### Named Rules
**The One Face Rule.** Schibsted Grotesk only, at every size and role. Do not introduce Geist, a serif, or a mono.

**The Heavy Numeral Rule.** Result numbers are 800 weight with proportional lining figures; control readouts and axes use tabular numerals so they do not jitter while sliding.

## Layout

A single centred column (max 1200px, 24px side padding; 16px under 860px). Under the header: a two-column intro, then scenario rows (a 100px uppercase group label followed by wrapping chips), then the working grid: a 320px control column on the left and the results on the right, 32px gap. Results run top to bottom: scenario note, headline sentence, the two figure rows, the chart panel, the team panel, actions. Explanation and research sections follow as auto-fit grids (min 230px columns, 24px by 32px gaps).

Figure rows are a three-column grid: 132px label, wrapping figures (24 by 45px each, 3 to 4px gaps), right-aligned total. The figure unit adapts so the larger row stays at about 20 figures.

Under 860px the layout becomes results-first: the control column turns into a bottom sheet (max 54vh, 2px blue top rule) opened by a fixed full-width "adjust" button, figure-row labels move above the figures, and figures shrink to 15 by 28px. Spacing steps observed: 4, 8, 12, 16, 24, 32px, with 6px and 10px used for tight gaps inside rows.

## Elevation & Depth

Flat. There are no elevation shadows anywhere. Depth comes from 1px borders, the 2px ink rule that opens major blocks, and, in Espresso only, a one-step lighter panel surface. Tooltips and info popovers are separated by inverting to the ink ground, not by shadow. The only `box-shadow` uses are state rings: the focus ring on the range thumb (`0 0 0 3px surface, 0 0 0 5px blue`) and a fading blue-wash halo when a control's value changes.

### Named Rules
**The Flat Print Rule.** Surfaces are flat fills separated by rules. If something needs to stand out, invert it or rule it off; do not lift it.

## Shapes

Small, near-square corners: 4px on buttons, chips, panels, fieldsets, inputs and tooltips; 3px on team boxes; 1px on legend swatches. Fully round only for the slider thumb and the 28px info button. Borders are 1px (1.5px on team boxes and stage swatches, 2.5px on the slider thumb ring). The recurring silhouette is the Isotype figure: a circle head over a squared torso and legs (viewBox 18 by 34), used solid, clipped for a partial value, or as a dashed outline for missing output.

## Components

### Buttons
Plain and confident: flat fill, small corners, no lift.
- **Shape:** gently squared (4px), min height 40px, 600 weight 15px.
- **Primary:** Isotype blue fill and border, white text; in Espresso lifted-blue fill with `espresso-bg` text.
- **Hover / Focus:** hover brightens the fill (brightness 1.1); focus is a 2px blue outline offset 2px. Colour transitions 0.15s ease-out.
- **Ghost:** transparent with `line-strong` border and blue-ink text; hover fills `sunk`.
- **Link:** no border or fill, blue-ink underlined text (used for "Undo reset").
- **Disabled:** 55% opacity.

### Chips (scenario picker)
- **Style:** `paper` (surface) fill, `line-strong` border, ink text, 600 weight, 8px by 15px padding.
- **State:** selected (`aria-pressed`) fills Isotype blue with white text (Espresso: lifted blue with `espresso-bg` text); hover fills `sunk`. Grouped in rows behind an uppercase muted group label.

### Cards / Containers (panels, fieldsets)
- **Corner Style:** 4px.
- **Background:** `paper` in light, `espresso-surface` in Espresso.
- **Shadow Strategy:** none (see Elevation & Depth).
- **Border:** 1px `line`.
- **Internal Padding:** 16px by 20px for panels, 12px by 16px for control fieldsets. Panel heads put an 800-weight title and a wrapping legend on one baseline.

### Inputs / Fields
- **Range slider:** 6px flat track in `line`, filled part in blue, 22px white thumb with a 2.5px blue ring; taller hit area (44px, 28px thumb) on coarse pointers.
- **Number field:** 5.2em, bold blue-ink tabular numerals, 1px `line-strong` border, 4px corners, page ground; hover turns the border blue.
- **Warnings:** 13.5px 600 red-ink line under the control.

### Navigation (header band)
- **Style:** solid Isotype-blue band, white display title, 500-weight tagline, `band-muted` disclaimer. Tools at the right: the theme toggle ("Dark mode" / "Light mode" as text) and the GitHub link, both outlined in 40% white, 4px corners, 38px tall, hover fills 12% white. Focus outline turns white inside the band.

### Figure Rows (signature)
The heart of the system. Two rows under a 2px ink top rule: headcount (blue figures, blue label and total) and real output (red figures, red label and total). The output row draws solid or clipped red figures for output actually delivered and dashed empty outlines for output paid for but not delivered. A key below states what one figure equals and what an empty figure means.

### Team View
Each team is a 3px-cornered box of tiny masked figures (7 by 13px, four per row). Stage reads from fill plus border: Forming unfilled with dashed muted border, Storming pale blue with dotted blue border, Norming mid blue with solid blue border, Performing solid blue with figures inverted to white (Espresso: dark).

### Chart
Flat line chart: headcount as a 2px blue line, real output as a 3px red line over a 13% red likely-range band, the gap between them hatched in red at 45 degrees and labelled "lost output", optional dashed muted baseline, dotted layoff marker. Tooltip is an inverted ink block, 176px wide, tabular numerals.

## Do's and Don'ts

### Do:
- **Do** count with figures: one figure equals a stated number of people, partial values are clipped solids, missing output is a dashed empty outline.
- **Do** keep blue for people and headcount and red for real output and its loss, in both modes.
- **Do** express team stages as blue fill levels with distinct border styles (dashed, dotted, solid, none).
- **Do** keep the header band Isotype blue (#1f3b73) with white text in light and Espresso modes.
- **Do** keep Espresso panels on the lighter `espresso-surface` so they stay visible against `espresso-bg`.
- **Do** use Schibsted Grotesk for everything, with 800-weight proportional numerals for results and uppercase 0.08em-tracked labels.
- **Do** separate with 1px rules and open major blocks with a 2px ink rule.

### Don't:
- **Don't** introduce a third hue for a series, state or stage.
- **Don't** use Geist, a serif, or any second typeface.
- **Don't** add elevation shadows or decorative gradients; hatching and the slider fill are the only patterned fills.
- **Don't** build KPI-card dashboards or the warm editorial cream-and-serif look.
- **Don't** make the Espresso ground pure black or cool grey; it is warm brown (#1c1714).
