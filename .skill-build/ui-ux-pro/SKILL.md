---
name: ui-ux-pro
description: UI/UX design planning, interface review, and design-system generation backed by searchable datasets for styles, colors, typography, icons, landing patterns, charts, UX rules, and stack-specific frontend guidance. Use when Codex needs to design or improve web/mobile interfaces, choose a visual direction, review accessibility or usability, generate a design system before coding, or handle requests like "crie uma landing page", "melhore este layout", "revise a UX", "escolha cores e tipografia", or "gere um design system".
---

# UI-UX-PRO

## Overview

Use this skill to turn vague UI requests into concrete direction quickly. It combines:

- Searchable local datasets for style, color, typography, product, landing, chart, icon, UX, and stack guidance.
- A design-system generator for new pages, redesigns, and concept exploration.
- A lightweight review workflow for accessibility, hierarchy, responsiveness, motion, and interaction quality.

Preserve an existing design system when the repo already has one. Use this skill to refine and extend it, not to force a brand-new visual language without reason.

## Workflow

### 1. Inspect the current product first

Check the repo, screenshots, or existing components before recommending changes. Look for:

- Existing tokens, component patterns, spacing scale, and typography choices.
- Product type and audience.
- Whether the user wants a net-new direction or a refinement of the current UI.

### 2. Pick the right search mode

Use `scripts/search.py` from the skill directory.

- New page, redesign, or visual direction:
  `python scripts/search.py "<query>" --design-system -p "Project Name"`
- Focused question about style, colors, typography, UX, icons, charts, or landing structure:
  `python scripts/search.py "<query>" --domain <domain>`
- Framework or stack-specific implementation advice:
  `python scripts/search.py "<query>" --stack <stack>`

When the task is broad, start with `--design-system`. When the task is narrow, use `--domain` or `--stack`.

### 3. Synthesize with the actual codebase

Do not apply search results blindly. Combine them with:

- The repo's current component architecture.
- Accessibility constraints.
- Performance constraints.
- Brand or product expectations already present in the project.

If the repo already has a strong design system, keep recommendations compatible with it.

### 4. Validate before shipping

Before finalizing UI work, review:

- Visual hierarchy, spacing, and readability.
- Responsive behavior on small and large screens.
- Focus states, labels, contrast, and keyboard support.
- Motion quality and reduced-motion handling.
- Loading, empty, error, and success states.

## Search Modes

### Design System

Use for greenfield pages, redesigns, and "what direction should this interface take?" questions.

Examples:

- `python scripts/search.py "fintech dashboard trustworthy calm" --design-system -p "Ledger Flow"`
- `python scripts/search.py "luxury booking landing editorial refined" --design-system -p "Maison" --format markdown`

Add persistence only when you want reusable output files:

- `python scripts/search.py "education platform friendly structured" --design-system --persist -p "Classroom Pro"`
- `python scripts/search.py "education platform friendly structured" --design-system --persist -p "Classroom Pro" --page "dashboard"`

### Domain Search

Use for targeted questions.

Available domains:

- `style`
- `color`
- `typography`
- `product`
- `landing`
- `chart`
- `ux`
- `icons`
- `google-fonts`
- `react`
- `web`

Examples:

- `python scripts/search.py "glassmorphism b2b dashboard" --domain style`
- `python scripts/search.py "healthcare trustworthy palette" --domain color`
- `python scripts/search.py "editorial modern serif pairing" --domain typography`
- `python scripts/search.py "form validation loading feedback" --domain ux`

### Stack Search

Use when you already know the implementation target and need framework-specific advice.

Available stacks:

- `react`
- `nextjs`
- `vue`
- `svelte`
- `astro`
- `swiftui`
- `react-native`
- `flutter`
- `nuxtjs`
- `nuxt-ui`
- `html-tailwind`
- `shadcn`
- `jetpack-compose`
- `threejs`
- `angular`
- `laravel`

Examples:

- `python scripts/search.py "forms loading states and accessibility" --stack nextjs`
- `python scripts/search.py "list performance and navigation" --stack react-native`

## Review Heuristics

Use these as the final pass when reviewing or refining an interface:

- Keep one clear primary action per section or screen.
- Prefer semantic tokens and reusable components over ad hoc styles.
- Make states explicit: hover, focus, active, disabled, loading, success, and error.
- Ensure contrast and labels are clear before polishing animations.
- Keep layouts touch-friendly and responsive before adding density.
- Use motion to explain change, not as decoration.
- Favor visual consistency over novelty when a product already has established patterns.

## Resources

- Read `references/search-recipes.md` for concrete query patterns and example commands.
- Read `references/upstream-guide.md` only when you need the large upstream rulebook, exhaustive checklists, or deeper anti-pattern coverage.
- Use `assets/data/` as the source of truth for the local search datasets.
- Use `assets/templates/` only if you want to inspect the upstream template artifacts that shipped with the source package.
