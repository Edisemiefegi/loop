---
description: learned preferences, project conventions, and Do-Not-Repeat rules
budget_tokens: 2000
---
# Cerebrum

> OpenWolf's learning memory. Updated automatically as the AI learns from interactions.
> Do not edit manually unless correcting an error.
> Last updated: 2026-12-04

## User Preferences

<!-- How the user likes things done. Code style, tools, patterns, communication. -->

## Key Learnings

- **Project:** loopee
- **Description:** This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Do-Not-Repeat

- NEVER write test/sample data into a running app you did not start yourself with empty VITE_SUPABASE_URL/ANON_KEY. If the test port is busy, stop and check the process env first (ps eww <pid>). On 2026-12-04 a Supabase-connected server on 5174 synced seeded test data over the user's real account (brands, pieces, posts). Recovered from a browser localStorage copy.
- Don't add features or UI the user didn't ask for (they removed iPhone Shortcut sharing, Paste a link and the + menu Reminder). For new features, show mockups and wait for a go-ahead before building.
- Keep screens calm: prefer one card with a progress line and rows over stacks of big-number cards and coloured banners.

<!-- Mistakes made and corrected. Each entry prevents the same mistake recurring. -->
<!-- Format: [YYYY-MM-DD] Description of what went wrong and what to do instead. -->

## Decision Log

<!-- Significant technical decisions with rationale. Why X was chosen over Y. -->
