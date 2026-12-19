# Changelog

All notable changes to **Session revisit** are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/).

## [0.1.0] — 2026-12-19

First public release.

### Added

- Header controls in existing DSH conversations: **Recent**, **Back**, and **Forward**.
- Recent sessions panel with title/workspace search, activity badges, and a frozen row order that offers an explicit refresh when new activity arrives.
- **Earliest session** shortcut that stays at the bottom of the panel.
- Host-side `sessionRevisit` projection that ranks sessions only by real user messages (`source.kind === 'user'`) and `turn/end`.
- Local Back/Forward history capped at 50 steps in `localStorage` (`dsh.session-revisit.history.v1`).
- English and Simplified Chinese built-in UI text; host theme support and a compact narrow-window control.
- Keyboard support: `Esc` closes the panel; arrow keys move through session rows.

[0.1.0]: https://github.com/FYZB2020/dsh-session-revisit/releases/tag/v0.1.0
