# Analytica Platform Prioritized Development Roadmap

This document establishes the milestone-by-milestone development plan for the incoming AI assistant or developer, prioritizing immediate stability, feature reconnection, analytical enhancement, and production readiness.

---

## Milestone Overview

```mermaid
gantt
    title Analytica Development Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1 (Completed)
    TypeScript Build Fixes           :done, p1_1, 2026-10-14, 1d
    Package Cleanup                  :done, p1_2, 2026-10-14, 1d
    Verify Production Build          :done, p1_3, 2026-10-14, 1d
    section Phase 2 (Immediate)
    Mount CreateChartDialog          :active, p2_1, 2026-10-15, 1d
    Mount FilterBar Component        :p2_2, after p2_1, 1d
    Create /dashboard/settings Page  :p2_3, after p2_2, 1d
    Dynamic Report Aggregations      :p2_4, after p2_3, 1d
    Clean Dead Code (data.ts)        :p2_5, after p2_4, 1d
    section Phase 3 (Enhanced)
    Dashboard Canvas Thumbnail Gen   :p3_1, 2026-10-18, 2d
    Voice Ingestion (Web Speech API) :p3_2, after p3_1, 2d
    CSV Table Export                 :p3_3, after p3_2, 1d
    section Phase 4 (Production)
    Production Authentication        :p4_1, 2026-10-23, 4d
    Cloud Database Synchronization   :p4_2, after p4_1, 4d
    Automated Test Suite             :p4_3, after p4_2, 3d
```

---

## Phase 1: Production Stabilization (Status: COMPLETED)

* [x] **Task 1.1**: Reconcile `AgentStore.chartExplanations` with `ChartExplanationResult` in [src/lib/agent-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/agent-store.ts).
* [x] **Task 1.2**: Remove outdated `@types/jspdf: ^1.3.3` to allow `jspdf: ^4.0.0` built-in definitions to take effect.
* [x] **Task 1.3**: Remove duplicate `title` property in [src/lib/templates.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/templates.ts).
* [x] **Task 1.4**: Fix typo `m4id` -> `mid` in [src/lib/chart-discovery.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts).
* [x] **Task 1.5**: Execute `npm run build` and verify clean 0-error exit code.

---

## Phase 2: Feature Reconnection & Gap Closure (Immediate Priority)

### Ticket 2.1: Mount `CreateChartDialog` on Dashboard Canvas
* **Goal**: Provide a button on the dashboard action bar to open the custom chart creation modal.
* **Implementation Steps**:
  1. In [src/app/dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx), add state: `const [customChartOpen, setCustomChartOpen] = useState(false);`.
  2. Import `CreateChartDialog` from `@/components/dashboard/create-chart-dialog`.
  3. Render `<Button variant="outline" size="sm" onClick={() => setCustomChartOpen(true)} disabled={!activeDataset}>+ Custom Chart</Button>` in the top action button group.
  4. Mount `<CreateChartDialog open={customChartOpen} onOpenChange={setCustomChartOpen} />` at the bottom of the component.
* **Acceptance Criteria**: Clicking "+ Custom Chart" opens the builder modal, displays the active dataset's columns, generates a live preview, and adds the widget to `currentLayout` upon clicking "Add to Dashboard".

### Ticket 2.2: Mount `FilterBar` Above the Dashboard Canvas
* **Goal**: Give users an explicit, persistent multi-column filter bar directly above the dashboard widgets.
* **Implementation Steps**:
  1. In [src/components/dashboard/grid.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx), import `FilterBar` from `@/components/dashboard/filter-bar`.
  2. Render `<FilterBar columns={activeDataset.columns} data={activeDataset.data} activeFilters={activeFilters} onFilterChange={handleFilterChange} />` directly above `DynamicGridContent`.
* **Acceptance Criteria**: The filter bar displays badges for active filters; clicking dropdowns allows multi-selecting values; changing filters recalculates `filteredDataset` and updates all visible charts.

### Ticket 2.3: Implement `/dashboard/settings` Page
* **Goal**: Eliminate the runtime 404 when clicking "Settings" in the sidebar.
* **Implementation Steps**:
  1. Create `src/app/dashboard/settings/page.tsx`.
  2. Render cards for:
     * **User Persona Mode**: Radio selector (`beginner`, `medium`, `expert`) bound to `useUserStore`.
     * **Theme Configuration**: Theme switcher bound to `useTheme`.
     * **Gemini API Configuration**: Secure input to store custom Google Generative AI API key in `localStorage` for client-side API overrides.
     * **Workspace Data Management**: "Clear All Saved Dashboards" and "Clear Uploaded Datasets" buttons using `idb-keyval.clear()`.
* **Acceptance Criteria**: Navigating to `/dashboard/settings` loads cleanly with no 404s; changing user level updates the global badge and experience mode.

### Ticket 2.4: Real Dynamic KPI Calculations in Report Generator
* **Goal**: Replace hardcoded placeholder strings in generated reports with real statistical aggregations.
* **Implementation Steps**:
  1. In [src/app/dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx#L48-L97) (`handleGenerateReport`), iterate through `currentLayout` widgets.
  2. For Metric and KPI widgets, calculate actual totals via `parseNumericValue`.
  3. For Time-series charts, calculate growth percentage delta: `((last - first) / first) * 100`.
  4. Generate dynamic observation bullet points reflecting dataset dimensions (e.g. "North America represents 42.1% of total sales").
* **Acceptance Criteria**: Viewing generated reports in `/dashboard/reports` displays accurate financial totals, genuine percentage trends, and contextual observations.

### Ticket 2.5: Safe Removal of Deprecated Mock Assets
* **Goal**: Eliminate dead code.
* **Implementation Steps**:
  1. Verify zero imports of `@/lib/data`.
  2. Safely delete [src/lib/data.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/data.ts).
* **Acceptance Criteria**: Zero dead files; zero broken imports.

---

## Phase 3: Analytical & AI Enhancements (Medium Priority)

* [ ] **Ticket 3.1: Canvas Thumbnail Generation**:
  * In [src/app/dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx#L161), call `toPng(document.getElementById("dashboard-export-container"))` during `handleSaveDashboard`.
  * Store the base64 string in `newDashboard.thumbnail`.
  * Display the thumbnail on sidebar hover and on saved dashboard list cards.
* [ ] **Ticket 3.2: Voice Input Ingestion**:
  * In [src/components/ai/ai-agent-overlay.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/ai/ai-agent-overlay.tsx#L252), wire a `useSpeechRecognition` hook to `<Mic />`.
  * Populate `inputValue` with transcribed speech on speech termination.
* [ ] **Ticket 3.3: One-Click CSV Export**:
  * Provide an export button on `DatasetPreview` and `ReportsPage` to download filtered subsets as `.csv`.

---

## Phase 4: Production Hardening & Multi-Tenant Deployment (Future)

* [ ] **Ticket 4.1: Production Authentication**:
  * Replace mock authentication in [src/lib/auth.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/auth.ts) with Supabase Auth or NextAuth.js.
  * Enforce password hashing and route middleware guards.
* [ ] **Ticket 4.2: Cloud Database Synchronization**:
  * Migrate from local IndexedDB to cloud PostgreSQL (e.g. Supabase, Prisma) for multi-device dashboard synchronization.
* [ ] **Ticket 4.3: Automated Test Suite**:
  * Implement Vitest unit tests for numeric normalization in `chart-utils.ts`.
  * Implement Playwright end-to-end tests for CSV upload, widget drag-and-drop, and PDF generation.
