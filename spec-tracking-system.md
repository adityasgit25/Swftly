# spec-tracking-system.md

# Spec Tracking System for Spec-Driven Development

Spec version: v1.0
Last updated: 2026-05-11
Status: Active

---

# 1. Goal

Implement a lightweight but scalable spec-driven development tracking system for the Instagram Carousel Generator project.

The system should help track:

- feature evolution
- architecture decisions
- implementation progress
- roadmap planning
- spec changes
- MVP scope changes
- open questions
- technical debt

The system should work well with:

- Codex
- AI-assisted development
- Git
- Next.js project structure
- iterative feature additions

The system should remain simple and markdown-first.

---

# 2. Core Philosophy

The project should use:

```txt
Markdown specs as the source of truth.
```

This means:

- features are documented before implementation
- architecture decisions are tracked
- scope changes are visible
- implementation status is easy to understand
- Codex always has updated context

---

# 3. Required Spec Structure

Create this folder structure:

```txt
/specs
  requirements.md
  design.md
  tasks.md

  slide-editing-options.md
  image-upload-spec.md
  ai-rewrite-spec.md

  roadmap.md
  changelog.md
  decisions.md

  feature-status.md
  technical-debt.md

  archive/
```

---

# 4. File Responsibilities

## requirements.md

Defines WHAT the product should do.

Contains:

- product requirements
- user stories
- functional requirements
- constraints
- MVP scope

---

## design.md

Defines HOW the product should behave and look.

Contains:

- UI layout
- UX behavior
- design system
- component responsibilities
- export behavior

---

## tasks.md

Tracks implementation progress.

Contains:

- implementation checklist
- blockers
- dependencies
- priorities

---

## roadmap.md

Tracks future direction.

Example:

```md
# Roadmap

## Phase 1 - MVP
- text to carousel
- editing
- export

## Phase 2
- AI rewrites
- brand kits
- drafts
```

---

## changelog.md

Tracks every meaningful product/spec change.

Example:

```md
# Changelog

## 2026-05-11

### Added
- Added local image upload.
- Added image layering.

### Changed
- Updated slide schema with images.
```

Rules:

- newest entries first
- always include date
- always categorize changes

---

## decisions.md

Tracks architecture/product decisions.

Use ADR-style entries.

Example:

```md
# ADR-001: No Database in MVP

Status: Accepted
Date: 2026-05-11

## Context
Need fast validation.

## Decision
Do not use DB initially.

## Consequences
Data resets on refresh.
```

---

## feature-status.md

Tracks implementation state.

Example:

```md
# Feature Status

| Feature | Status | Priority |
|---|---|---|
| Text to Carousel | Done | P0 |
| PNG Export | In Progress | P0 |
| Image Upload | Planned | P1 |
```

Statuses:

```txt
Planned
In Progress
Done
Blocked
Deferred
Future
```

---

## technical-debt.md

Tracks temporary shortcuts.

Example:

```md
# Technical Debt

## TD-001
Using Base64 image storage temporarily.

Future Fix:
Move to object storage later.
```

---

# 5. Versioning Rules

Every major spec file should begin with:

```md
Spec version: v0.1
Last updated: YYYY-MM-DD
Status: Draft | Active | Deprecated
```

---

# 6. Change Workflow

Whenever a feature changes:

## Step 1
Update feature spec.

## Step 2
Update changelog.md.

## Step 3
Update feature-status.md.

## Step 4
Update decisions.md if architecture changed.

## Step 5
Update tasks.md.

---

# 7. Task Tracking Conventions

Use:

```md
- [ ] Planned
- [~] In Progress
- [x] Done
- [!] Blocked
- [?] Needs Decision
```

Example:

```md
- [x] Build carousel API
- [~] Add image drag support
- [!] Export broken with large images
- [?] Decide Base64 vs object URLs
```

---

# 8. Git Workflow

Recommended branch names:

```txt
feature/image-upload
feature/ai-rewrite
fix/export-scaling
refactor/theme-system
```

Recommended commit style:

```txt
feat: add local image upload
fix: correct PNG export scaling
docs: update image upload spec
```

---

# 9. Codex Workflow

Before implementation:

Give Codex:

```txt
requirements.md
design.md
tasks.md
relevant feature spec
```

After feature updates:

Update:

```txt
changelog.md
feature-status.md
```

After architecture decisions:

Update:

```txt
decisions.md
```

---

# 10. Suggested Initial Files

Create:

```txt
/specs/changelog.md
/specs/decisions.md
/specs/feature-status.md
/specs/technical-debt.md
/specs/roadmap.md
```

---

# 11. Suggested Initial Entries

## changelog.md

```md
# Changelog

## 2026-05-11

### Added
- Initial project specs.
- Slide editing system.
- Local image upload support.
```

---

## decisions.md

```md
# ADR-001: No Database in MVP

Status: Accepted
Date: 2026-05-11

## Context
Need rapid validation.

## Decision
No database in MVP.

## Consequences
Projects reset on refresh.
```

---

## feature-status.md

```md
# Feature Status

| Feature | Status | Priority |
|---|---|---|
| Text to Carousel | Planned | P0 |
| Slide Editing | Planned | P0 |
| PNG Export | Planned | P0 |
| Image Upload | Planned | P1 |
| AI Rewrite | Planned | P1 |
```

---

# 12. Final Recommendation

The spec system should remain:

```txt
Simple
Versioned
Markdown-first
Human-readable
AI-friendly
Git-friendly
```

Best workflow:

```txt
Feature idea
→ spec update
→ task update
→ implementation
→ changelog entry
→ status update
```
