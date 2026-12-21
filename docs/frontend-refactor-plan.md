# Frontend Refactor Plan

## Goals
- Organize every application page in its own folder under `src/pages`.
- Keep each page component and its create/edit form modals together, following the feature-oriented structure used in `abp-ui`.
- Convert application-owned React components and pages from TSX to JSX in small commits.
- Preserve UI styling, RTL behavior, route URLs, and existing clinic workflows.
- Keep TanStack file-route modules as thin route adapters and leave generated route files to the router plugin.
- Remove Supabase, N8N webhooks, external API settings, and unused database integration tooling.

## Safety rules
- Work only on `refactor/jsx-migration`; never commit directly to `main`.
- Do not change visual styles or CSS unless explicitly requested.
- Do not hand-edit `src/routeTree.gen.ts`; let TanStack Router regenerate it.
- Keep the local mock data layer as the temporary page-facing data source.
- Make each logical batch an atomic commit.
- Do not claim build or tests passed unless actually executed.

## Target structure

```text
src/
├── pages/
│   ├── Dashboard/
│   ├── Patients/
│   ├── Doctors/
│   ├── Appointments/
│   ├── Services/
│   ├── Visits/
│   ├── PatientProfile/
│   ├── Auth/
│   └── Landing/
├── components/
│   ├── shared/
│   └── ui/
├── hooks/
├── lib/
└── routes/
```

Each feature folder owns its page and related create/edit modal components. Shared UI primitives stay in `components/ui`; shared reusable logic stays outside the page folders.
