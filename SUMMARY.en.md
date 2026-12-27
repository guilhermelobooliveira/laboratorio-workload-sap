# SAP workload lab — conceptual ST03N-inspired demo

An offline, local-only portfolio demonstration for exploring synthetic SAP-style workload samples. It is conceptually inspired by workload-analysis questions associated with ST03N; it does not reproduce SAP software, its internal calculations, or official UI.

## Run

Open `index.html` in a modern browser. No server, network access, SAP connection, dependencies, telemetry, or external data are used. All filtering and calculations run locally in the browser.

Run automated tests with Node.js 18+: `node --test` (no third-party packages).

## Features

- Synthetic dataset, with fictional lab environment names.
- Local environment and text filters; execution-count ranking.
- Execution-weighted average response time: `sum(avgResponseMs × executions) / sum(executions)`.
- Sample classification and illustrative response-component breakdown.
- Hypotheses are explicitly separated from proven diagnosis.
- Responsive, keyboard-accessible interface and automated edge-case tests.

## Disclosure and limitations

This is a demonstrative project created with AI assistance. Every dataset row and environment label is fictional; none represents a customer, real system, incident, measurement, or additional professional experience. It has no SAP integration. Simplified component fields and configurable thresholds are pedagogical, not official SAP semantics or SLAs. A weighted mean can hide tails and spikes, and an observed association does not establish cause. Never use these sample values for operational decisions or real-system comparison.

See `README.md` for the Portuguese documentation, formula details, file map, and further limitations.
