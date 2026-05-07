# Constitution

This document defines the fundamental principles and decision-making framework for Aisha Amplifier.

## Table of Contents

- [Core Principles](#core-principles)
- [Non-Negotiables](#non-negotiables)
- [Decision Framework](#decision-framework)
- [Definition of Done](#definition-of-done)

## Core Principles

These beliefs guide all technical decisions:

### 1. Clean and Maintainable Over Clever and Complex

- Simple code that can evolve beats complex architectures
- Readable code is more valuable than compact code
- Future developers should understand intent immediately

### 2. Evidence Over Assumptions

- Measure before optimizing
- Test before claiming correctness
- Verify through running code, not theory

### 3. Quality Over Speed

- Done right the first time saves time overall
- Technical debt compounds quickly
- Shortcuts become permanent

### 4. Simplicity Over Completeness

- Build only what's needed now
- MVP first, iterate based on feedback
- No speculative features or enterprise bloat

### 5. Consistency Over Preference

- Follow established patterns, even if you prefer alternatives
- Project conventions trump personal style
- Consistency reduces cognitive load

## Non-Negotiables

These rules never bend:

### Type Safety

- No `any` types ever — use `unknown` if the type is truly unknown
- All function parameters and return values explicitly typed
- `interface` for object shapes, `type` for unions/intersections

### File Naming

- kebab-case for all files: `calendar-view.tsx`, `use-calendar.ts`
- kebab-case for all folders: `feature-name/`, `my-folder/`
- No exceptions

### Import Rules

- Use absolute imports (`@/`) when stepping UP directories (never `../`)
- Use relative imports (`./`) only for same-directory siblings and children
- External imports first, internal absolute second, relative last

### Architecture Pattern

- Follow the 5-layer pattern: API Service → React Query Hook → Custom Hook (if needed) → Container → Presentation
- Each layer has a single responsibility
- No mixing concerns across layers

### Test Coverage

- All new features must include tests
- Bug fixes must include regression tests
- No PRs without tests

### Code Quality Gates

After every meaningful change, all three must pass:

```bash
pnpm lint
pnpm typecheck
pnpm test
```

### Git Workflow

- Work on feature branches, never main or develop directly
- Conventional commit messages
- No force pushes to protected branches

### Package Manager

- **pnpm only** (v10+) — never use npm or yarn

## Decision Framework

When the path isn't clear, use these decision trees:

### Where Should This Type Go?

```text
Is it used in 3+ features?
├── Yes → /types/
└── No → features/[feature]/types/
```

### Should This Be a Shared Component?

```text
Is it used in 2+ features?
├── Yes → Is it a base UI primitive?
│   ├── Yes → components/ui/
│   └── No → components/
└── No → features/[feature]/components/
```

### Where Should This API Call Go?

```text
Is it used by multiple features?
├── Yes → services/
└── No → features/[feature]/services/
```

### Where Should This Hook Go?

```text
Is it used by multiple features?
├── Yes → hooks/
└── No → features/[feature]/hooks/
```

### Container or Presentation?

```text
Does it manage state or side effects?
├── Yes → Consider splitting into a hook + lean component
└── No → Pure presentation component
```

## Definition of Done

A task is complete only when ALL of these are true:

### Functionality

- [ ] Feature works as specified
- [ ] Edge cases handled
- [ ] Loading, error, and empty states implemented

### Code Quality

- [ ] Follows TypeScript strict mode (no `any`)
- [ ] Follows project architecture patterns
- [ ] Proper type definitions for props, API responses, state
- [ ] Error handling implemented
- [ ] No `console.log` statements left behind

### Testing

- [ ] All tests pass: `pnpm test`
- [ ] New tests added for new features
- [ ] Existing tests updated if needed

### Quality Gates

- [ ] Linting passes: `pnpm lint`
- [ ] Type check passes: `pnpm typecheck`
- [ ] Build succeeds: `pnpm build`

### Accessibility

- [ ] Keyboard navigation works
- [ ] `data-testid` attributes on interactive and key structural elements
- [ ] Semantic HTML used

### Documentation

- [ ] Code comments explain "why", not "what"
- [ ] Feature README updated if patterns changed
- [ ] Architecture docs updated if new patterns introduced

### Code Review

- [ ] PR description filled completely
- [ ] All reviewer feedback addressed
- [ ] Approved by at least one reviewer

## Trade-offs

When principles conflict, use this priority order:

1. **Security** — Never compromise security for any other concern
2. **Correctness** — Working correctly beats working fast
3. **Maintainability** — Long-term ease beats short-term speed
4. **Performance** — Only optimize with measured evidence
5. **Features** — Build what's needed, not what might be needed

## Philosophy

This codebase values:

- **Predictability** over flexibility
- **Explicit** over implicit
- **Boring** over exciting
- **Tested** over trusted
- **Documented** over clever

We build systems that:

- Junior developers can understand
- Senior developers respect
- Future maintainers appreciate
- AI agents can navigate

---

For implementation details, see:

- [ARCHITECTURE.md](./ARCHITECTURE.md) — The "how" behind these principles
- [CONTRIBUTING.md](./CONTRIBUTING.md) — The workflow and standards
- [ONBOARDING.md](./ONBOARDING.md) — Getting started guide
