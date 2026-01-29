# Job Board Application - Component Architecture

> **Comprehensive guide to the component hierarchy, state management, and data flow in the JobFlow application**

---

## Table of Contents

1. [Application Overview](#application-overview)
2. [Component Hierarchy](#component-hierarchy)
3. [State Management Patterns](#state-management-patterns)
4. [Component Groups by State/Context](#component-groups-by-statecontext)
5. [Data Flow](#data-flow)
6. [Component Details](#component-details)

---

## Application Overview

JobFlow is a Next.js 16 job board application built with:

- **Framework**: Next.js 16 with App Router
- **Rendering**: Server Components (default) + Client Components (where needed)
- **Styling**: Tailwind CSS v4
- **State Management**: URL-based state (search params)
- **Data Fetching**: Server-side API calls

### Architecture Philosophy

- **Server-First**: Most components are Server Components for optimal performance
- **URL as State**: Filter and search state stored in URL parameters for shareability
- **Minimal Client JS**: Only interactive components use `"use client"`

---

## Component Hierarchy

```
RootLayout (app/layout.tsx)
├── Navbar (Server Component)
└── Page Routes
    ├── Home Page (app/page.tsx) - Server Component
    │   ├── SearchBar - Client Component
    │   ├── FiltersSidebar - Client Component
    │   └── JobCard[] - Server Component (multiple instances)
    │
    └── Job Detail Page (app/jobs/[slug]/page.tsx) - Server Component
        └── (Job details rendered inline)
```

### Visual Hierarchy

```
┌─────────────────────────────────────────────────────────────┐
│ RootLayout                                                  │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Navbar (Global, Server Component)                       │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                             │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ Home Page (Server Component)                            │ │
│ │                                                           │ │
│ │ ┌───────────────────────────────────────────────────┐   │ │
│ │ │ SearchBar (Client Component)                      │   │ │
│ │ └───────────────────────────────────────────────────┘   │ │
│ │                                                           │ │
│ │ ┌──────────────┐  ┌────────────────────────────────┐   │ │
│ │ │ Filters      │  │ Job Listings                   │   │ │
│ │ │ Sidebar      │  │ ┌────────────────────────────┐ │   │ │
│ │ │ (Client)     │  │ │ JobCard (Server)           │ │   │ │
│ │ │              │  │ ├────────────────────────────┤ │   │ │
│ │ │ - Job Type   │  │ │ JobCard (Server)           │ │   │ │
│ │ │ - Date       │  │ ├────────────────────────────┤ │   │ │
│ │ │              │  │ │ JobCard (Server)           │ │   │ │
│ │ └──────────────┘  │ └────────────────────────────┘ │   │ │
│ │                   └────────────────────────────────┘   │ │
│ └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

---

## State Management Patterns

### 1. **URL-Based State** (Primary Pattern)

**Used by**: `SearchBar`, `FiltersSidebar`, `Home Page`

**State Storage**: URL search parameters

**Pattern**:

```typescript
// Reading state (Server Component)
const { search, type, date } = await searchParams;

// Writing state (Client Component)
const router = useRouter();
const searchParams = useSearchParams();

const params = new URLSearchParams(searchParams.toString());
params.set("type", "full_time");
router.push(`/?${params.toString()}`);
```

**Benefits**:

- ✅ Shareable URLs
- ✅ Browser history support
- ✅ No prop drilling
- ✅ Server-side filtering

### 2. **Server-Side Data Fetching**

**Used by**: `Home Page`, `Job Detail Page`

**Pattern**:

```typescript
// Fetch data on server
const jobs = await getJobs();

// Filter based on URL params
const filteredJobs = jobs.filter(/* ... */);

// Pass to components as props
<JobCard job={job} />
```

**Benefits**:

- ✅ Fast initial load
- ✅ SEO-friendly
- ✅ No loading states needed

### 3. **Props-Based State**

**Used by**: `JobCard`, `FiltersSidebar`

**Pattern**:

```typescript
// Parent passes data down
<FiltersSidebar jobTypeCounts={jobTypeCounts} />

// Child receives via props
function FiltersSidebar({ jobTypeCounts }: FiltersSidebarProps) {
  // Use the data
}
```

---

## Component Groups by State/Context

### Group 1: **URL State Managers** (Client Components)

Components that read and write URL search parameters.

| Component        | Reads From URL | Writes To URL  | State Managed     |
| ---------------- | -------------- | -------------- | ----------------- |
| `SearchBar`      | `search`       | `search`       | Search query      |
| `FiltersSidebar` | `type`, `date` | `type`, `date` | Filter selections |

**Shared Context**:

- Both use `useRouter()` and `useSearchParams()` from Next.js
- Both update URL without page reload (`router.push()`)
- Both preserve other URL params when updating

**Communication**: Indirect via URL (one updates, server re-renders with new params)

---

### Group 2: **Data Consumers** (Server Components)

Components that receive and display data from the server.

| Component         | Data Source            | Props Received | Renders                |
| ----------------- | ---------------------- | -------------- | ---------------------- |
| `Home Page`       | API (`getJobs()`)      | `searchParams` | Layout + filtered jobs |
| `JobCard`         | Parent (Home Page)     | `job: Job`     | Individual job card    |
| `Job Detail Page` | API (`getJobBySlug()`) | `params.slug`  | Full job details       |

**Shared Context**:

- All consume data from `lib/api.ts`
- All use the `Job` type from `types/job.ts`
- All are Server Components (no client-side JS)

**Communication**: Parent → Child via props

---

### Group 3: **Layout Components** (Server Components)

Components that provide structure and navigation.

| Component    | Purpose           | State         | Children                |
| ------------ | ----------------- | ------------- | ----------------------- |
| `RootLayout` | App shell         | None          | `Navbar` + page content |
| `Navbar`     | Global navigation | None (static) | None                    |

**Shared Context**:

- Both are purely presentational
- Both are Server Components
- Both have no interactive state

---

### Group 4: **Hybrid Components** (Mixed Rendering)

Components that combine server and client capabilities.

| Component        | Server Logic             | Client Logic                 | Why Hybrid?                              |
| ---------------- | ------------------------ | ---------------------------- | ---------------------------------------- |
| `Home Page`      | Fetch & filter jobs      | None (delegates to children) | Needs server data + client interactivity |
| `FiltersSidebar` | Receives counts as props | Manages checkbox state       | Needs server data + client events        |

---

## Data Flow

### 1. Initial Page Load

```
User visits "/"
    ↓
RootLayout renders
    ↓
Navbar renders (Server)
    ↓
Home Page renders (Server)
    ├─→ Calls getJobs() API
    ├─→ Reads searchParams from URL
    ├─→ Filters jobs based on params
    ├─→ Calculates jobTypeCounts
    ↓
Renders children:
    ├─→ SearchBar (Client) - hydrates with current search
    ├─→ FiltersSidebar (Client) - hydrates with counts & selections
    └─→ JobCard[] (Server) - renders filtered jobs
```

### 2. User Searches

```
User types in SearchBar
    ↓
SearchBar.onChange fires (Client)
    ↓
Updates URL: /?search=engineer
    ↓
Next.js triggers server re-render
    ↓
Home Page re-executes (Server)
    ├─→ Reads new searchParams.search
    ├─→ Filters jobs by search term
    ├─→ Recalculates jobTypeCounts
    ↓
Re-renders with new filtered jobs
```

### 3. User Applies Filter

```
User clicks "Full-time" checkbox
    ↓
FiltersSidebar.onChange fires (Client)
    ↓
Updates URL: /?type=full_time
    ↓
Next.js triggers server re-render
    ↓
Home Page re-executes (Server)
    ├─→ Reads new searchParams.type
    ├─→ Filters jobs by type
    ├─→ Recalculates jobTypeCounts (excluding type filter)
    ↓
Re-renders with:
    ├─→ Updated FiltersSidebar counts
    └─→ Filtered JobCard list
```

### 4. User Clicks Job Card

```
User clicks JobCard
    ↓
Next.js navigates to /jobs/[slug]
    ↓
Job Detail Page renders (Server)
    ├─→ Calls getJobBySlug(slug)
    ├─→ Renders job details
    └─→ Shows "Apply Now" button
```

---

## Component Details

### Server Components

#### 1. `RootLayout` (app/layout.tsx)

**Purpose**: Application shell and global layout

**State**: None

**Context**:

- Provides global font (Inter)
- Wraps entire app with consistent structure

**Children**:

- `Navbar` (always visible)
- Page content (varies by route)

**Key Features**:

- Sets up HTML structure
- Applies global CSS
- Manages metadata

---

#### 2. `Navbar` (components/Navbar.tsx)

**Purpose**: Global navigation bar

**State**: None (static)

**Context**: Global - rendered in RootLayout

**Props**: None

**Key Features**:

- Brand logo
- Navigation links (Find Jobs, Companies)
- User actions (Sign In, Post a Job)
- User avatar

**Note**: Currently static, no routing logic

---

#### 3. `Home Page` (app/page.tsx)

**Purpose**: Main job listing page with search and filters

**State**:

- **Server State**: Fetched jobs, filtered jobs, job counts
- **URL State**: `search`, `type`, `date` (read-only)

**Context**: Root page route

**Props**: `searchParams` (from Next.js)

**Children**:

- `SearchBar` (client)
- `FiltersSidebar` (client)
- `JobCard[]` (server)

**Data Flow**:

```typescript
// 1. Fetch all jobs
const jobs = await getJobs();

// 2. Read URL params
const { search, type, date } = await searchParams;

// 3. Apply filters sequentially
let filteredJobs = jobs;
if (search) { /* filter by search */ }
if (type) { /* filter by type */ }
if (date) { /* filter by date */ }

// 4. Calculate counts (excluding type filter)
const jobTypeCounts = { /* counts for each type */ };

// 5. Pass to children
<FiltersSidebar jobTypeCounts={jobTypeCounts} />
<JobCard job={job} /> // for each filtered job
```

**Key Features**:

- Server-side filtering
- Dynamic count calculation
- Responsive grid layout
- Empty state handling

---

#### 4. `JobCard` (components/JobCard.tsx)

**Purpose**: Display individual job listing

**State**: None (pure presentation)

**Context**: Rendered in Home Page job list

**Props**:

```typescript
interface JobCardProps {
  job: Job; // from types/job.ts
}
```

**Key Features**:

- Company logo (first letter)
- Job title, company, location
- Job type badges
- Remote indicator
- Posted date
- Hover effects
- Click → navigates to job detail page

**Styling**: Card with hover shadow, clickable overlay

---

#### 5. `Job Detail Page` (app/jobs/[slug]/page.tsx)

**Purpose**: Full job details and application

**State**:

- **Server State**: Single job data
- **URL State**: `slug` (from route params)

**Context**: Dynamic route `/jobs/[slug]`

**Props**: `params` (from Next.js)

**Data Flow**:

```typescript
// 1. Get slug from URL
const { slug } = await params;

// 2. Fetch job by slug
const job = await getJobBySlug(slug);

// 3. Handle not found
if (!job) notFound();

// 4. Render job details
```

**Key Features**:

- Back to jobs link
- Company header
- Job metadata (location, remote, date)
- Tags display
- HTML job description (sanitized)
- Apply Now button (external link)
- Responsive design

---

### Client Components

#### 6. `SearchBar` (components/SearchBar.tsx)

**Purpose**: Search input with live filtering

**State**:

- **URL State**: `search` (read & write)
- **Local State**: `isPending` (transition state)

**Context**: Rendered in Home Page

**Props**: None

**Hooks Used**:

- `useRouter()` - for navigation
- `useSearchParams()` - to read current params
- `useTransition()` - for pending state

**Data Flow**:

```typescript
// 1. User types
onChange={(e) => handleSearch(e.target.value)}

// 2. Update URL params
const params = new URLSearchParams(searchParams);
params.set("search", term);

// 3. Navigate (triggers server re-render)
startTransition(() => {
  router.replace(`/?${params.toString()}`);
});
```

**Key Features**:

- Debounced search (via transition)
- Loading spinner during search
- Preserves other URL params
- Search icon
- Focus ring styling

---

#### 7. `FiltersSidebar` (components/FiltersSidebar.tsx)

**Purpose**: Filter jobs by type and date

**State**:

- **URL State**: `type`, `date` (read & write)
- **Props State**: `jobTypeCounts` (read-only)

**Context**: Rendered in Home Page

**Props**:

```typescript
interface FiltersSidebarProps {
  jobTypeCounts: {
    full_time: number;
    contract: number;
    part_time: number;
    internship: number;
  };
}
```

**Hooks Used**:

- `useRouter()` - for navigation
- `usePathname()` - current path
- `useSearchParams()` - to read current params
- `useCallback()` - memoize query string builder

**Data Flow**:

```typescript
// 1. User clicks checkbox
onChange={() => onFilterChange("type", "full_time")}

// 2. Build new query string
const params = new URLSearchParams(searchParams);
// Toggle value in comma-separated list
params.set("type", "full_time,contract");

// 3. Navigate (triggers server re-render)
router.push(pathname + "?" + params.toString());
```

**Key Features**:

- Multi-select checkboxes
- Custom checkbox styling
- Dynamic counts from props
- Sticky positioning
- Two filter sections:
  - Job Type (with counts)
  - Date Posted (no counts)

**Internal Components**:

- `FilterSection` - reusable filter group

---

## Key Patterns & Best Practices

### 1. Server vs Client Components

**Use Server Components when**:

- No interactivity needed
- Fetching data
- SEO important
- Reducing bundle size

**Use Client Components when**:

- Need event handlers
- Need browser APIs
- Need React hooks (useState, useEffect, etc.)
- Need to read/write URL params

### 2. URL State Management

**Benefits**:

- Shareable links
- Browser back/forward works
- No state synchronization issues
- Server can read state

**Pattern**:

```typescript
// Client: Write to URL
router.push(`/?${params.toString()}`);

// Server: Read from URL
const { search } = await searchParams;
```

### 3. Data Fetching

**All data fetching happens on the server**:

- `getJobs()` - fetch all jobs
- `getJobBySlug(slug)` - fetch single job

**No client-side data fetching** - keeps bundle small and improves performance

### 4. Type Safety

All components use TypeScript with the `Job` interface:

```typescript
// types/job.ts
export interface Job {
  slug: string;
  company_name: string;
  title: string;
  description: string;
  remote: boolean;
  url: string;
  tags: string[];
  job_types: string[];
  location: string;
  created_at: number;
}
```

---

## Component Communication Summary

| From           | To              | Method     | Data                  |
| -------------- | --------------- | ---------- | --------------------- |
| Home Page      | JobCard         | Props      | `job: Job`            |
| Home Page      | FiltersSidebar  | Props      | `jobTypeCounts`       |
| SearchBar      | Home Page       | URL        | `search` param        |
| FiltersSidebar | Home Page       | URL        | `type`, `date` params |
| RootLayout     | All Pages       | Children   | Page content          |
| JobCard        | Job Detail Page | Navigation | Click → route change  |

---

## File Structure

```
app/
├── layout.tsx          # RootLayout (Server)
├── page.tsx            # Home Page (Server)
├── globals.css         # Global styles
└── jobs/
    └── [slug]/
        └── page.tsx    # Job Detail Page (Server)

components/
├── Navbar.tsx          # Navigation (Server)
├── SearchBar.tsx       # Search input (Client)
├── FiltersSidebar.tsx  # Filters (Client)
├── JobCard.tsx         # Job listing card (Server)
└── JobList.tsx         # [Unused placeholder]

lib/
└── api.ts              # API functions (Server)

types/
└── job.ts              # TypeScript interfaces
```

---

## Summary

The JobFlow application follows a **server-first architecture** with strategic use of client components for interactivity. State is managed primarily through **URL parameters**, enabling shareable links and browser history support.

**Component groups**:

1. **URL State Managers** (SearchBar, FiltersSidebar) - handle user input
2. **Data Consumers** (Home Page, JobCard, Job Detail) - display server data
3. **Layout Components** (RootLayout, Navbar) - provide structure

Data flows **unidirectionally**: User interaction → URL update → Server re-render → Updated UI. This pattern keeps the application simple, performant, and SEO-friendly.
