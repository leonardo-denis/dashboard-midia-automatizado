# Ipê · AI-powered paid media dashboard

[Versão em português](README.md)

All data in this project is simulated. Ipê is a fictional fintech.

![Dashboard demo: Overview, Channels, Assets and Ask the analyst](docs/demo.gif)

*Site: [https://leonardo-denis.github.io/dashboard-midia-ipe/](https://leonardo-denis.github.io/dashboard-midia-ipe/)*

*The dashboard itself is in Brazilian Portuguese.*

## What it is and who it's for

It's an acquisition dashboard for a fictional fintech, Ipê, a digital bank that uses a no-annual-fee card to drive account opening. It brings together Google, Meta and TikTok, in app and web-to-app, and answers what a growth manager needs to know on Monday: are we hitting the target, where is the problem, and what to do about it. I built it to show how I approach paid media analysis. I have in mind growth managers and directors, people who hire for that area, and fellow professionals who work in media and growth. I've worked in this field for 9 years, in fintechs and apps.

## What each tab answers

- **Overview ("Visão geral"):** how are we doing against target? Facts only, no recommendations: accounts, first deposits, revenue, spend, CAC, activation and pLTV/CAC, always with the exact distance from target.
- **Channels ("Canais"):** where is the problem and what to do? Campaigns with a decision badge, diagnosis by channel and OS, month pacing, daily trend, activation cohorts and the iOS SKAN panel.
- **Assets:** which creatives work, which have worn out, and what to produce next? Rule-based alerts, creative tests, lifespan by format, and a Google section of its own (keywords and assets).
- **About ("Sobre o projeto"):** how this was made, with glossary, rules and process.
- **Ask the analyst ("Pergunte ao analista"):** a button on every tab with 15 questions a director would ask. The answers were written at build time. It is not a live chat, and the panel says so.

## Examples of what the dashboard finds

These are findings in the simulated data, chosen to show the kind of reading the dashboard allows.

- **TikTok brings volume without quality:** it has the lowest CPI of the three channels (R$ 7.18), but only 24.9% of installs become accounts, against 42.9% on Google. The channel's pLTV/CAC closes at 0.90.
- **Google Ads counts 31% more than the MMP on iOS:** in the App · Account opening iOS campaign, the platform reports 1,891 accounts against 1,439 in the MMP.
- **CAC rose 3.6% in 30 days; half of it is Black Friday and half is saturation:** without the 4 Black Friday days, the rise would be 1.9%.
- **One keyword spends and doesn't convert:** "cartão para negativado" ("credit card for people with bad credit") cost R$ 1.6k and got 688 clicks in the last 14 days, with zero accounts opened.

## Decision rules

Each campaign's badge depends only on pLTV/CAC (180-day pLTV, predicted from the first 7 days, divided by CAC):

| pLTV/CAC | Badge |
| --- | --- |
| above 1.5 | Scale (Escalar) |
| 1.0 to 1.5 | Optimize (Otimizar) |
| below 1.0 | Pause (Pausar) |

CAC does not decide the badge. It appears as the distance from the reference for the same channel and OS (iOS against iOS, Android against Android). The creative alerts (worn out, weak, spend concentration) and the Google alerts (low label, keyword with no accounts, etc.) are also fixed rules, written in `assets/js/regras.js`.

**The AI explains; it does not decide.** The badge and the alerts come from the rules; the AI text says why and suggests the action.

## How the data was made

- **It's simulated.** A Python script (`scripts/gerar_dados.py`) generates everything with a fixed seed (20261209), so the numbers are always the same. It covers 180 days (Jun 13 to Dec 9, 2026) and 15 campaigns. No real customer data was used.
- **The simulated MMP is the source of truth.** Every business number (accounts, deposits, revenue) comes from it. Google Ads appears only where the platform reports something the MMP doesn't break out, such as cost per asset, and is always labeled as a platform source.
- **Last-click attribution.** It has a limit: discovery channels such as Meta and TikTok tend to be underestimated. Someone watches the video, searches later, and the credit goes to Google. Only an incrementality test (for example, a geo holdout) measures that effect, and the dashboard's texts say so when they recommend cutting spend on a discovery channel.
- **iOS and SKAN:** the last 3 days of iOS arrive incomplete, and the dashboard warns when that affects a number.
- Stories built in on purpose: a TikTok creative that wears out, weekends about 20% weaker, payday peaks and holidays, Black Friday, and saturation (more spend, pricier CPI).

## How I used AI

- **To build it:** the code was written with Claude Code, from the scope I wrote and the visual draft I approved. I defined what to show and the rules; it wrote the code, and I reviewed every step.
- **Generated, frozen texts, no API:** the Diagnosis, the "Explain" notes, the Recommendations and the "Ask the analyst" answers were written at build time and saved in `data/textos-ia.js`. The published page has no API key and no cost per visit.
- **Number checker:** `scripts/conferir_textos_ia.py` recomputes from the data every number a text may cite (515 today) and requires every number written in a text to be on that list. It also checks the badges and the claims made in words ("the only one above 1.0"). I tested the checker by swapping numbers on purpose, and it flagged them.

## Process

The look went through several rounds. Before the final direction I tested three directions and dropped all three. Here is the top of each:

<details>
<summary>The 3 discarded visual directions</summary>

**A. Editorial report** (serif, rules, no cards): too much like a newspaper.

![Exploration A](docs/exploracoes/exploracao-a.png)

**B. Market terminal** (black, monospace, amber): too technical.

![Exploration B](docs/exploracoes/exploracao-b.png)

**C. Ipê product** (cream, ipê flower, color bands): too casual.

![Exploration C](docs/exploracoes/exploracao-c.png)

The full pages are in `docs/exploracoes/` and open with a double click.

</details>

The approved direction has two intensities: the Overview is a "control room" (dense, with gauges and color), and Channels and Assets are a "workbench" (calm, readable tables, color only for alerts and decisions). It was inspired by references from financial dashboards.

## How to open it on your computer

Double-click `index.html`. No server, install or internet is needed (the font and ECharts are in the folder).

To regenerate the data you need Python 3, then run:

```bash
python3 scripts/gerar_dados.py
python3 scripts/conferir_dados.py
```

The first writes `data/dados.js`; the second checks that the levels (ad, ad group, campaign, channel) add up correctly. To check the AI texts: `python3 scripts/conferir_textos_ia.py`.

## Who made it

Leonardo Denis, senior Growth/Performance manager. [LinkedIn](https://www.linkedin.com/in/leonardodenis-growth-performance/)
