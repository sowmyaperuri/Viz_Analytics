# Analytica Platform Feature Inventory & Catalog

This catalog documents all features, prototypes, planned improvements, orphaned components, and architectural decisions across the Analytica platform, strictly categorized by current lifecycle status.

---

## 1. Implemented & Operational Features

### 1.1 In-Browser Multi-Format CSV Dataset Ingestion
* **Description & Purpose**: Enables instant client-side ingestion of CSV datasets up to 10MB using PapaParse. Automatically detects headers, calculates row/column counts, and persists data in IndexedDB.
* **Source**: Confirmed Historical Plan — Initial Commit [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/datasets/page.tsx).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/app/dashboard/datasets/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/datasets/page.tsx), [src/lib/dataset-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dataset-store.ts).
* **Dependencies**: `papaparse` (5.5.3), `idb-keyval` (6.2.2).
* **Complexity & Priority**: Low Complexity | High Priority.

### 1.2 Automated Heuristic Chart Discovery
* **Description & Purpose**: Classifies column types into metrics, temporal sequences, and categorical dimensions. Discovers key financial indicators (revenue, profit, cost) and synthesizes recommended charts with ranked scores.
* **Source**: Confirmed Historical Plan — [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts), enhanced in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/lib/chart-discovery.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts), [src/lib/chart-utils.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-utils.ts).
* **Dependencies**: `lodash` (4.17.21).
* **Complexity & Priority**: Medium Complexity | High Priority.

### 1.3 Freeform Responsive Grid Canvas
* **Description & Purpose**: Multi-breakpoint responsive grid allowing drag-and-drop widget repositioning, resize handles, and delete actions.
* **Source**: Confirmed Historical Plan — [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/components/dashboard/grid.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx), [src/lib/dashboard-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dashboard-store.ts).
* **Dependencies**: `react-grid-layout` (2.2.2).
* **Complexity & Priority**: High Complexity | High Priority.

### 1.4 10-Type Visualization Engine
* **Description & Purpose**: Universal Recharts wrapper rendering Metric, KPI Header (with % trend delta), Bar, Stacked Bar, Area, Line, Composed Dual-Axis, Scatter, Radar, and Pie charts.
* **Source**: Confirmed Historical Plan — [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx), [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/components/dashboard/chart-renderer.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx), [src/lib/chart-utils.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-utils.ts).
* **Dependencies**: `recharts` (3.6.0).
* **Complexity & Priority**: Medium Complexity | High Priority.

### 1.5 Domain Dashboard Templates
* **Description & Purpose**: Automated creation of standard business layouts: Executive Command, Marketing ROI Master, Sales Leaderboard, Inventory & Growth (Product Pulse), and Financial Overview.
* **Source**: Confirmed Historical Plan — [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/templates.ts).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/lib/templates.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/templates.ts).
* **Dependencies**: None.
* **Complexity & Priority**: Low Complexity | Medium Priority.

### 1.6 Interactive Hierarchical Drill-Down & Roll-Up
* **Description & Purpose**: In-place chart drill-down through predefined column hierarchies (e.g. Year -> Quarter -> Month -> Date; Region -> State -> City). Features level tags and roll-up breadcrumb button.
* **Source**: Confirmed Historical Plan — Added in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx#L180-L198).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/components/dashboard/grid.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx), [src/lib/chart-discovery.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts).
* **Dependencies**: None.
* **Complexity & Priority**: High Complexity | High Priority.

### 1.7 Global Cross-Filtering
* **Description & Purpose**: Clicking a data point (bar, pie slice, line point) filters all other visualizations on the canvas.
* **Source**: Confirmed Historical Plan — [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-utils.ts#L164-L199).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/components/dashboard/grid.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx), [src/lib/chart-utils.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-utils.ts).
* **Dependencies**: None.
* **Complexity & Priority**: Medium Complexity | High Priority.

### 1.8 Smart Presentation Deck ("Data Story")
* **Description & Purpose**: Full-screen presentation mode cycling through active charts paired with dynamic narrative insights. Includes keyboard navigation (Left/Right/Escape).
* **Source**: Confirmed Historical Plan — Added in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/smart-presenter.tsx).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/components/dashboard/smart-presenter.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/smart-presenter.tsx), [src/lib/narrative-engine.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/narrative-engine.ts).
* **Dependencies**: `framer-motion` (12.24.7).
* **Complexity & Priority**: Medium Complexity | High Priority.

### 1.9 Google Gemini AI Data Co-Pilot Overlay
* **Description & Purpose**: Persistent conversational agent supporting natural language dataset querying, chart proposal cards with 1-click addition, and visual widget highlighting on the canvas.
* **Source**: Confirmed Historical Plan — Added in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/ai/ai-agent-overlay.tsx).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/components/ai/ai-agent-overlay.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/ai/ai-agent-overlay.tsx), [src/app/api/chat/route.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/app/api/chat/route.ts), [src/lib/agent-engine.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/agent-engine.ts).
* **Dependencies**: `@ai-sdk/google` (3.0.22), `ai` (6.0.77).
* **Complexity & Priority**: High Complexity | High Priority.

### 1.10 Adaptive Persona System (Beginner / Intermediate / Expert)
* **Description & Purpose**: Adapts UI complexity, discovery algorithms, and analytical depth to user experience level. Expert mode unlocks Scatter correlation, Dual Variance composed charts, Radar spreads, CAGR metrics, volatility spreads, and anomaly flags.
* **Source**: Confirmed Historical Plan — Added in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/user-store.ts).
* **Current Status**: **Implemented & Operational**.
* **Files**: [src/lib/user-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/user-store.ts), [src/components/layout/topbar.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/layout/topbar.tsx), [src/components/dashboard/chart-insight-pop.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-insight-pop.tsx).
* **Dependencies**: None.
* **Complexity & Priority**: High Complexity | High Priority.

---

## 2. Partially Implemented & Orphaned Features

### 2.1 Custom Chart Creator Dialog (`CreateChartDialog`)
* **Description & Purpose**: Dialog allowing users to build a chart from scratch with custom axes, title, visualization type, and live preview.
* **Source**: Confirmed Historical Plan — Added in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/create-chart-dialog.tsx).
* **Current Status**: **Orphaned / Unwired**. Component is completely built, but no trigger button exists in `dashboard/page.tsx`.
* **Files**: [src/components/dashboard/create-chart-dialog.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/create-chart-dialog.tsx).
* **Blocker**: Needs state `[dialogOpen, setDialogOpen]` and button in [dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx).
* **Complexity & Priority**: Very Low Complexity | High Priority.

### 2.2 Explicit Multi-Column Filter Bar (`FilterBar`)
* **Description & Purpose**: Dropdown filter bar rendering popovers with multi-select checkboxes for all categorical dataset columns with badge summaries and reset controls.
* **Source**: Confirmed Historical Plan — Initial Commit [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/filter-bar.tsx).
* **Current Status**: **Orphaned / Unwired**. Fully written component, but never imported in `grid.tsx` or `page.tsx`.
* **Files**: [src/components/dashboard/filter-bar.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/filter-bar.tsx).
* **Blocker**: Needs to be mounted above `<ResponsiveGridLayout>` in `grid.tsx`.
* **Complexity & Priority**: Low Complexity | High Priority.

### 2.3 Executive Report Generator
* **Description & Purpose**: Compiles executive summaries, observations, and recommendations from active canvas charts.
* **Source**: Confirmed Historical Plan — Added in [`9520d81`](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/reports/page.tsx).
* **Current Status**: **Partially Implemented**. Report UI, JSON download, and persistence are operational. However, generated KPIs use placeholder strings (`"Start tracking"`, `"+12%"`).
* **Files**: [src/app/dashboard/page.tsx:48-97](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx#L48-L97), [src/app/dashboard/reports/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/reports/page.tsx).
* **Blocker**: Needs dynamic aggregation logic to compute real sums and percentage deltas from the active dataset.
* **Complexity & Priority**: Low Complexity | High Priority.

### 2.4 In-App Data Inspector Debugger (`DataInspector`)
* **Description & Purpose**: Diagnostics component displaying column types, headers, and first 3 raw rows of active dataset.
* **Source**: Confirmed Historical Plan — Initial Commit [`442a095`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/debug/data-inspector.tsx).
* **Current Status**: **Orphaned**. Functional diagnostic tool, not mounted in any production view.
* **Files**: [src/components/debug/data-inspector.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/debug/data-inspector.tsx).
* **Complexity & Priority**: Low Complexity | Low Priority.

---

## 3. Planned Future Features (Not Yet Implemented)

### 3.1 Dashboard Base64 Thumbnail Snapshotting
* **Description & Purpose**: Capture base64 thumbnail of the canvas on save and store it in `SavedDashboard.thumbnail`.
* **Source**: Confirmed Historical Plan — Comment in [src/lib/dashboard-store.ts:14](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dashboard-store.ts#L14).
* **Current Status**: **Planned / Unimplemented**.
* **Files**: [src/lib/dashboard-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dashboard-store.ts), [src/app/dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx).
* **Complexity & Priority**: Low Complexity | Medium Priority.

### 3.2 Voice Command Ingestion for Data Co-Pilot
* **Description & Purpose**: Integrate browser speech recognition into the chat microphone icon for voice-driven querying.
* **Source**: Confirmed Historical Plan — UI element in [src/components/ai/ai-agent-overlay.tsx:252](file:///c:/Users/roope/Desktop/major%20project/project/src/components/ai/ai-agent-overlay.tsx#L252).
* **Current Status**: **Planned / Unimplemented**.
* **Files**: [src/components/ai/ai-agent-overlay.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/ai/ai-agent-overlay.tsx).
* **Complexity & Priority**: Low Complexity | Low Priority.

### 3.3 Dashboard Settings Page (`/dashboard/settings`)
* **Description & Purpose**: Centralized hub for theme selection, API key management, and data clear controls.
* **Source**: Confirmed Historical Plan — Link in [src/components/layout/sidebar.tsx:198](file:///c:/Users/roope/Desktop/major%20project/project/src/components/layout/sidebar.tsx#L198).
* **Current Status**: **Planned / Incomplete (Causes 404)**.
* **Files**: Needs creation of `src/app/dashboard/settings/page.tsx`.
* **Complexity & Priority**: Low Complexity | High Priority.

### 3.4 Production User Authentication Backend
* **Description & Purpose**: Migrate from mock client-side auth to verified authentication with hashed passwords.
* **Source**: Confirmed Historical Plan — Comment in [src/lib/auth.ts:28](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/auth.ts#L28).
* **Current Status**: **Planned / Stalled**.
* **Files**: [src/lib/auth.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/auth.ts).
* **Complexity & Priority**: High Complexity | Medium Priority (High for production multi-tenant).

---

## 4. Fixed Technical Issues (Resolved During Handover Preparation)

| Item | Prior Status | Resolution Applied | Verification |
| :--- | :--- | :--- | :--- |
| **`AgentStore` Type Mismatch** | Build failure (TS2339) | Added `ChartExplanation` interface with `cagr`, `volatility`, `anomalies` to [agent-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/agent-store.ts). | `npx tsc --noEmit` passed. |
| **`jspdf` Version vs Type Conflict** | Build failure (TS2551) | Uninstalled `@types/jspdf: ^1.3.3` so TypeScript uses `jspdf` v4 built-in definitions. | `npm run build` passed. |
| **Duplicate Object Key in `templates.ts`** | Compiler error (TS1117) | Deleted duplicate line 61 in [templates.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/templates.ts). | Turbopack build passed. |
| **`chart-discovery.ts` Typo** | Syntax/Reference bug | Fixed typo `m4id` -> `mid` on line 138. | Discovery engine verified. |

---

## 5. Abandoned or Rejected Concepts

| Concept | Status | Recovery Evidence | Reason |
| :--- | :--- | :--- | :--- |
| **Auto-Play Presentation Slides** | **Rejected** | Code comments in [smart-presenter.tsx:83, 127, 134](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/smart-presenter.tsx#L83) | User requested manual navigation only; auto-play conflicted with spoken presentations. |
| **Pie Chart Legend** | **Rejected** | Code comment in [chart-renderer.tsx:468](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx#L468) | Large category counts overflowed card bounds; tooltips used instead. |
| **Profitability Combo Chart in Discovery** | **Rejected** | Code comment in [chart-discovery.ts:171](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts#L171) | Dual-axis scaling caused visual distortions; replaced with multi-area comparisons. |
| **Live Canvas Auto-Persistence** | **Rejected** | Code comment in [dashboard-store.ts:75](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dashboard-store.ts#L75) | Auto-persisting ad-hoc movements destroyed saved dashboard configurations. |
| **Legacy Mock Campaigns (`data.ts`)** | **Abandoned** | [src/lib/data.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/data.ts) | Prototyping mock file abandoned after CSV ingestion engine was completed. |

---

## 6. Unverified Assumptions & Gaps

* **Academic Submission Scope**: Repository is named `major project`, but lacks any coursework specification, thesis brief, or rubric.
* **Cloud Database Mandate**: Unconfirmed whether the user requires cloud database synchronization (e.g. Supabase, PostgreSQL) or if IndexedDB client-side persistence fulfills project goals.
