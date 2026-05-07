# Contributing to Aisha Amplifier Frontend

Aisha Amplifier is an AI-powered social media management platform — brand creation, AI content generation, scheduling, publishing (Facebook, Instagram, TikTok), and analytics. Built with Next.js 15.

This is a large production codebase (36+ feature modules, 135+ components, 34+ services). Familiarize yourself before making changes.

---

## Tech Stack

| Layer           | Stack                                                                                   |
| --------------- | --------------------------------------------------------------------------------------- |
| Framework       | Next.js 15 (App Router, React 19, TypeScript 5 strict)                                  |
| Styling         | Tailwind CSS v4, shadcn/ui, Radix UI, Framer Motion, Magic UI                           |
| State           | TanStack React Query v5 (server), React Context (client), React Hook Form + Zod (forms) |
| HTTP            | Axios — centralized instance at `@/services/api.ts`                                     |
| Real-time       | Microsoft SignalR                                                                       |
| Media           | Cloudinary, Konva/react-konva                                                           |
| Testing         | Vitest + RTL (unit), Playwright (e2e)                                                   |
| Monitoring      | Sentry                                                                                  |
| Package Manager | **pnpm v10 only**                                                                       |

---

## Commands

```bash
pnpm dev              # Dev server — port 5173 (Turbopack)
pnpm build            # Production build
pnpm lint             # ESLint
pnpm typecheck        # tsc --noEmit
pnpm test             # Vitest
pnpm test:coverage    # Coverage report
pnpm test:e2e         # Playwright
pnpm format           # Biome format + import sorting (auto-fix)
pnpm format:check     # Biome check (no writes)
pnpm fix-format       # Auto-fix all formatting and lint issues (Biome + ESLint)
pnpm ci:check         # Run CI checks locally against develop
pnpm ci:main          # Run CI checks locally against main
```

**Run `pnpm lint && pnpm typecheck && pnpm test` after every meaningful change.** All three must pass before pushing.

---

## Code Formatting & Linting

Two tools handle code quality, each with a distinct responsibility:

| Tool | Responsibility | Config |
| --- | --- | --- |
| **Biome** | Formatting and import sorting (replaces Prettier) | `biome.jsonc` |
| **ESLint** | Next.js-specific lint rules only (not formatting) | `eslint.config.mjs` |

### Why two tools?

Biome is faster than Prettier and handles formatting + import organization in one pass. ESLint is kept only for Next.js-specific rules that Biome doesn't cover (e.g., `@next/next/no-img-element`).

### Pre-commit hooks

Husky runs lint-staged on every commit, which:

1. Runs `biome check` to verify formatting and import sorting on staged files
2. Runs `eslint --max-warnings=0` to catch lint issues (warnings are treated as errors)

If the commit is blocked, run `pnpm fix-format` to auto-fix issues, then commit again.

Commit messages are validated by commitlint to enforce conventional commit format:

```text
type(scope): description
```

**Allowed types:** `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`, `perf`, `ci`, `build`, `revert`

**Examples:**

```text
feat(calendar): add drag-to-reschedule posts
fix(auth): handle expired token redirect
chore(deps): upgrade TanStack Query to v5.90
docs(contributing): add formatting section
```

### Editor setup

Configure your editor to use **Biome** as the default formatter (not Prettier):

**VS Code:**

1. Install the [Biome extension](https://marketplace.visualstudio.com/items?itemName=biomejs.biome)
2. Disable or uninstall the Prettier extension for this workspace
3. Add to `.vscode/settings.json`:

   ```json
   {
     "editor.defaultFormatter": "biomejs.biome",
     "editor.formatOnSave": true
   }
   ```

**JetBrains IDEs:** Use the Biome plugin from the marketplace and set it as the default formatter.

### CI

The CI pipeline (`.github/workflows/ci.yml`) runs `format:check`, `lint`, and `typecheck` on every PR. Pre-commit hooks can be bypassed with `--no-verify`, but CI cannot be bypassed.

### Troubleshooting

**Commit rejected by commitlint:**

Your commit message doesn't match the `type(scope): description` format. Common mistakes:

- `Fixed auth bug` — missing type prefix. Use `fix(auth): handle expired token`
- `feat: Add calendar` — description must be lowercase. Use `feat: add calendar`
- `feat(calendar) add drag support` — missing colon after scope. Use `feat(calendar): add drag support`

**Formatting conflicts with Prettier:**

If you see formatting flip-flopping on save, Prettier is likely still active. Disable or uninstall the Prettier extension and ensure Biome is set as the default formatter (see [Editor setup](#editor-setup) above).

**Bulk-formatting files:**

To auto-fix all formatting and lint issues at once:

```bash
pnpm fix-format
```

Or individually: `pnpm format` (Biome only) or `pnpm lint --fix` (ESLint only).

**Pre-push CI check:**

Before pushing, run the same checks CI will run on your PR:

```bash
pnpm ci:check         # against develop (default for most devs)
pnpm ci:main          # against main
```

This checks Biome formatting, ESLint, and TypeScript errors — only on files you changed.

**Biome config uses JSONC:**

The config file is `biome.jsonc` (not `.json`), which supports `//` comments. Feel free to add comments when modifying Biome rules.

---

## Project Structure

`@/` maps to project root.

```text
app/                         # Routes and layouts ONLY — no business logic
├── (public)/                #   Landing, legal
├── (auth)/                  #   Auth flows
├── (onboarding)/            #   Onboarding
└── (private)/               #   Protected routes
    ├── (brand)/             #     Brand features
    └── (admin)/             #     Admin
features/                    # Feature modules (components/hooks/services/types)
components/                  # Shared UI (135+ components, 48+ shadcn/Radix primitives)
hooks/                       # Shared hooks
context/                     # Providers (Auth, Brand, Conversations, SignalR, Onboarding)
services/                    # API service modules (34+)
types/                       # Shared types
constants/                   # App-wide constants
lib/                         # Utilities (cn, fonts, Cloudinary config)
```

### Placement Rules

- **Feature-specific** → `features/<name>/` (with its own components, hooks, services, types, utils)
- **Shared across 2+ features** → promote to root-level `components/`, `hooks/`, `services/`, `types/`
- **Pages/layouts** → `app/` — thin wrappers that delegate to feature components
- **Check before you create.** With 34+ services and 135+ components, what you need likely already exists. Duplicates will be rejected in review.

---

## Git Workflow

### Branch Naming

```text
feat/[feature-name]       # New features
fix/[bug-name]            # Bug fixes
refactor/[scope]          # Code refactoring
docs/[scope]              # Documentation updates
test/[scope]              # Test additions or updates
chore/[scope]             # Maintenance tasks
```

### Commit Message Format

Follow conventional commits:

```text
type(scope): description

[optional body]
```

**Types**: `feat`, `fix`, `refactor`, `docs`, `style`, `test`, `chore`, `perf`

**Examples**:

```text
feat(calendar): add drag-to-reschedule posts
fix(auth): handle expired token redirect
refactor(brand-settings): extract social connection hooks
docs(architecture): update state management section
test(scheduler): add integration tests for bulk scheduling
```

### Pull Request Process

1. Create a feature branch from `develop`
2. Make changes following code standards
3. Write or update tests
4. Run all quality checks (`pnpm lint && pnpm typecheck && pnpm test`)
5. Push and create a pull request
6. Fill out the PR description completely
7. Request review from team members
8. Address feedback and merge after approval

### Pull Request Template

Include in every PR:

- **Summary**: 1-2 sentence description
- **Related Issue**: Link to issue/ticket
- **Changes**: Bulleted list of key changes
- **Testing**: How changes were tested
- **Breaking Changes**: List any, with migration guide
- **Screenshots**: Before/after for UI changes

---

## Conventions

### Imports

Absolute (`@/`) for cross-directory. Relative (`./`) for same-directory siblings only.

```tsx
import { Button } from "@/components/ui/button";        // correct
import { ScheduleForm } from "./schedule-form";          // correct (sibling)
import { Button } from "../../components/ui/button";     // NEVER do this
```

**Import order**: External dependencies → internal absolute (`@/`) → relative (`./`)

### TypeScript

- Strict mode is on. No `any` unless unavoidable — and if you must, leave a `// TODO: type this properly`.
- `interface` for object shapes, `type` for unions/intersections.
- All props, API responses, and state shapes must be typed.

### Components

- Functional components only. Named exports. Default export only for `page.tsx` / `layout.tsx`.
- If a component exceeds ~150 lines, break it up.
- Add `data-testid` (kebab-case) to interactive and key structural elements.

### State Management

| What                | How                                                                  |
| ------------------- | -------------------------------------------------------------------- |
| Server/API data     | TanStack React Query — never `useState` for API data                 |
| Form state          | React Hook Form + Zod                                                |
| Shared client state | React Context (Auth, Brand, Conversations, SignalR, Onboarding)      |
| Local UI state      | `useState` / `useReducer`                                            |

### API Calls

- All API calls go through service files (`services/` or `features/<name>/services/`).
- **Always use the centralized Axios instance:** `import { api } from "@/services/api"`. Auth (JWT), interceptors, and offline handling are already configured. Never create new Axios instances.
- Never call APIs directly from components.

### Styling

- Tailwind utilities only. No inline styles. No CSS modules.
- Use `cn()` from `@/lib/utils` (clsx + tailwind-merge) for conditional classes.
- Use shadcn/ui as the base — customize via Tailwind, don't fork the component source.
- Animations via Framer Motion or Magic UI — no custom CSS animations.

### Error Handling

- Handle loading, error, and empty states in every UI component.
- Use error boundaries for unexpected crashes.
- User-facing messages via `sonner` toasts.
- Sentry captures unhandled errors. Don't swallow errors silently.

### Testing

- Unit: Vitest + RTL. Test behavior, not implementation details.
- Target `data-testid` in tests — never query by CSS class or DOM structure.
- E2E: Playwright for critical user flows.
- Test files sit next to source: `ComponentName.test.tsx`.

### Comments

- Don't comment obvious code.
- Do comment: non-obvious business logic, workarounds, the "why" behind decisions, and TODOs.

---

## Code Review

### Review Checklist

Reviewers should verify:

**Architecture**:

- [ ] Follows the 5-layer pattern (service → query hook → custom hook → container → presentation)
- [ ] Types are in appropriate location (feature vs global)
- [ ] Services use the centralized Axios instance
- [ ] No direct API calls from components

**Code Quality**:

- [ ] No code duplication
- [ ] Functions are small and focused
- [ ] Naming is clear and consistent
- [ ] Comments explain "why", not "what"

**Type Safety**:

- [ ] No `any` types
- [ ] Props properly typed
- [ ] API responses typed

**Testing**:

- [ ] Tests exist and pass
- [ ] Tests use `data-testid`
- [ ] Tests cover edge cases

**Performance**:

- [ ] No unnecessary re-renders
- [ ] Proper React Query configuration
- [ ] Large lists are paginated or virtualized

**Security**:

- [ ] No sensitive data in client code
- [ ] Inputs are validated
- [ ] No XSS vulnerabilities

### Review Guidelines

- Focus on the code, not the person
- Explain reasoning behind suggestions
- Distinguish between required changes and suggestions
- Initial review within 24 hours

---

## Principles

1. **Simplicity over cleverness.** Small, focused changes. No drive-by refactors.
2. **Feature isolation.** No cross-feature dependencies. Use shared services or context if features need to communicate.
3. **Type safety is non-negotiable.** Fix the types, don't suppress the error.
4. **No dead code.** If you replace something, delete the old version.
5. **Consistency over preference.** Follow existing patterns in the codebase. Match them.

---

For more detail, see:

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design and data flow
- [CONSTITUTION.md](./CONSTITUTION.md) — Principles and decision framework
- [ONBOARDING.md](./ONBOARDING.md) — Getting started guide
- [CONFIG-FILES.md](./CONFIG-FILES.md) — Configuration file reference
