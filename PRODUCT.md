# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Two audiences, weighted equally:

- **HR partners, founders and team leaders** about to scale a team up (hiring round, hypergrowth) or down (layoff, hiring freeze). They need a case they can bring to leadership that headcount is not output.
- **Hiring managers and recruiters** looking at the author's (K. Lechner) work during her job search. The tool has to show rigorous, original thinking and craft, not only work as a calculator.

## Product Purpose

An agent-based simulator that shows what hiring sprees, layoffs and turnover really do to a team's output over time. Success: a visitor leaves with a **shareable argument**: a headline sentence and a chart they can take into a leadership or budget conversation ("after the layoff you have 24% fewer people but 43% less output").

## Positioning

Not a headcount planner or spreadsheet. It simulates people and teams month by month (ramp-up, Tuckman stages, team splits and merges, communication overhead, knowledge loss, survivor morale), runs many times, and shows the gap between the headcount leaders expect and the output they actually get, with a likely range.

## Operating Context

- Opened from a shared link (URL holds every setting), often on a phone, then explored on a laptop.
- Visitors try a scenario first, then adjust their own team size and plans.
- The result is quoted or screenshotted into slides, emails and meetings.

## Capabilities and Constraints

- Static site (TypeScript + Vite), hosted on GitHub Pages; no backend. Deployed with `npm run deploy`.
- Six scenarios (Steady growth, Hypergrowth, Grow with juniors only, Hire fast then cut, 20% layoff, Hiring freeze); main controls plus about 18 advanced assumptions; shareable links.
- Results are stochastic: shown as a typical line plus likely range (8 of 10 runs).
- A tool to start a conversation, not a forecast; this disclaimer stays.
- Feedback form exists but is hidden until a Google Form is connected.
- Undecided: output-per-salary view (`seniorCost` exists but nothing shows it); comparing two plans side by side; image or summary export.

## Brand Commitments

- Name: **Team Scaling**. Repo: `catherinn/teams-scaling-agent-based-model`.
- Voice: plain language for HR and leaders, no model jargon; honest about uncertainty.
- Licence: new work all rights reserved (public for showcase); the original 2023 NetLogo model stays CC BY-NC-SA.
- Based on the NetLogo model "Product Team Scaling" by K. Lechner (2023); credit stays.

## Evidence on Hand

Research cited on the page, all checked against publisher or index records on 2026-11-20:

- Tuckman (1965), Psychological Bulletin 63(6).
- Brooks (1975), *The Mythical Man-Month*.
- Ricardo (1817), *On the Principles of Political Economy and Taxation*.
- Hackman (2002), *Leading Teams*, Harvard Business School Press.
- Huckman, Staats & Upton (2009), Management Science 55(1), 85–100.
- Ton & Huckman (2008), Organization Science 19(1), 56–68.
- Hausknecht & Trevor (2011), Journal of Management 37(1), 352–388.
- Brockner (1988), Research in Organizational Behavior 10, 213–255 (checked via citing sources; no full text found).

No testimonials, user numbers, customers or case studies exist; do not invent any.

## Product Principles

1. The gap is the message: headcount versus real output must be the clearest thing on every result.
2. Every result must be quotable in one sentence by someone who did not build the model.
3. Honest uncertainty: show ranges and the "not a forecast" framing; never overstate precision.
4. Plain words over model terms; depth is available, never required.
5. Works from a phone link as well as on a laptop.

## Accessibility & Inclusion

Keyboard-operable controls and help, text alternatives for the chart and team view, and stage information that does not rely on colour alone.
