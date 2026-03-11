# Fleet Impact Twin — Rolls-Royce Aerospace Prototype

A clickable prototype demonstrating how software changes to engine control and health-monitoring logic can be translated into quantified, fleet-wide impact predictions on **Engine Time in the Air (ETIA)**, unscheduled removals, shop-visit intervals, and AOG risk.

## Quick Start (Local)

```bash
npm install
npx vercel dev
```

Open **http://localhost:3000** in your browser.

## Deploy to Vercel

```bash
# Option 1: Via CLI
npx vercel

# Option 2: Via GitHub
# 1. Push this repo to GitHub
# 2. Import the repo at https://vercel.com/new
# 3. Vercel auto-detects the Vite framework and serverless functions
# 4. Click Deploy — no configuration needed
```

The project is pre-configured with `vercel.json` for:
- **Vite** as the frontend framework (builds to `dist/`)
- **Serverless Functions** in `api/` (Node.js, CommonJS)
- **SPA rewrites** so React Router works on all paths
- **30s max duration** for the Monte Carlo simulation function

## Architecture

```
fleet-impact-twin/
├── api/                       # Vercel Serverless Functions (Node.js)
│   ├── _data/                 # JSON fixtures (shared across functions)
│   │   ├── fleet.json         # 2,000 engines, 15 configs, 3 regimes
│   │   ├── failureModes.json  # 6 failure modes with Weibull parameters
│   │   └── scenarios.json     # 3 pre-canned demo scenarios
│   ├── _simulation.js         # Monte Carlo simulation engine (shared)
│   ├── fleet.js               # GET /api/fleet
│   ├── failure-modes.js       # GET /api/failure-modes
│   ├── scenarios.js           # GET /api/scenarios
│   ├── scenarios/[id].js      # GET /api/scenarios/:id
│   ├── impact-map/[scenarioId].js  # GET /api/impact-map/:scenarioId
│   └── simulate.js            # POST /api/simulate
├── src/                       # React + Vite frontend
│   ├── App.jsx                # Layout, routing, context
│   ├── api.js                 # API client
│   └── pages/
│       ├── Dashboard.jsx         # Fleet overview
│       ├── ChangeIngest.jsx      # Scenario selection / diff paste
│       ├── ImpactMapping.jsx     # Change → subsystem → failure mode mapping
│       ├── SimulationResults.jsx # Charts, KPIs, assurance readiness
│       └── ExecutiveSummary.jsx  # One-page commercial summary
├── vercel.json                # Vercel deployment config
├── vite.config.js             # Vite build config
└── README.md
```

## Pages

| Page | Description |
|------|-------------|
| **Overview Dashboard** | Fleet KPIs: 2,000 engines, 15 configurations, 3 operating regimes, failure modes |
| **Change Ingest** | Select a demo scenario or paste a diff; view code changes and feature flags |
| **Impact Mapping** | Visual flow: change → subsystems → failure modes → configurations → fleet impact |
| **Simulation Results** | Survival curves, ETIA forecasts, regime impact bars, config heatmap, confidence intervals, assurance readiness panel, assumption cards |
| **Executive Summary** | One-page view: headline ETIA delta, commercial outcomes (revenue protected, penalties avoided, shop savings), availability impact, recommendation |

## Demo Mode

Toggle **Demo Mode** in the top bar to switch between three pre-canned scenarios:

| Scenario | Effect | Primary Outcome |
|----------|--------|-----------------|
| **A) False Positive Reduction** | EHM adaptive EGT filtering reduces false positive rate by 40% | ETIA up — fewer unnecessary removals |
| **B) Early Anomaly Detection** | ML-assisted bearing distress detection 200-400 FH earlier | AOG risk down — planned vs unplanned removals |
| **C) Hot-and-High Optimisation** | FADEC control schedule reduces peak TGT by 8-12°C | Time on wing up — reduced HPT blade creep |

## Simulation Model

- **Weibull survival curves** per failure mode, parameterised by shape (β) and scale (η)
- **Hazard rate modifiers** per operating regime (long-haul, short-haul, hot-and-high)
- **Software change effects** modelled as hazard-rate multipliers on affected failure modes
- **Monte Carlo** trials (configurable 50–1000 per engine) across all configurations and regimes
- **Confidence intervals** at 95% level using trial variance
- **Commercial model**: revenue/FH, AOG penalties, shop visit costs, removal logistics

All assumptions are made explicit via traceable **Assumption Cards** in the UI.

## Mock Data

- **2,000 engines** across 42 operators
- **15 configurations** (Trent XWB-84/97 variants with different FADEC versions)
- **3 operating regimes**: Long-Haul, Short-Haul Cycles, Hot-and-High
- **6 failure modes**: EGT sensor drift, HPT blade creep, bearing distress, FADEC oscillation, oil coking, vibration exceedance

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/fleet` | Fleet summary, configurations, operating regimes |
| GET | `/api/failure-modes` | All failure modes with Weibull parameters |
| GET | `/api/scenarios` | All demo scenarios |
| GET | `/api/scenarios/:id` | Single scenario detail |
| GET | `/api/impact-map/:scenarioId` | Change → subsystem → failure mode mapping |
| POST | `/api/simulate` | Run Monte Carlo simulation (`{ scenarioId, numTrials, horizonMonths }`) |

---

## Narrated Demo Script

### 90-Second Version

> "This is Fleet Impact Twin — a tool that quantifies how software changes to Rolls-Royce engines affect fleet-wide performance.
>
> **[Dashboard]** We're looking at a fleet of 2,000 Trent XWB engines across 15 configurations and three operating regimes — long-haul, short-haul, and hot-and-high.
>
> **[Change Ingest]** We select Scenario A: an EHM update that reduces EGT sensor false positives by 40% using adaptive filtering. You can see the actual code diff.
>
> **[Simulation Results]** We run a Monte Carlo simulation across the fleet. The results show a significant ETIA improvement — fewer false alarms means fewer unnecessary engine removals. The survival curve shifts right, and you can see which configurations benefit most in the heatmap.
>
> **[Executive Summary]** The bottom line: millions in commercial benefit from revenue protected, penalties avoided, and reduced MRO costs. The recommendation is clear — proceed with development and phased deployment."

### 3-Minute Version

> "Fleet Impact Twin translates engine software changes into quantified fleet-wide predictions.
>
> **[Dashboard]** Our fleet: 2,000 Trent XWB engines, 42 operators worldwide. We monitor 6 key failure modes — from EGT sensor drift to bearing distress — each with different risk profiles across our three operating regimes. Hot-and-high operations in the Middle East see very different failure rates than European long-haul.
>
> **[Change Ingest]** Let's analyse a real change: updating the EHM threshold logic to use adaptive filtering and sensor fusion. This replaces a static EGT threshold with a dynamic one that distinguishes genuine exceedances from sensor drift. The feature flag is `EHM_ADAPTIVE_EGT_FILTER_V2`.
>
> **[Impact Mapping]** The tool maps the change through the impact chain: software change → EHM subsystem → two failure modes affected (EGT false positives reduced 40%, vibration alerts improved 10%) → 7 of 15 configurations are in scope. The flow diagram makes the traceability clear.
>
> **[Simulation Results]** Monte Carlo simulation across 200 trials per engine. Key results: ETIA improves significantly fleet-wide. Unscheduled removals drop. The survival curve shows engines staying on wing longer. The confidence intervals are tight at 95%. In the Assurance Readiness panel, we see 4 critical test categories and 4 identified risks with mitigations. All model assumptions are traceable — Weibull parameters, independence assumptions, commercial rates.
>
> **[Executive Summary]** One-page executive view: headline ETIA delta, broken down into revenue protected, AOG penalties avoided, shop visit savings. Fleet availability improves. The recommendation: strong positive — proceed with development."

### 7-Minute Version

> "Fleet Impact Twin is a digital twin for fleet-wide software change impact analysis. Let me walk you through the complete workflow.
>
> **[Dashboard — 1 min]** We start with our fleet overview. 2,000 Trent XWB engines operated by 42 airlines worldwide. The fleet spans 15 distinct configurations — different FADEC versions, software builds, and applied service bulletins. This matters because a software change doesn't affect all engines equally.
>
> We track three operating regimes. Long-haul: moderate thermal stress, low cycles. Short-haul: high cyclic loading, frequent transients. Hot-and-high: extreme thermal severity, accelerated degradation. Each regime has different failure mode hazard rates.
>
> The 6 monitored failure modes range from EGT sensor drift false positives — high frequency but moderate cost — to bearing distress — lower frequency but 40% AOG risk and $320K shop visits. Each has calibrated Weibull survival parameters.
>
> **[Change Ingest — 1.5 min]** Now let's ingest a software change. We have three demo scenarios. Let me select Scenario A: an update to the Engine Health Monitoring system's EGT threshold logic.
>
> The code diff shows the change: replacing a static EGT threshold comparison with an adaptive filtering pipeline that includes sensor drift scoring. If the drift score exceeds 0.85, we flag it as a sensor issue rather than a genuine EGT exceedance. This is a targeted change to reduce false positive removal actions.
>
> The feature flag is `EHM_ADAPTIVE_EGT_FILTER_V2` and it would be tracked under service bulletin SB-72-0410. The expected outcome is ETIA improvement through reduced unnecessary removals.
>
> I click 'Run Fleet Impact Simulation' — this executes a Monte Carlo simulation.
>
> **[Impact Mapping — 1 min]** Before the results, let's understand the impact chain. The flow diagram shows: Software Change → EHM subsystem → 2 failure modes affected. FM-001 (EGT Sensor Drift) gets a 0.60x hazard rate multiplier — that's a 40% reduction. FM-006 (Vibration Monitoring) gets a minor 10% improvement from the shared filtering pipeline.
>
> 7 of 15 configurations are in scope — these are the ones with compatible FADEC versions. The remaining 8 are unaffected. You can see exactly which configurations will receive the update and their engine counts.
>
> **[Simulation Results — 2 min]** Now the Monte Carlo results. The simulation ran 200 trials per engine across all 2,000 engines — that's 400,000 simulated engine-years.
>
> The headline KPIs: ETIA delta with 95% confidence intervals, unscheduled removal reduction, shop visit interval extension, and AOG risk change. All positive.
>
> The survival curve chart shows the shift — the green post-change curve sits above the red baseline, meaning engines survive longer before their first failure event. The gap is most visible in the 2,000-5,000 flight hour range.
>
> The ETIA monthly forecast shows sustained improvement over 12 months, with the baseline slightly degrading over time while the post-change line holds.
>
> The operating regime breakdown is important: long-haul sees moderate improvement, short-haul sees the most benefit (highest false positive rate), and hot-and-high also benefits.
>
> The configuration heatmap shows which configs gain the most ETIA hours. Impacted configs show green with positive deltas; unaffected configs are grey.
>
> The Assurance Readiness panel identifies 6 recommended test categories — EHM Integration Test, Sensor Fusion Validation, Alert Logic Regression, and more. Each has a scope and priority. The top 4 risks are identified with specific mitigations — including phased rollout, historical validation, and regression testing. The certification notes flag the EASA Part 21 requirements.
>
> All 8 model assumptions are documented as traceable cards. Each shows its impact level and sensitivity — so stakeholders know exactly where the model is conservative and where it could be refined.
>
> **[Executive Summary — 1.5 min]** The one-page executive summary ties everything to commercial outcomes. The headline ETIA delta is front and centre. Below, we break down the total commercial benefit: revenue protected from additional flight hours, AOG penalties avoided, shop visit savings from extended intervals, and removal cost savings.
>
> Fleet availability improves from the baseline. The ETIA confidence range shows the best estimate with the 95% interval visualised.
>
> The key parameters section documents all the inputs: fleet size, configurations, simulation horizon, trial count, and commercial rates. The recommendation is clearly stated based on the total benefit threshold.
>
> This is a tool that gives engineering and commercial leadership a shared, quantified view of software change impact — grounded in physics-based models, transparent assumptions, and traceable analysis."

---

## Rolls-Royce Terminology Used

| Term | Meaning |
|------|---------|
| **ETIA** | Engine Time in the Air — total flight hours |
| **Time on Wing** | Duration an engine remains installed before shop visit |
| **FADEC** | Full Authority Digital Engine Control |
| **EHM** | Engine Health Monitoring |
| **MRO** | Maintenance, Repair, and Overhaul |
| **AOG** | Aircraft on Ground — an aircraft unable to fly |
| **Unscheduled Removal** | Engine removed before planned maintenance due to a fault |
| **Shop Visit** | Engine sent to MRO facility for overhaul |
| **TGT/EGT** | Turbine/Exhaust Gas Temperature |
| **HPT** | High-Pressure Turbine |
| **Service Bulletin** | Manufacturer-issued modification instruction |
| **Configuration Variant** | Specific combination of hardware and software |
| **LCF** | Low-Cycle Fatigue |

---

*Fleet Impact Twin v0.1.0 — Prototype with mocked data*
