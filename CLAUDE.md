# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is an Astro-based website for tracking unofficial Chilean football titles: **Falopa Cup**, **Copa Pablo Milad** (shown as "Copa REDACTED") and the **Conference League Sudamericana** (a fantasy continental tournament). The site follows the "Unofficial Football World Championships" concept where a championship title is contested in every official match.

## Commands

```bash
pnpm dev          # Start local dev server at localhost:4321
pnpm build        # Build production site to ./dist/
pnpm preview      # Preview build locally
pnpm test         # Run unit tests (Vitest)
pnpm test:watch   # Run tests in watch mode
pnpm check        # Run astro check (automatically runs tests first via precheck)
```

## Pre-Push Protocol

Before every `git push`, run in this order:

```bash
pnpm test         # 1. Content validation + unit tests — must be 100% green
pnpm check        # 2. Type checking — must report 0 errors
```

### What each check covers

| Check | Command | Covers |
|-------|---------|--------|
| Content validation | `pnpm validate:content` (runs first in `pnpm test`) | Club ids and logos, match ordering/completeness, Conference phase documents |
| Unit tests | `pnpm test` | `src/**/*.test.ts` and `scripts/**/*.test.ts` |
| Type check | `pnpm check` | All `.astro`, `.ts`, `.tsx` files |

### Test files
- `src/lib/tournament.test.ts` — core holder logic for Falopa Cup and Copa Pablo Milad
- `src/lib/tournaments/conference-league-sudamericana/*.test.ts` — Conference scoring, knockout and qualification
- `src/lib/validation/content-integrity.test.ts` — content integrity rules
- `scripts/*.test.ts` — CLI scripts

## Architecture

### Content Collections

The project uses Astro Content Collections with JSON loaders:

- **`falopa-cup`** - Falopa Cup tournament data (JSON in `src/content/falopa-cup/`)
- **`copa-pablo-milad`** - Copa Pablo Milad tournament data (JSON in `src/content/copa-pablo-milad/`)
- **`clubs`** - Chilean football club info (JSON in `src/content/clubs/`)
- **`conference-league-sudamericana`** - Conference documents, one JSON per edition and phase, discriminated by `kind` (`clubs`, `stage`, `groups`, `knockout`, `qf-window`, `qualification`, …). Filter by `kind` **and** `edition`.

### Data Schema

Tournament matches use this schema (defined in `src/content.config.ts`):
- `type`: "seeding" | "match"
- `date`: Match date
- `competition`: Competition name (e.g., "Liga de Primera · Fecha 1")
- `holderId`: Current champion's club ID
- `challengerId`: Opponent's club ID
- `scoreHolder` / `scoreChallenger`: Final score
- `penalties`: Optional penalty shootout scores
- `newHolderId`: Who holds the title after this match
- `reason`: Explanation for seeding matches

### Key Files

- `astro.config.mjs` - Astro config with sitemap, React, and Tailwind v4
- `src/content.config.ts` - Content collection schemas
- `src/consts.ts` - Site title and description
- `src/pages/index.astro` - Homepage showing current champions
- `src/pages/falopa-cup/index.astro` - Falopa Cup history
- `src/pages/copa-pablo-milad/index.astro` - Copa Pablo Milad history
- `src/pages/conference-league-sudamericana/` - Conference pages (2026 edition, wiki, final, 2027 edition)
- `src/lib/tournaments/conference-league-sudamericana/` - Conference domain logic

### Club Data

Each club JSON in `src/content/clubs/` contains:
```json
{
  "id": "club-id",
  "name": "Full Club Name",
  "shortName": "Short Name",
  "stadium": "Stadium Name",
  "logo": "/logos/club-name.png"
}
```
`logo` is optional; when present, `pnpm validate:content` checks that the file exists in `public/`.

### Adding Match Data

To add a new match:
1. Edit the appropriate year's JSON file in `src/content/falopa-cup/` or `src/content/copa-pablo-milad/`
2. Add a match object with the required fields
3. For Falopa Cup: title transfers on any loss (defender loses = new holder)
4. For Copa Pablo Milad: title only transfers if defender wins (the challenger becomes the new "worst" holder)
5. `pnpm script:next` prints a ready-to-paste JSON entry with `newHolderId` computed
