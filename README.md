<div align="center">
  <img src="icon.svg" width="84" height="84" alt="Session revisit icon">
  <h1>Session revisit</h1>
  <p><strong>Recent, back, and forward for DeepSeek Harness sessions.</strong></p>
  <p>
    <a href="README.zh.md">中文</a> ·
    <a href="https://github.com/FYZB2020/dsh-session-revisit/releases">Releases</a> ·
    <a href="https://github.com/FYZB2020/dsh-session-revisit/issues">Issues</a>
  </p>
  <p>
    <img alt="DeepSeek Harness ^0.4.0-rc.1" src="https://img.shields.io/badge/DSH-%5E0.4.0--rc.1-385e9d?style=flat-square">
    <img alt="Version 0.2.0" src="https://img.shields.io/badge/version-0.2.0-3f7f8f?style=flat-square">
    <img alt="MIT License" src="https://img.shields.io/badge/license-MIT-4c7a5b?style=flat-square">
  </p>
</div>

![Session revisit controls and the Recent sessions panel](assets/preview-en.svg)

*Concept illustration of the header controls and the Recent sessions panel.*

Long DSH sessions have a way of multiplying. A quick check in another conversation becomes a hunt through the sidebar, and the conversation you were working on is suddenly hard to find.

**Session revisit** adds a small set of navigation controls to the top-right of every DSH conversation header. Go straight to the session where you last sent a real message or finished a turn, search the recent list, jump to the earliest session, or retrace your steps with Back and Forward.

## Highlights

- **One-click Recent** — go directly to the session where you last actually spoke or completed a turn.
- **A recent-sessions panel** — browse sessions in meaningful activity order, with each row tied to a session ID rather than a position in the list.
- **Search by title or workspace** — narrow the panel without leaving the keyboard.
- **Earliest session** — jump directly to the oldest session that is still available.
- **Back and Forward** — move through the real path you took across sessions, including switches made outside this plugin.
- **Signals, not noise** — hidden runtime context, streaming output, tool progress, and simple view changes never bump a session to the top.
- **A panel that waits for you** — while it is open, row order stays frozen. New activity is offered as a refresh instead of moving the target under your pointer.
- **Local by design** — navigation history lives in this browser only and is never uploaded.
- **Native to DSH** — theme-aware, responsive, keyboard accessible, and available in English and Simplified Chinese.

## Controls

```text
[ Recent ▾ ]   [ ← ]   [ → ]
```

| Control | What it does |
| --- | --- |
| **Recent** | Goes straight to the current top-ranked session. |
| **▾** | Opens the Recent sessions panel. |
| **Back** | Returns to the session you were viewing before the current one. |
| **Forward** | After going back, returns to where you came from. Choosing a different session starts a new route. |
| **Search** | Filters the open panel by session title or workspace name. |
| **Earliest session** | Opens the oldest available, non-blank, non-archived conversation. It stays available at the bottom of the panel regardless of the search filter. |

The buttons carry visible labels, `aria-label`s, and tooltips. Inside the panel, `Esc` closes it, the up and down arrow keys move between session rows, and `Tab` navigates normally. Switching sessions changes only what is on screen — it does not stop a running turn or touch the draft in the composer.

## What counts as “recent”?

A session rises to the top when **you send a real user message**, or when **a turn ends** (completed or interrupted). This ordering comes from the host-side session projection `sessionRevisit`, which folds only:

- `user/message` events where `source.kind === 'user'`
- `turn/end` events

Runtime-injected context such as `runtime-context` or a skill catalogue is written with the user role, so a naive “latest message” sort would treat it as new human activity. Session revisit deliberately ignores it. Merely opening a conversation, reading streamed output, watching tool progress, renaming or pinning a session, or archiving a session does not count as new activity either.

Because the ranking is derived from the session projection, historical sessions get the same ordering after a reload instead of depending on what happened to be observed in the current window.

### Why the panel does not jump under your cursor

When you open the panel, it takes a snapshot of the current rows, their order, and their status badges. If something changes while it is open, the hint at the top becomes **New activity — refresh list**. Only a refresh adopts the new order and latest statuses. Every row targets a session ID, not a row index. The standalone **Recent** button always goes to the live first-place session.

## Install

**Requirements:** DeepSeek Harness `^0.4.0-rc.1` with the DSH web/desktop client. DSH 0.3 users should keep `0.1.0`; `0.2.0` updates the client services for the DSH 0.4 API.

1. Download `dsh-session-revisit-0.2.0.tgz` from [Releases](https://github.com/FYZB2020/dsh-session-revisit/releases).
2. In DSH, open **Plugin management → Add local plugin** and select the `.tgz` file.
3. Enable **Session revisit**. The controls appear in the header of any existing conversation.

The tarball already bundles the host’s only runtime dependency, `zod`, along with the client UI, localizations, and icon. You do **not** need to run `npm install`, build anything, or stay online for the plugin to work.

To remove it, disable or uninstall **Session revisit** in plugin management. Disabling removes the controls and stops the host projection; it does not delete your local navigation history. Re-enabling picks the history up again.

## Privacy and boundaries

- **History stays local.** Back/Forward history is capped at the last **50 steps** and stored in `localStorage` under `dsh.session-revisit.history.v1`. It is not written into a session and is not uploaded anywhere. The plugin itself makes no network requests.
- **Context is not navigation.** Hidden runtime context, skill catalogues, streaming chunks, tool progress, view-only opens, renames, and archive actions do not reorder the list.
- **Only real conversations are listed.** Blank sessions, archived sessions, sub-agent sessions, and side sessions are left out of the Recent panel and are not chosen as the earliest session. If a Back/Forward target is archived, deleted, or no longer visible, it is skipped with a short notice.
- **No DOM scraping, no core patches.** The client uses DSH’s official Session, Workspace, Session Status, Locale, and Slot services. It does not read other plugins’ DOM or modify DSH itself.
- **Resize behavior.** Changing the window size closes the panel; open it again to continue. On narrow windows the Recent button collapses to its clock icon and still opens the panel.

## How it works

```text
DSH session events
  └─ user/message (source.kind === 'user') + turn/end
        └─ Host projection: sessionRevisit
              └─ Client: Recent / panel / Back / Forward
                    └─ uiWorkspace.openSession(sessionId)
```

- **Host half — `index.js`** registers the `sessionRevisit` session projection and folds real-user messages and `turn/end` events into last-activity timestamps. It is a projection, not a second database.
- **Client half — `client.js`** contributes the header controls through the `conversation.session.header.utilities` slot and the overlay through `shell.overlay`. The client reads session and workspace state from official services and opens a conversation with `uiWorkspace.openSession`.
- **Built-in UI text** ships in English and Simplified Chinese; other locales fall back to English. The controls follow the host theme in light and dark modes.

### Project layout

| Path | Purpose |
| --- | --- |
| `index.js` | Host-side `sessionRevisit` projection (plain ESM). |
| `client.js` | Browser controls, recently-used panel, and navigation store. |
| `locale/en.json`, `locale/zh.json` | Plugin metadata shown in DSH. |
| `cordis.patch.yml` | DSH bundle patch that registers the plugin as `session-revisit`. |
| `icon.svg` | Plugin icon. |
| `assets/preview-*.svg` | README illustrations. |
| `tests/*.test.mjs` | Projection and client-compatibility regression tests. |

There is no build step: the client is loaded through DSH’s module loader and the host entry is plain ESM.

## Status

Version **0.2.0** — compatibility update for DeepSeek Harness 0.4. See [CHANGELOG.md](CHANGELOG.md).

Found a bug or have an idea? Please [open an issue](https://github.com/FYZB2020/dsh-session-revisit/issues). Include your DSH version, the steps to reproduce, and what you expected to happen.

## License

[MIT](LICENSE) © 2026 FYZB2020
