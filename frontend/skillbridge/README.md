# SkillBridge — Frontend (PS 26044)

Full skill-lifecycle platform for students, industry, and academia:
Assess → Profile → Map → Gap → Learn → Match → Apply → Track → Collaborate.

This is a clean React + Vite refactor of the original single-file `SkillBridge.jsx`
prototype. All UI, styling, copy, demo data, and interactions are preserved exactly —
only the code organization changed.

## Getting started

```bash
npm install
npm run dev       # start local dev server (http://localhost:5173)
npm run build     # production build → dist/
npm run preview   # serve the production build locally
```

## Project structure

```
src/
  main.jsx              Entry point, mounts <AppProvider><App /></AppProvider>
  App.jsx                Root shell: sidebar + header + role switcher + router + toast

  config/
    tokens.js             Design tokens (colors) — mirrored in tailwind.config.js
    nav.js                Per-role sidebar items + page titles

  context/
    AppContext.jsx         Global state: role, view, selections, toast, loading
                            (useApp() hook)

  data/
    student.js              Student demo data (skills, gaps, opportunities, etc.)
    industry.js              Industry/company demo data
    academia.js               Academia/institute demo data
    assessmentQuestions.js     Assessment question bank

  utils/
    helpers.js              Shared logic: STATUS_TONE, STAGES, levelTone(), matchTone()

  components/
    common/                Reusable UI primitives: Card, Badge, Button, ProgressBar,
                            Table, Timeline, EmptyState, Skeleton, Toast
    layout/                 Sidebar, Header, RoleSwitcher
    student/                  ReadinessRing, OpportunityCard (shared across student pages)

  pages/
    student/    Dashboard, Assessment, GapAnalysis, Learning, Opportunities,
                OpportunityDetail, Applications, Portfolio
    industry/   Dashboard, PostOpportunity, Candidates, CandidateDetail
    academia/   Dashboard, SkillDemand, PlacementReadiness, IndustryCollaboration

  router/
    AppRouter.jsx           Route table: { role: { viewKey: PageComponent } }
```

## Notes

- Navigation is in-memory (role + view keys in Context), matching the original
  prototype's behavior — no URL routing/deep-linking yet. Swapping in
  `react-router` would mean replacing `AppRouter.jsx` and `setView` calls with
  `<Routes>`/`useNavigate`.
- Demo data in `src/data/*.js` is hand-authored and internally consistent
  (e.g. the student's skill numbers match across Dashboard, Gap Analysis, and
  Portfolio). Replace these modules with API calls when a backend is available —
  page components only depend on the shape of the exported objects.
- The Student/Industry/Academia switcher in the header is for demo/evaluation
  purposes; remove `<RoleSwitcher />` from `App.jsx` for a single-role deployment.
- Charts (Academia pages) use `recharts`; icons use `lucide-react`.
- Tailwind utility classes are used for layout; exact brand colors are applied
  via inline `style` referencing `src/config/tokens.js` (also duplicated into
  `tailwind.config.js` `theme.extend.colors` for utilities like `bg-primary` if
  you choose to use them).
