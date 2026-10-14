# Analytica Platform Architecture & Technical Reference

This document provides a deep-dive technical reference of the architecture, data flows, state machines, component hierarchies, and visual rendering mechanics of the **Analytica** (viz-analytics) platform.

---

## 1. High-Level System Architecture

Analytica is built as a client-centric single-page analytical workspace powered by **Next.js 16.1.1 (App Router)**, **React 19.2.3**, and **TypeScript 5**. The architecture relies on client-side state engines (Zustand) and persistent browser storage (IndexedDB) for zero-latency local operations, supplemented by Next.js serverless route handlers for Google Gemini generative AI features.

```mermaid
graph TD
    subgraph Browser ["Client-Side Browser Workspace"]
        UI["React 19 User Interface\n(Tailwind CSS v4 + Radix UI)"]
        Store["Zustand State Layer\n(Datasets, Dashboards, Reports, Auth, UX)"]
        IDB[("IndexedDB via idb-keyval\n(Large Dataset & Dashboard Storage)")]
        LocalStore[("LocalStorage\n(Auth & User Experience Level)")]
        Canvas["Dashboard Grid Engine\n(react-grid-layout + Recharts 3.6)"]
        AIOverlay["Data Co-Pilot & Insight Popover\n(Framer Motion + UI Store)"]
    end

    subgraph Serverless ["Next.js Serverless Route Handlers"]
        ChatAPI["/api/chat\n(POST - Query & Proposal Engine)"]
        ExplainAPI["/api/explain-chart\n(POST - Quantitative Insight Engine)"]
    end

    subgraph External ["External AI Services"]
        Gemini["Google Generative AI\n(gemini-2.5-flash)"]
    end

    UI --> Store
    Store <--> IDB
    Store <--> LocalStore
    Store --> Canvas
    AIOverlay --> ChatAPI
    AIOverlay --> ExplainAPI
    ChatAPI --> Gemini
    ExplainAPI --> Gemini
```

---

## 2. Core Data Flow & Interaction Architecture

### 2.1 CSV Ingestion & Discovery Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant DP as datasets/page.tsx
    participant Papa as PapaParse Worker
    participant DS as dataset-store.ts
    participant CD as chart-discovery.ts
    participant DB as dashboard/page.tsx

    User->>DP: Drops CSV file (.csv <= 10MB)
    DP->>Papa: Parse CSV (header: true, skipEmpty: true)
    Papa-->>DP: Row objects & Column fields array
    DP->>DS: addDataset({ id, name, data, columns, uploadDate })
    DS->>DS: Persist in IndexedDB ('dataset-storage')
    DP->>DS: setActiveDataset(id)
    DS-->>DB: Active dataset change detected
    DB->>CD: discoverCharts(dataset, prefs, userLevel)
    CD->>CD: Classify column types (numeric, temporal, categorical)
    CD->>CD: Apply heuristic rankings & user persona filters
    CD-->>DS: setSuggestedCharts(suggestions)
    DS-->>DB: Populate sidebar flyout drawer
```

### 2.2 Hierarchical Drill-Down & Cross-Filtering Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant RGL as grid.tsx (Canvas)
    participant CR as chart-renderer.tsx
    participant CU as chart-utils.ts
    participant AS as agent-store.ts

    User->>CR: Clicks chart element (e.g., Year "2023" or Region "North")
    CR->>RGL: handleChartClick(widgetId, column, value)
    
    alt Widget Has Hierarchy (e.g. Year -> Quarter -> Month)
        RGL->>RGL: Advance widget currentDepth & update widget.xAxis
        RGL->>RGL: Re-render widget with child dimension
    end

    alt Cross-Filtering
        RGL->>RGL: Toggle activeFilters[column] = [value]
        RGL->>CU: filterData(activeDataset.data, activeFilters)
        CU-->>RGL: Return filteredDataset
        RGL->>CR: Re-render all canvas widgets with filtered data
    end
```

### 2.3 AI Co-Pilot Request & Action Dispatch Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant AI as ai-agent-overlay.tsx
    participant Engine as agent-engine.ts
    participant Route as /api/chat/route.ts
    participant Gemini as Google Generative AI
    participant Store as dashboard-store.ts
    participant AgentStore as agent-store.ts

    User->>AI: Submits query ("Show outliers in Revenue")
    AI->>Engine: processUserQuery(query, activeDataset)
    Engine->>Engine: Calculate summary stats (min, max, avg, totals)
    Engine->>Engine: Group time-series & categorical data
    Engine->>Route: POST { query, dataset: { columns, sample, summary, timeSeries } }
    Route->>Gemini: generateText(model: 'gemini-2.5-flash', prompt)
    Gemini-->>Route: JSON: { text, actionType, chartProposal }
    Route-->>Engine: Structured response
    Engine-->>AI: AgentResponse

    alt actionType == "HIGHLIGHT"
        AI->>AgentStore: setHighlightedWidgetIds([matchedIds])
        Note over AI,AgentStore: Canvas rings widgets with glowing primary border
        AI->>AgentStore: clearHighlights() after 5000ms
    else actionType == "CREATE_CHART"
        AI->>AI: Render Proposal Card in chat
        User->>AI: Clicks "Add to Dashboard"
        AI->>Store: addItemToLayout(proposedWidget)
    end
```

---

## 3. State Management Architecture

The state architecture uses 6 decoupled Zustand stores tailored for specific domains:

| Store Name | File Location | Persistence Mechanism | Storage Key | Managed State |
| :--- | :--- | :--- | :--- | :--- |
| `useDatasetStore` | [src/lib/dataset-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dataset-store.ts) | IndexedDB (`idb-keyval`) | `dataset-storage` | Uploaded datasets, `activeDatasetId`, `suggestedCharts`. |
| `useDashboardStore` | [src/lib/dashboard-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/dashboard-store.ts) | IndexedDB (`idb-keyval`) | `dashboard-storage` | `savedDashboards`, active `currentLayout` (transient in session). |
| `useReportStore` | [src/lib/report-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/report-store.ts) | IndexedDB (`idb-keyval`) | `report-storage` | Persisted `reports` with sections, KPIs, and summaries. |
| `useAuthStore` | [src/lib/auth.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/auth.ts) | LocalStorage (`zustand/persist`) | `auth-storage` | `user` object (`id`, `name`, `email`, `role`, `avatar`), `isAuthenticated`. |
| `useUserStore` | [src/lib/user-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/user-store.ts) | LocalStorage (`zustand/persist`) | `user-level-storage` | `userLevel` (`'beginner' \| 'medium' \| 'expert'`). |
| `useUIStore` | [src/lib/ui-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/ui-store.ts) | In-Memory | N/A | `isSidebarCollapsed`, `isSuggestedChartsOpen`. |
| `useAgentStore` | [src/lib/agent-store.ts](file:///c:/Users/roope/Desktop/major%20project/project/src/lib/agent-store.ts) | In-Memory | N/A | `highlightedWidgetIds`, `chartExplanations` dictionary. |

---

## 4. Visual Rendering & Grid Engine Mechanics

### 4.1 React-Grid-Layout Dynamic Import
Because `react-grid-layout` v2.2.2 uses CommonJS bundles that conflict with React 19 server-side rendering in Next.js 16 App Router, the responsive grid is loaded dynamically on component mount:
```tsx
useEffect(() => {
    setMounted(true);
    import("react-grid-layout").then((mod: any) => {
        const Responsive = mod.Responsive || mod.ResponsiveGridLayout || mod.default;
        if (Responsive) setRglModules({ Responsive });
    });
}, []);
```
A `ResizeObserver` monitors `containerRef` and dynamically updates `containerWidth` to prevent layout collapse during sidebar toggle animations.

### 4.2 Recharts Sizing Safeguard
To eliminate the known Recharts crash where `ResponsiveContainer` evaluates to `height: -1` inside CSS grid parents before measurements complete, all chart outputs are wrapped in an explicit flex container:
```tsx
<div className="flex flex-col h-full w-full min-w-0 min-h-0">
    <div className="flex-1 min-h-0 w-full h-full relative">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} debounce={1}>
            {/* Chart primitives */}
        </ResponsiveContainer>
    </div>
</div>
```

---

## 5. Security & Isolation Model

* **Client Isolation**: All CSV parsing and data operations execute directly inside the user's browser runtime. Datasets never leave the client except as aggregated metadata sent to `/api/chat` and `/api/explain-chart`.
* **Prompt Sanitization**: API route handlers only receive the first 50 rows of data combined with computed summary statistics (min/max/average), minimizing payload size and preventing large dataset leakage.
* **Storage Boundaries**: IndexedDB stores are partitioned by browser origin. Each browser session maintains an isolated analytics workspace.
