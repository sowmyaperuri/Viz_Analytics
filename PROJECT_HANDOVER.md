# Analytica (viz-analytics) — Project Handover Document

> **Handover Notice**: This master document is prepared for the incoming AI assistant or developer to take over full ownership and continue development of the **Analytica** visual analytics platform without context loss or reliance on previous chat history.

---

## 1. Executive Summary & Purpose

**Analytica** (package name: `viz-analytics`) is a modern, enterprise-grade, client-centric data visualization and business intelligence workspace built with **Next.js 16.1.1 (App Router)**, **React 19.2.3**, **TypeScript 5**, and **Tailwind CSS v4**.

The platform is designed to turn raw tabular data (CSV) into actionable executive dashboards in seconds. It bridges the gap between static spreadsheet reporting and complex BI platforms through:
1. **Zero-Server Client-Side Ingestion**: Instant drag-and-drop ingestion of CSV files up to 10MB parsed in-browser via PapaParse and persisted locally in IndexedDB.
2. **Automated Analytical Discovery**: Heuristic column classification (financial metrics, temporal sequences, hierarchies, categories) that automatically generates tailored visualizations without user configuration.
3. **Adaptive User Personas**: A 3-tier experience system (`beginner`, `medium`, `expert`) that dynamically simplifies or deepens UI controls, statistical rigor (CAGR, variance, volatility spread), and chart types.
4. **Interactive Dashboard Canvas**: High-performance multi-column drag-and-drop grid (`react-grid-layout`) with live resizing, cross-filtering, and hierarchical drill-down.
5. **Smart Presentation Deck ("Data Story")**: Full-screen executive presentation deck with animated chart transitions and auto-generated analytical narrative slides.
6. **AI Data Co-Pilot**: An embedded conversational assistant powered by **Google Gemini (`gemini-2.5-flash`)** that executes real actions: answering analytical queries, highlighting charts on the canvas, and proposing new charts.
7. **Executive Reporting & Export**: Document generation synthesising visual insights with executive summaries, exportable as JSON, PNG, or PDF.

---

## 2. Technical Stack & Key Dependencies

| Layer | Technology | Version | Purpose & Rationale |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router) | `16.1.1` | Modern server/client hybrid architecture with Turbopack support. |
| **UI Library** | React & React DOM | `19.2.3` | Core component rendering. |
| **Language** | TypeScript | `^5` | Strict static typing and interface verification. |
| **Styling** | Tailwind CSS & PostCSS | `^4.0` | Utility-first CSS styling using native CSS variables in `@theme`. |
| **UI Primitives** | Radix UI / Lucide React | Latest | Accessible unstyled dialogs, popovers, dropdowns, tooltips, and icons. |
| **Canvas Grid** | `react-grid-layout` | `^2.2.2` | Resizable, draggable multi-column dashboard grid. |
| **Chart Engine** | `recharts` | `^3.6.0` | Flexible SVG-based visualization engine supporting 10 chart variations. |
| **Client Storage** | `idb-keyval` | `^6.2.2` | Key-value promise wrapper over browser IndexedDB for large datasets. |
| **State Layer** | `zustand` | `^5.0.9` | Lightweight state management with selective storage middleware. |
| **AI Integration** | `@ai-sdk/google` & `ai` | `^3.0.22` / `^6.0.77` | Vercel AI SDK integration targeting `models/gemini-2.5-flash`. |
| **File Parser** | `papaparse` | `^5.5.3` | In-browser CSV file streaming and delimiter parsing. |
| **Document Export**| `jspdf` & `html-to-image`| `^4.0.0` / `^1.11.13`| Client-side canvas snapshotting and PDF generation. |

---

## 3. Architecture & Data Flow

```mermaid
graph TD
    subgraph ClientWorkspace ["Client-Side Browser Runtime"]
        CSV["CSV File Upload\n(PapaParse 5.5)"] --> DS["Dataset Store\n(IndexedDB: dataset-storage)"]
        DS --> Discovery["Chart Discovery Engine\n(chart-discovery.ts)"]
        Discovery --> Flyout["Suggested Charts Flyout\n(Framer Motion)"]
        
        Flyout --> Canvas["Dashboard Canvas Grid\n(react-grid-layout)"]
        Wizard["Dashboard Wizard\n(3-Step Flow)"] --> Canvas
        
        Canvas --> DrillDown["Hierarchical Drill-Down\n(Year -> Month -> Date)"]
        Canvas --> CrossFilter["Global Cross-Filtering\n(chart-utils.ts)"]
        
        Canvas --> Presenter["Smart Presentation Deck\n(smart-presenter.tsx)"]
        Canvas --> Reports["Report Generator\n(reports/page.tsx)"]
        
        Canvas <--> AIOverlay["AI Data Co-Pilot\n(ai-agent-overlay.tsx)"]
    end

    subgraph ServerAPIs ["Next.js Serverless Route Handlers"]
        AIOverlay --> ChatAPI["/api/chat\n(POST - Agent Engine)"]
        Canvas --> ExplainAPI["/api/explain-chart\n(POST - Insight Engine)"]
    end

    subgraph CloudServices ["External AI Services"]
        ChatAPI --> Gemini["Google Gemini\ngemini-2.5-flash"]
        ExplainAPI --> Gemini
    end
```

> **Deep-Dive Reference**: For complete sequence diagrams, state machine specifications, and storage partitioning details, consult [docs/ARCHITECTURE.md](file:///c:/Users/roope/Desktop/major%20project/project/docs/ARCHITECTURE.md).

---

## 4. Repository Structure & File Map

```text
project/
├── .env.local                    # Local environment config (GOOGLE_GENERATIVE_AI_API_KEY)
├── check-models.js               # Diagnostic script testing active Gemini models
├── debug-rgl.js / debug-rgl-v2.js# RGL export diagnostic scripts
├── financial_verify.csv          # Sample test dataset with formatted currency values
├── package.json                  # Project dependencies & build scripts
├── tsconfig.json                 # TypeScript compiler configuration (strict mode)
├── docs/                         # Extended handover technical documentation
│   ├── ARCHITECTURE.md           # System architecture, data flow & rendering mechanics
│   ├── FEATURE_INVENTORY.md      # Full feature catalog with lifecycle status
│   └── ROADMAP.md                # Phased development tickets & Gantt schedule
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── chat/route.ts          # AI Agent conversational route handler
│   │   │   └── explain-chart/route.ts # Quantitative chart explanation route handler
│   │   ├── dashboard/
│   │   │   ├── datasets/page.tsx      # CSV file upload, active dataset manager & preview
│   │   │   ├── reports/page.tsx       # Saved reports dashboard, PDF & JSON exporters
│   │   │   ├── layout.tsx             # Auth protection guard, topbar & flyout drawer
│   │   │   └── page.tsx               # Main canvas page, action bar & presenter modal
│   │   ├── login/page.tsx             # Animated authentication page (mock)
│   │   ├── register/page.tsx          # Account creation with experience level picker
│   │   ├── globals.css                # Tailwind CSS v4 @theme, design tokens & glass styles
│   │   ├── layout.tsx                 # Root layout with Inter/Outfit fonts & ThemeProvider
│   │   └── page.tsx                   # Root landing redirector (authenticated -> dashboard)
│   ├── components/
│   │   ├── ai/ai-agent-overlay.tsx    # Floating chatbot with chart proposals & highlighting
│   │   ├── dashboard/
│   │   │   ├── chart-renderer.tsx     # 10-type Recharts universal rendering component
│   │   │   ├── chart-insight-pop.tsx  # Info popover with CAGR, volatility, and anomaly stats
│   │   │   ├── create-chart-dialog.tsx# [ORPHANED] Custom chart builder dialog with live preview
│   │   │   ├── dashboard-wizard.tsx   # 3-step dashboard creation wizard
│   │   │   ├── dataset-preview.tsx    # Full tabular dataset preview modal
│   │   │   ├── filter-bar.tsx         # [ORPHANED] Persistent multi-column filter bar
│   │   │   ├── grid.tsx               # RGL canvas with drill-down & cross-filtering
│   │   │   ├── save-dialog.tsx        # Dashboard save modal
│   │   │   └── smart-presenter.tsx    # Full-screen data story presentation deck
│   │   ├── debug/data-inspector.tsx   # [ORPHANED] Column inspection debug panel
│   │   ├── layout/
│   │   │   ├── sidebar.tsx            # Navigation, saved dashboards list & delete dialog
│   │   │   ├── suggested-charts-flyout.tsx # Drag-and-drop suggested charts drawer
│   │   │   └── topbar.tsx             # Search, avatar menu & experience level switcher
│   │   └── ui/                        # Radix UI primitive wrappers
│   └── lib/
│       ├── agent-engine.ts            # Client-side agent processing & statistical grouping
│       ├── agent-store.ts             # Highlights and explanation state
│       ├── auth.ts                    # Client-side authentication store (mock session)
│       ├── chart-discovery.ts         # Heuristic column discovery and chart scoring
│       ├── chart-utils.ts             # Number normalization, aggregation, currency formatters
│       ├── dashboard-store.ts         # Saved dashboard layouts (IndexedDB)
│       ├── data.ts                    # [ORPHANED] Deprecated prototyping mock data
│       ├── dataset-store.ts           # Uploaded datasets and active ID (IndexedDB)
│       ├── export-utils.ts            # PNG, PDF, and JSON file export functions
│       ├── narrative-engine.ts        # Templated sentence generator for slides & reports
│       ├── report-store.ts            # Saved analytical reports (IndexedDB)
│       ├── templates.ts               # Predefined dashboard layout schemas
│       ├── ui-store.ts                # Sidebar collapse and flyout drawer toggle state
│       ├── user-store.ts              # Beginner / Intermediate / Expert user level state
│       └── utils.ts                   # Tailwind `cn()` class merger utility
```

---

## 5. Local Setup & Verification Guide

### 5.1 Prerequisites
* **Node.js**: v20.x or higher recommended.
* **npm**: v10.x or higher.

### 5.2 Environment Setup
Create `.env.local` in the project root:
```env
GOOGLE_GENERATIVE_AI_API_KEY=YOUR_GOOGLE_GENERATIVE_AI_API_KEY
```
*(Note: If the key is omitted, the platform automatically falls back to client-side rule-based statistical insights in `agent-engine.ts`).*

### 5.3 Essential Commands
```bash
# Install dependencies
npm install

# Run type check (verified clean: 0 errors)
npx tsc --noEmit

# Run production build (verified clean: 0 errors)
npm run build

# Start local development server
npm run dev
# -> http://localhost:3000
```

---

## 6. Current Implementation Status & Audit

### 6.1 Status Summary
* **Core Functionality**: **100% Operational** (Ingestion, Discovery, Grid Canvas, 10 Charts, Drill-Down, Cross-Filtering, Presenter, Gemini AI, Persistence).
* **Production Build State**: **Verified Clean (`npm run build` exits with code 0)**.
* **Orphaned Assets**: 4 components built but unmounted ([CreateChartDialog](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/create-chart-dialog.tsx), [FilterBar](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/filter-bar.tsx), [DataInspector](file:///c:/Users/roope/Desktop/major%20project/project/src/components/debug/data-inspector.tsx), [data.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/data.ts)).
* **Missing Routes**: 1 route link missing page ([`/dashboard/settings`](file:///c:/Users/roope/Desktop/major%20project/project/src/components/layout/sidebar.tsx#L198) in sidebar).

### 6.2 Feature Status Matrix

| Feature | Category | Current Status | Notes & Location |
| :--- | :--- | :--- | :--- |
| **CSV Upload & Ingestion** | Data Ingestion | **Operational** | [datasets/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/datasets/page.tsx). Handles up to 10MB. |
| **Automated Discovery** | Intelligence | **Operational** | [chart-discovery.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-discovery.ts). Ranks charts based on user persona. |
| **Grid Canvas Drag & Drop** | Workspace | **Operational** | [grid.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx). Dynamic client import via `ResizeObserver`. |
| **10 Chart Types** | Visualization | **Operational** | [chart-renderer.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx). Sizing safeguard applied. |
| **Hierarchical Drill-Down** | Navigation | **Operational** | [grid.tsx:180](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx#L180). Multi-level drill-down & roll-up. |
| **Global Cross-Filtering** | Interaction | **Operational** | [chart-utils.ts:164](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/chart-utils.ts#L164). Strict match against active dataset. |
| **Smart Presenter Deck** | Presentation | **Operational** | [smart-presenter.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/smart-presenter.tsx). Full-screen slides with keyboard nav. |
| **AI Data Co-Pilot** | AI Engine | **Operational** | [ai-agent-overlay.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/ai/ai-agent-overlay.tsx). Highlights canvas & proposes charts. |
| **3-Tier Experience Modes** | UX Adaptivity | **Operational** | [user-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/user-store.ts). Beginner, Intermediate, Expert modes. |
| **Custom Chart Modal** | Workspace | **Orphaned / Unwired** | [create-chart-dialog.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/create-chart-dialog.tsx). Needs button trigger on dashboard. |
| **Column Filter Bar** | Interaction | **Orphaned / Unwired** | [filter-bar.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/filter-bar.tsx). Needs mounting above canvas in grid. |
| **Settings Hub** | Configuration | **Missing Route (404)** | Link exists in [sidebar.tsx:198](file:///c:/Users/roope/Desktop/major%20project/project/src/components/layout/sidebar.tsx#L198); page file needs creation. |
| **Dynamic Report Metrics** | Reporting | **Partially Implemented** | Uses placeholder strings; needs real aggregated calculation. |
| **Authentication** | Security | **Mock Client-Side** | Passwords ignored; any email creates session. |

> **Full Catalog**: For line-by-line documentation of every feature, see [docs/FEATURE_INVENTORY.md](file:///c:/Users/roope/Desktop/major%20project/project/docs/FEATURE_INVENTORY.md).

---

## 7. Recovered Architectural Decisions & Engineering Gotchas

1. **Recharts Zero-Height Crash Prevention**:
   * *Gotcha*: Recharts throws a fatal runtime exception (`height: -1`) if rendered inside CSS grid cells before parent dimensions are computed.
   * *Fix Preserved*: Every chart in [chart-renderer.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx) is wrapped in `.flex .flex-col .h-full .w-full .min-w-0 .min-h-0` with `debounce={1}` on `ResponsiveContainer`. **Do not remove this wrapper.**
2. **React 19 & Next.js App Router Dynamic RGL Loading**:
   * *Gotcha*: `react-grid-layout` CommonJS module structure breaks Next.js server-side compilation and hydration.
   * *Fix Preserved*: Dynamically imported inside `useEffect` on component mount in [grid.tsx:267](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx#L267). **Do not convert to top-level static import.**
3. **Intentional Pie Chart Legend Omission**:
   * *Decision*: The `<Legend />` component was intentionally removed from Pie Charts ([chart-renderer.tsx:468](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/chart-renderer.tsx#L468)). Slices with many categories caused legends to wrap, crushing the chart. Recharts tooltips are used instead.
4. **Manual-Only Presentation Deck**:
   * *Decision*: Auto-play timers and progress bars were stripped from [smart-presenter.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/smart-presenter.tsx). Presenters advance slides manually via keyboard (Left/Right/Esc).
5. **Selective IndexedDB Persistence**:
   * *Decision*: [dashboard-store.ts:75](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dashboard-store.ts#L75) only persists `savedDashboards`, leaving active canvas movements transient until the user explicitly clicks "Save". This prevents ad-hoc data exploration from corrupting saved templates.

---

## 8. Prioritized Development Roadmap

### Phase 1: Production Stabilization (Status: COMPLETED)
- [x] Fixed `agent-store.ts` type definition to include `cagr`, `volatility`, and `anomalies`.
- [x] Uninstalled conflicting `@types/jspdf` to restore `jspdf` v4 built-in types.
- [x] Removed duplicate object key in `templates.ts`.
- [x] Corrected `mid` typo in `chart-discovery.ts`.
- [x] Verified 0-error `npm run build`.

### Phase 2: Feature Reconnection & Gap Closure (Immediate Milestone)
- [ ] **Ticket 2.1**: Mount `CreateChartDialog` on [dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx) with a "+ Custom Chart" button.
- [ ] **Ticket 2.2**: Mount `FilterBar` above `<ResponsiveGridLayout>` in [grid.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/components/dashboard/grid.tsx).
- [ ] **Ticket 2.3**: Create `src/app/dashboard/settings/page.tsx` with user mode settings and API key controls to eliminate the sidebar 404.
- [ ] **Ticket 2.4**: Replace placeholder strings (`"Start tracking"`, `"+12%"`) in `handleGenerateReport` with real aggregated metrics calculated from the active dataset.
- [ ] **Ticket 2.5**: Safely delete dead mock file [src/lib/data.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/data.ts).

### Phase 3: Analytical & AI Enhancements
- [ ] **Ticket 3.1**: Capture Base64 canvas thumbnail via `html-to-image` upon saving dashboard.
- [ ] **Ticket 3.2**: Wire Web Speech API speech-to-text to the microphone icon in `AIAgentOverlay`.
- [ ] **Ticket 3.3**: Add one-click CSV export for filtered datasets and report tables.

### Phase 4: Production Hardening
- [ ] **Ticket 4.1**: Integrate verified backend authentication (Supabase / NextAuth).
- [ ] **Ticket 4.2**: Implement cloud database synchronization for cross-device persistence.
- [ ] **Ticket 4.3**: Add Vitest unit test suite for aggregation utilities in `chart-utils.ts`.

> **Roadmap Tickets**: For complete implementation code snippets, acceptance criteria, and Gantt schedule, see [docs/ROADMAP.md](file:///c:/Users/roope/Desktop/major%20project/project/docs/ROADMAP.md).

---

## 9. Instructions for the Next AI Assistant

> **MANDATORY INSTRUCTIONS FOR THE NEXT AI AGENT**:
> Follow these strict directives when continuing work on this repository:

1. **Do Not Rewrite Working Systems**:
   * The core dashboard grid, chart discovery engine, AI co-pilot, and drill-down architecture are **fully functional and verified**. Do not attempt to replace `react-grid-layout` with another grid library, or rewrite `chart-renderer.tsx`.
2. **Preserve Dynamic Imports**:
   * Do not convert `import("react-grid-layout")` in `grid.tsx` into a static top-level ES module import. Doing so will cause SSR breakages with Next.js Turbopack.
3. **Maintain Recharts Flex Wrappers**:
   * Always keep the `.min-h-0 .min-w-0` wrapper structure around `ResponsiveContainer` to prevent Recharts from throwing `-1px` height crashes.
4. **Follow the Established State Architecture**:
   * Use `idb-keyval` via Zustand's `createJSONStorage` when creating new persistent stores for heavy user data.
   * Keep UI transient state (like drawers and highlighted widgets) in memory or in LocalStorage.
5. **Avoid Fabricating Unimplemented Features**:
   * The project does not currently have a cloud database or real password verification. Respect the distinction between client-side IndexedDB persistence and planned backend systems.
6. **Execute Build Verification Frequently**:
   * Before completing any turn, always run:
     ```bash
     npx tsc --noEmit
     npm run build
     ```
   * Ensure that the zero-error build status achieved during this handover is strictly maintained.

---

## 10. Recommended Immediate Next Task

Proceed immediately with **Phase 2, Ticket 2.1**:

> **Task Description**: Connect the orphaned `CreateChartDialog` component to the dashboard action bar.
> 
> **Target File**: [src/app/dashboard/page.tsx](file:///c:/Users/roope/Desktop/major%20project/project/src/app/dashboard/page.tsx)
> 
> **Actions**:
> 1. Import `CreateChartDialog` from `@/components/dashboard/create-chart-dialog`.
> 2. Add state: `const [createChartOpen, setCreateChartOpen] = useState(false);`.
> 3. Add a `<Button variant="outline" size="sm" onClick={() => setCreateChartOpen(true)} disabled={!activeDataset}>+ Custom Chart</Button>` button adjacent to the "New Dashboard" button.
> 4. Mount `<CreateChartDialog open={createChartOpen} onOpenChange={setCreateChartOpen} />` at the bottom of the JSX return.
> 5. Verify the dialog opens, allows X/Y column selection, displays live preview, and places the new widget onto `currentLayout`.
