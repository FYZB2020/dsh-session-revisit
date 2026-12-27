/**
 * Browser half of dsh-session-revisit.
 *
 * The header controls and the popover both live in official Client slots.
 * Conversation data comes from the Session and Workspace controllers; opening
 * a conversation uses uiWorkspace.openSession. No other plugin's DOM is read.
 */
window.__ModuleLoader__.load({
  id: 'dsh-session-revisit',
  factory(require) {
    'use strict'

    const React = require('react')
    const h = React.createElement
    const NS = 'sessionRevisit'
    const PROJECTION_KEY = 'sessionRevisit'
    const STORAGE_KEY = 'dsh.session-revisit.history.v1'
    const HISTORY_LIMIT = 50
    const NOTICE_MS = 2800

    const en = {
      recent: 'Recent',
      openRecent: 'Show recent sessions',
      latestTitle: 'Go to the latest session',
      back: 'Back',
      backTitle: 'Go back to the previous session',
      forward: 'Forward',
      forwardTitle: 'Go forward',
      panelTitle: 'Recent sessions',
      close: 'Close',
      searchLabel: 'Search recent sessions',
      searchPlaceholder: 'Search by title or workspace',
      orderHint: 'Ordered by latest message or finished task',
      stale: 'New activity — refresh list',
      noResults: 'No matching sessions',
      noSessions: 'No sessions available',
      earliest: 'Earliest session',
      earliestTitle: 'Go to the earliest session',
      alreadyLatest: 'Already on the latest session',
      alreadyEarliest: 'Already on the earliest session',
      noEarlier: 'Nothing to go back to',
      noLater: 'Nothing to go forward to',
      unavailable: 'That session is no longer available; skipped it',
      openFailed: 'Could not open that session',
      current: 'Current',
      running: 'Running',
      pending: 'Needs you',
      unread: 'Unread',
      untitled: 'Untitled session',
      ungrouped: 'Ungrouped',
    }

    const zh = {
      recent: '最近',
      openRecent: '展开最近会话',
      latestTitle: '回到最新会话',
      back: '返回',
      backTitle: '返回刚才的会话',
      forward: '前进',
      forwardTitle: '前进到返回前的会话',
      panelTitle: '最近会话',
      close: '关闭',
      searchLabel: '搜索最近会话',
      searchPlaceholder: '搜索标题或工作区',
      orderHint: '按最近发消息或结束任务的时间排序',
      stale: '有新动态，点击刷新列表',
      noResults: '没有匹配的会话',
      noSessions: '暂无可打开的会话',
      earliest: '最早的会话',
      earliestTitle: '打开最早的会话',
      alreadyLatest: '已是最新会话',
      alreadyEarliest: '已经在最早的会话',
      noEarlier: '没有可返回的会话',
      noLater: '没有可前进的会话',
      unavailable: '目标会话已不可用，已跳过',
      openFailed: '无法打开该会话',
      current: '当前',
      running: '进行中',
      pending: '待处理',
      unread: '未读',
      untitled: '未命名会话',
      ungrouped: '未分组',
    }

    const CSS = `
      .revisit-controls {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex: none;
        color: var(--dsw-alias-label-secondary);
        font-family: inherit;
        line-height: 1;
      }
      .revisit-cluster {
        display: inline-flex;
        align-items: center;
        height: 30px;
        box-sizing: border-box;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px;
        background: var(--dsw-alias-bg-layer-1);
        overflow: hidden;
      }
      .revisit-btn {
        appearance: none;
        -webkit-appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        height: 28px;
        padding: 0;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        cursor: pointer;
      }
      .revisit-primary {
        gap: 5px;
        padding: 0 7px 0 10px;
        border-radius: 999px 0 0 999px;
        font-size: 12.5px;
        font-weight: 500;
        white-space: nowrap;
      }
      .revisit-caret {
        width: 24px;
        border-left: 1px solid var(--dsw-alias-border-l1);
        border-radius: 0 999px 999px 0;
      }
      .revisit-history {
        width: 28px;
        height: 28px;
      }
      .revisit-btn:focus-visible,
      .revisit-icon-btn:focus-visible,
      .revisit-row:focus-visible,
      .revisit-stale:focus-visible,
      .revisit-earliest:focus-visible,
      .revisit-input:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: -2px;
      }
      .revisit-btn:not(:disabled):hover,
      .revisit-btn[aria-expanded='true'],
      .revisit-icon-btn:not(:disabled):hover {
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-layer-2);
      }
      .revisit-btn:disabled,
      .revisit-icon-btn:disabled {
        opacity: 0.36;
        cursor: default;
      }
      .revisit-panel {
        position: fixed;
        z-index: 1000;
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        width: min(388px, calc(100vw - 24px));
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        background: var(--dsw-alias-bg-overlay);
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 16px;
        box-shadow: var(--dsw-elevation-prominent, 0 16px 40px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent));
        font-family: inherit;
        text-align: left;
      }
      .revisit-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 14px 14px 10px 16px;
      }
      .revisit-heading {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        line-height: 20px;
        color: var(--dsw-alias-label-primary);
      }
      .revisit-icon-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 26px;
        height: 26px;
        padding: 0;
        border: 0;
        border-radius: 7px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
      }
      .revisit-search {
        position: relative;
        display: flex;
        align-items: center;
        margin: 0 12px 4px;
        color: var(--dsw-alias-label-secondary);
      }
      .revisit-search-icon {
        position: absolute;
        left: 10px;
        display: inline-flex;
        pointer-events: none;
      }
      .revisit-input {
        box-sizing: border-box;
        width: 100%;
        height: 34px;
        padding: 0 12px 0 32px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 9px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 12.5px;
        line-height: 18px;
        outline: none;
      }
      .revisit-input::placeholder {
        color: var(--dsw-alias-label-secondary);
        opacity: 0.72;
      }
      .revisit-input:focus-visible {
        border-color: var(--dsw-alias-brand-primary);
        outline: none;
      }
      .revisit-activity-slot {
        flex: none;
        height: 30px;
        margin: 0 12px 6px;
      }
      .revisit-order-hint,
      .revisit-stale {
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        width: 100%;
        height: 30px;
        margin: 0;
        padding: 0 10px;
        border: 0;
        border-radius: 8px;
        font: inherit;
        font-size: 11px;
        line-height: 16px;
        white-space: nowrap;
      }
      .revisit-order-hint {
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        text-overflow: ellipsis;
      }
      .revisit-stale {
        appearance: none;
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
        color: var(--dsw-alias-brand-primary);
        cursor: pointer;
      }
      .revisit-list {
        flex: 1 1 auto;
        min-height: 0;
        overflow-y: auto;
        padding: 0 6px 6px;
        --dsh-scrollbar-thumb: var(--dsw-alias-border-l2);
        --dsh-scrollbar-thumb-hover: var(--dsw-alias-label-secondary);
      }
      .revisit-row {
        appearance: none;
        display: flex;
        align-items: flex-start;
        gap: 12px;
        box-sizing: border-box;
        width: 100%;
        min-height: 54px;
        padding: 9px 10px;
        border: 0;
        border-radius: 10px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .revisit-row:hover {
        background: var(--dsw-alias-bg-layer-2);
      }
      .revisit-row.is-current {
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, transparent);
      }
      .revisit-row.is-current:hover {
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);
      }
      .revisit-row-main {
        display: flex;
        flex: 1 1 auto;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .revisit-row-titleline {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
      }
      .revisit-current-dot {
        flex: none;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--dsw-alias-brand-primary);
      }
      .revisit-row-title {
        overflow: hidden;
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 18px;
        font-weight: 500;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .revisit-row-meta {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px 6px;
        min-width: 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 11px;
        line-height: 16px;
      }
      .revisit-workspace {
        max-width: 170px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .revisit-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        padding: 1px 6px;
        border-radius: 999px;
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-secondary);
        font-size: 10px;
        line-height: 15px;
        white-space: nowrap;
      }
      .revisit-badge::before {
        content: '';
        width: 4px;
        height: 4px;
        border-radius: 50%;
        background: currentColor;
      }
      .revisit-badge.is-running::before {
        background: var(--dsw-alias-state-success-primary);
      }
      .revisit-badge.is-pending::before {
        background: var(--dsw-alias-state-warn-primary);
      }
      .revisit-badge.is-unread::before {
        background: var(--dsw-alias-brand-primary);
      }
      .revisit-row-time {
        flex: none;
        padding-top: 1px;
        color: var(--dsw-alias-label-secondary);
        font-size: 10.5px;
        line-height: 16px;
        white-space: nowrap;
      }
      .revisit-empty {
        margin: 0;
        padding: 26px 16px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12.5px;
        line-height: 18px;
        text-align: center;
      }
      .revisit-foot {
        flex: none;
        padding: 6px;
        border-top: 1px solid var(--dsw-alias-border-l1);
      }
      .revisit-earliest {
        appearance: none;
        display: flex;
        align-items: center;
        gap: 9px;
        box-sizing: border-box;
        width: 100%;
        min-height: 40px;
        padding: 6px 9px;
        border: 0;
        border-radius: 9px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        text-align: left;
        cursor: pointer;
      }
      .revisit-earliest:not(:disabled):hover {
        background: var(--dsw-alias-bg-layer-2);
        color: var(--dsw-alias-label-primary);
      }
      .revisit-earliest:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .revisit-earliest-icon {
        display: inline-flex;
        flex: none;
        color: var(--dsw-alias-brand-primary);
      }
      .revisit-earliest-body {
        display: flex;
        flex-direction: column;
        gap: 1px;
        min-width: 0;
      }
      .revisit-earliest-label {
        font-size: 12px;
        line-height: 16px;
        font-weight: 500;
      }
      .revisit-earliest-title {
        overflow: hidden;
        color: var(--dsw-alias-label-secondary);
        font-size: 10.5px;
        line-height: 15px;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .revisit-toast {
        position: fixed;
        left: 50%;
        bottom: 28px;
        z-index: 1001;
        max-width: min(440px, calc(100vw - 32px));
        box-sizing: border-box;
        padding: 9px 14px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 10px;
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        box-shadow: var(--dsw-elevation-prominent, 0 12px 32px color-mix(in srgb, var(--dsw-alias-label-primary) 16%, transparent));
        font: inherit;
        font-size: 12.5px;
        line-height: 18px;
        transform: translateX(-50%);
        pointer-events: none;
      }
      @container (max-width: 720px) {
        .revisit-primary {
          padding: 0 6px 0 8px;
        }
        .revisit-primary-label {
          display: none;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .revisit-btn,
        .revisit-icon-btn,
        .revisit-row,
        .revisit-earliest {
          transition: none;
        }
      }
    `

    function Icon({ name, size = 16 }) {
      let children
      if (name === 'clock') {
        children = [
          h('circle', { key: 'circle', cx: 12, cy: 12, r: 8.25 }),
          h('path', { key: 'hands', d: 'M12 7.4v5l3.1 1.9' }),
        ]
      } else if (name === 'chevron') {
        children = h('path', { d: 'm7.5 10 4.5 4.5 4.5-4.5' })
      } else if (name === 'back') {
        children = h('path', { d: 'M19 12H5m6-6-6 6 6 6' })
      } else if (name === 'forward') {
        children = h('path', { d: 'M5 12h14m-6-6 6 6-6 6' })
      } else if (name === 'search') {
        children = [
          h('circle', { key: 'circle', cx: 10.8, cy: 10.8, r: 6.3 }),
          h('path', { key: 'handle', d: 'm15.5 15.5 4 4' }),
        ]
      } else if (name === 'close') {
        children = h('path', { d: 'm6.5 6.5 11 11m0-11-11 11' })
      } else if (name === 'flag') {
        children = h('path', { d: 'M5.5 20.5V4.5m0 .5h12l-2.4 4 2.4 4h-12' })
      } else if (name === 'refresh') {
        children = h('path', { d: 'M20 8v5h-5M4 16v-5h5M6.3 8.7A7 7 0 0 1 19 10M17.7 15.3A7 7 0 0 1 5 14' })
      } else {
        children = h('circle', { cx: 12, cy: 12, r: 8 })
      }
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.65,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
        focusable: 'false',
        style: { display: 'block', flex: 'none' },
      }, children)
    }

    function useStore(store) {
      const [snapshot, setSnapshot] = React.useState(() => store.getSnapshot())
      React.useEffect(() => store.subscribe(() => setSnapshot(store.getSnapshot())), [store])
      return snapshot
    }

    function copyHistory(history) {
      return {
        current: history.current ?? null,
        back: [...history.back],
        forward: [...history.forward],
      }
    }

    function appendHistory(stack, id) {
      if (!id || stack[stack.length - 1] === id) return [...stack]
      const next = [...stack, id]
      return next.length > HISTORY_LIMIT ? next.slice(next.length - HISTORY_LIMIT) : next
    }

    function loadHistory() {
      const empty = { current: null, back: [], forward: [] }
      if (typeof window === 'undefined') return empty
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return empty
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object') return empty
        const current = typeof parsed.current === 'string' && parsed.current ? parsed.current : null
        const clean = (value) => {
          if (!Array.isArray(value)) return []
          const result = []
          for (const id of value) {
            if (typeof id !== 'string' || !id) continue
            if (result[result.length - 1] === id) continue
            result.push(id)
          }
          return result.slice(Math.max(0, result.length - HISTORY_LIMIT))
        }
        return { current, back: clean(parsed.back), forward: clean(parsed.forward) }
      } catch (_error) {
        return empty
      }
    }

    function saveHistory(history) {
      if (typeof window === 'undefined') return
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(history))
      } catch (_error) {
        // Navigation still works when storage is unavailable or full.
      }
    }

    function finiteTime(value) {
      return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0
    }

    function basename(path) {
      if (typeof path !== 'string' || !path) return ''
      const pieces = path.split(/[\\/]+/).filter(Boolean)
      return pieces.length > 0 ? pieces[pieces.length - 1] : path
    }

    function buildRows(list, workspaceSnapshot, statusMap, t) {
      const archived = new Set(workspaceSnapshot.archivedSessionIds || [])
      const workspaceBySession = new Map()
      for (const workspace of workspaceSnapshot.items || []) {
        for (const id of workspace.sessionIds || []) workspaceBySession.set(id, workspace)
      }
      const rank = new Map(list.ids.map((id, index) => [id, index]))
      const rows = []
      for (const id of list.ids) {
        const row = list.byId[id]
        if (!row || row.blank || archived.has(id)) continue
        if (row.origin === 'subagent' || row.origin === 'side') continue
        const activity = row.projectionValues && row.projectionValues[PROJECTION_KEY]
        const activityObject = activity && typeof activity === 'object' ? activity : null
        const lastUserAt = finiteTime(activityObject && activityObject.lastUserAt)
        const lastTurnEndAt = finiteTime(activityObject && activityObject.lastTurnEndAt)
        const lastMeaningfulAt = finiteTime(activityObject && activityObject.lastMeaningfulAt)
        const sortTime = Math.max(finiteTime(row.updatedAt), lastMeaningfulAt, lastUserAt, lastTurnEndAt)
        const createdAt = finiteTime(activityObject && activityObject.createdAt) || finiteTime(row.updatedAt) || sortTime
        const workspace = workspaceBySession.get(id)
        const rawTitle = typeof row.displayTitle === 'string' && row.displayTitle.trim()
          ? row.displayTitle.trim()
          : (typeof row.title === 'string' && row.title.trim() ? row.title.trim() : t('untitled'))
        const workspaceName = workspace && workspace.title
          ? workspace.title
          : (basename(row.cwd) || t('ungrouped'))
        const status = statusMap && typeof statusMap.get === 'function' ? statusMap.get(id) : undefined
        const running = row.running === true || Boolean(status && status.running === true)
        const badges = []
        if (running) badges.push({ kind: 'running', label: t('running') })
        if (status && status.pendingInteraction) badges.push({ kind: 'pending', label: t('pending') })
        if (!running && status && status.completionUnread) badges.push({ kind: 'unread', label: t('unread') })
        rows.push({
          id,
          title: rawTitle,
          workspaceId: workspace ? workspace.workspaceId : null,
          workspaceName,
          cwd: typeof row.cwd === 'string' ? row.cwd : '',
          sortTime,
          createdAt,
          lastUserAt,
          lastTurnEndAt,
          running,
          badges,
          rank: rank.get(id) ?? Number.MAX_SAFE_INTEGER,
        })
      }
      rows.sort((left, right) => {
        if (right.sortTime !== left.sortTime) return right.sortTime - left.sortTime
        if (left.rank !== right.rank) return left.rank - right.rank
        return left.id < right.id ? -1 : left.id > right.id ? 1 : 0
      })
      return rows
    }

    class RevisitStore {
      constructor(ctx, t) {
        this.ctx = ctx
        this.t = t
        this.sessions = ctx.get('sessions')
        this.workspaces = ctx.get('workspaces')
        this.uiWorkspace = ctx.get('uiWorkspace')
        this.locale = ctx.get('locale')
        // DSH 0.4 exposes session status on the uiSession service. The old
        // dotted Cordis service name silently resolved to undefined.
        this.sessionStatus = ctx.uiSession.sessionStatus
        this.listeners = new Set()
        this.liveRows = []
        this.liveById = new Map()
        this.ready = false
        this.history = loadHistory()
        this.panel = null
        this.panelStale = false
        this.query = ''
        this.anchor = null
        this.notice = null
        this.noticeSeq = 0
        this.noticeTimer = null
        this.triggerEl = null
        this.returnFocusEl = null
        this.disposed = false
        this.snapshot = this.buildSnapshot()
        this.refresh()
      }

      start() {
        const stops = [
          this.sessions.list.subscribe(() => this.refresh()),
          this.workspaces.list.subscribe(() => this.refresh()),
        ]
        if (this.sessionStatus) stops.push(this.sessionStatus.subscribe(() => this.refresh()))
        if (this.locale) stops.push(this.locale.subscribe(() => this.refresh()))
        return () => { for (const stop of stops) stop() }
      }

      getSnapshot() {
        return this.snapshot
      }

      subscribe(listener) {
        this.listeners.add(listener)
        return () => { this.listeners.delete(listener) }
      }

      signature(rows) {
        return rows.map(row => row.id + ':' + row.sortTime + ':' + row.badges.map(badge => badge.kind).join(',')).join('|')
      }

      earliestRow() {
        let earliest = null
        for (const row of this.liveRows) {
          if (!earliest || row.createdAt < earliest.createdAt || (row.createdAt === earliest.createdAt && row.id < earliest.id)) earliest = row
        }
        return earliest
      }

      availableTarget(stack, fromEnd) {
        if (!this.ready) return null
        if (fromEnd) {
          for (let index = stack.length - 1; index >= 0; index--) {
            if (this.liveById.has(stack[index])) return stack[index]
          }
        } else {
          for (let index = 0; index < stack.length; index++) {
            if (this.liveById.has(stack[index])) return stack[index]
          }
        }
        return null
      }

      buildSnapshot() {
        const earliest = this.earliestRow()
        const backTargetId = this.availableTarget(this.history.back, true)
        const forwardTargetId = this.availableTarget(this.history.forward, false)
        const frozenRows = this.panel ? this.panel.rows : []
        return {
          ready: this.ready,
          rows: this.liveRows,
          current: this.history.current ?? null,
          backTargetId,
          forwardTargetId,
          earliestId: earliest ? earliest.id : null,
          panelOpen: Boolean(this.panel),
          frozenRows,
          query: this.query,
          stale: this.panelStale,
          anchor: this.anchor,
          notice: this.notice,
        }
      }

      emit() {
        if (this.disposed) return
        this.snapshot = this.buildSnapshot()
        for (const listener of [...this.listeners]) listener()
      }

      refresh() {
        if (this.disposed) return
        const list = this.sessions.list.getSnapshot()
        const workspaceSnapshot = this.workspaces.list.getSnapshot()
        const statusMap = this.sessionStatus ? this.sessionStatus.getSnapshot() : undefined
        this.liveRows = buildRows(list, workspaceSnapshot, statusMap, this.t)
        this.liveById = new Map(this.liveRows.map(row => [row.id, row]))
        this.ready = list.phase === 'ready' && workspaceSnapshot.phase === 'ready'
        this.panelStale = Boolean(this.panel && this.signature(this.liveRows) !== this.panel.signature)
        this.emit()
      }

      persist() {
        saveHistory(copyHistory(this.history))
      }

      setTrigger(element) {
        this.triggerEl = element
      }

      isOwnControl(target) {
        return Boolean(this.triggerEl && target && this.triggerEl.contains(target))
      }

      reportVisible(sessionId) {
        if (this.disposed || !sessionId || this.history.current === sessionId) return
        const previous = this.history.current
        if (previous) {
          this.history.back = appendHistory(this.history.back, previous)
          this.history.forward = []
        }
        this.history.current = sessionId
        this.persist()
        this.emit()
      }

      notify(text) {
        if (this.disposed) return
        if (this.noticeTimer) clearTimeout(this.noticeTimer)
        this.noticeSeq += 1
        this.notice = { id: this.noticeSeq, text }
        this.noticeTimer = setTimeout(() => {
          if (this.disposed) return
          this.notice = null
          this.noticeTimer = null
          this.emit()
        }, NOTICE_MS)
        this.emit()
      }

      closePanel(focusTrigger) {
        const focusTarget = this.returnFocusEl || this.triggerEl
        this.returnFocusEl = null
        this.panel = null
        this.query = ''
        this.panelStale = false
        this.anchor = null
        this.emit()
        if (focusTrigger && focusTarget && typeof focusTarget.focus === 'function') {
          focusTarget.focus({ preventScroll: true })
        }
      }

      openPanel(rect, opener) {
        if (!this.ready || this.disposed) return
        this.panel = {
          ids: this.liveRows.map(row => row.id),
          rows: [...this.liveRows],
          signature: this.signature(this.liveRows),
        }
        this.returnFocusEl = opener || null
        this.panelStale = false
        this.query = ''
        this.anchor = {
          top: Math.round(rect.bottom + 8),
          right: Math.max(12, Math.round(window.innerWidth - rect.right)),
        }
        this.emit()
      }

      refreshPanel() {
        if (!this.panel) return
        this.panel = {
          ids: this.liveRows.map(row => row.id),
          rows: [...this.liveRows],
          signature: this.signature(this.liveRows),
        }
        this.panelStale = false
        this.emit()
      }

      setQuery(query) {
        this.query = query
        this.emit()
      }

      openTarget(target, previousHistory) {
        this.panel = null
        this.query = ''
        this.panelStale = false
        this.anchor = null
        this.returnFocusEl = null
        this.persist()
        this.emit()
        try {
          this.uiWorkspace.openSession(target)
        } catch (_error) {
          this.history = previousHistory
          this.persist()
          this.emit()
          this.notify(this.t('openFailed'))
        }
      }

      goLatest() {
        if (!this.ready) return
        const latest = this.liveRows[0]
        if (!latest) {
          this.notify(this.t('noSessions'))
          return
        }
        if (this.history.current === latest.id) {
          this.notify(this.t('alreadyLatest'))
          return
        }
        const previous = copyHistory(this.history)
        if (this.history.current) this.history.back = appendHistory(this.history.back, this.history.current)
        this.history.forward = []
        this.history.current = latest.id
        this.openTarget(latest.id, previous)
      }

      goBack() {
        if (!this.ready) return
        const previous = copyHistory(this.history)
        let skipped = false
        let target = null
        while (this.history.back.length > 0) {
          const candidate = this.history.back.pop()
          if (this.liveById.has(candidate)) {
            target = candidate
            break
          }
          skipped = true
        }
        if (!target) {
          this.persist()
          this.emit()
          this.notify(this.t(skipped ? 'unavailable' : 'noEarlier'))
          return
        }
        if (this.history.current) this.history.forward = appendHistory(this.history.forward, this.history.current)
        this.history.current = target
        this.openTarget(target, previous)
      }

      goForward() {
        if (!this.ready) return
        const previous = copyHistory(this.history)
        let skipped = false
        let target = null
        while (this.history.forward.length > 0) {
          const candidate = this.history.forward.pop()
          if (this.liveById.has(candidate)) {
            target = candidate
            break
          }
          skipped = true
        }
        if (!target) {
          this.persist()
          this.emit()
          this.notify(this.t(skipped ? 'unavailable' : 'noLater'))
          return
        }
        if (this.history.current) this.history.back = appendHistory(this.history.back, this.history.current)
        this.history.current = target
        this.openTarget(target, previous)
      }

      goTarget(id) {
        if (!this.ready) return
        if (!this.liveById.has(id)) {
          this.notify(this.t('unavailable'))
          return
        }
        if (this.history.current === id) {
          this.closePanel(false)
          return
        }
        const previous = copyHistory(this.history)
        if (this.history.current) this.history.back = appendHistory(this.history.back, this.history.current)
        this.history.forward = []
        this.history.current = id
        this.openTarget(id, previous)
      }

      goEarliest() {
        if (!this.ready) return
        const earliest = this.earliestRow()
        if (!earliest) {
          this.notify(this.t('noSessions'))
          return
        }
        if (this.history.current === earliest.id) {
          this.notify(this.t('alreadyEarliest'))
          return
        }
        this.goTarget(earliest.id)
      }

      dispose() {
        this.disposed = true
        if (this.noticeTimer) clearTimeout(this.noticeTimer)
        this.noticeTimer = null
        this.listeners.clear()
        this.triggerEl = null
        this.returnFocusEl = null
      }
    }

    function formatRelative(timestamp) {
      if (!timestamp) return ''
      const now = Date.now()
      const delta = timestamp - now
      const absolute = Math.abs(delta)
      if (absolute < 60_000) {
        try {
          return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(0, 'second')
        } catch (_error) {
          return ''
        }
      }
      let value = delta
      let unit = 'second'
      const direction = delta < 0 ? -1 : 1
      if (absolute < 3_600_000) {
        const minutes = Math.round(absolute / 60_000)
        if (minutes < 60) {
          value = direction * minutes
          unit = 'minute'
        } else {
          value = direction * Math.round(absolute / 3_600_000)
          unit = 'hour'
        }
      } else if (absolute < 86_400_000) {
        const hours = Math.round(absolute / 3_600_000)
        if (hours < 24) {
          value = direction * hours
          unit = 'hour'
        } else {
          value = direction * Math.round(absolute / 86_400_000)
          unit = 'day'
        }
      } else if (absolute < 7 * 86_400_000) {
        const days = Math.round(absolute / 86_400_000)
        if (days < 7) {
          value = direction * days
          unit = 'day'
        } else {
          try {
            return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(timestamp))
          } catch (_error) {
            return ''
          }
        }
      } else {
        try {
          const date = new Date(timestamp)
          const sameYear = date.getFullYear() === new Date(now).getFullYear()
          return new Intl.DateTimeFormat(undefined, sameYear
            ? { month: 'short', day: 'numeric' }
            : { year: 'numeric', month: 'short', day: 'numeric' }).format(date)
        } catch (_error) {
          return ''
        }
      }
      try {
        return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(value, unit)
      } catch (_error) {
        return ''
      }
    }

    function formatAbsolute(timestamp) {
      if (!timestamp) return ''
      try {
        return new Intl.DateTimeFormat(undefined, {
          year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit',
        }).format(new Date(timestamp))
      } catch (_error) {
        return new Date(timestamp).toLocaleString()
      }
    }

    function RevisitControls({ store, sessionId, t }) {
      const state = useStore(store)
      const rootRef = React.useRef(null)

      React.useEffect(() => {
        store.reportVisible(sessionId)
      }, [store, sessionId])

      const latest = state.rows[0]
      const backTarget = state.backTargetId ? state.rows.find(row => row.id === state.backTargetId) : null
      const forwardTarget = state.forwardTargetId ? state.rows.find(row => row.id === state.forwardTargetId) : null
      const backTitle = backTarget ? t('backTitle') + ': ' + backTarget.title : t('backTitle')
      const forwardTitle = forwardTarget ? t('forwardTitle') + ': ' + forwardTarget.title : t('forwardTitle')
      const latestTitle = latest ? t('latestTitle') + ': ' + latest.title : t('latestTitle')

      const setTrigger = (node) => {
        rootRef.current = node
        store.setTrigger(node)
      }

      const togglePanel = (event) => {
        if (state.panelOpen) {
          store.closePanel(false)
          return
        }
        if (rootRef.current) {
          store.openPanel(rootRef.current.getBoundingClientRect(), event.currentTarget)
        }
      }

      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        h('div', { key: 'controls', className: 'revisit-controls', ref: setTrigger, 'data-revisit-root': '' },
          h('div', { className: 'revisit-cluster' },
            h('button', {
              type: 'button',
              className: 'revisit-btn revisit-primary',
              title: latestTitle,
              'aria-label': latestTitle,
              disabled: !state.ready || !latest,
              onClick: () => store.goLatest(),
            }, h(Icon, { name: 'clock', size: 15 }), h('span', { className: 'revisit-primary-label' }, t('recent'))),
            h('button', {
              type: 'button',
              className: 'revisit-btn revisit-caret',
              title: t('openRecent'),
              'aria-label': t('openRecent'),
              'aria-haspopup': 'dialog',
              'aria-expanded': state.panelOpen,
              'aria-controls': state.panelOpen ? 'revisit-panel' : undefined,
              disabled: !state.ready,
              onClick: togglePanel,
            }, h(Icon, { name: 'chevron', size: 15 })),
          ),
          h('button', {
            type: 'button',
            className: 'revisit-btn revisit-history',
            title: backTitle,
            'aria-label': backTitle,
            disabled: !state.ready || !state.backTargetId,
            onClick: () => store.goBack(),
          }, h(Icon, { name: 'back', size: 16 })),
          state.forwardTargetId
            ? h('button', {
              type: 'button',
              className: 'revisit-btn revisit-history',
              title: forwardTitle,
              'aria-label': forwardTitle,
              onClick: () => store.goForward(),
            }, h(Icon, { name: 'forward', size: 16 }))
            : null,
        ),
      )
    }

    function RevisitOverlay({ store, t }) {
      const state = useStore(store)
      const panelRef = React.useRef(null)
      const open = state.panelOpen

      React.useEffect(() => {
        if (!open) return undefined
        const onPointerDown = (event) => {
          const target = event.target
          if (panelRef.current && panelRef.current.contains(target)) return
          if (store.isOwnControl(target)) return
          store.closePanel(false)
        }
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return
          event.preventDefault()
          event.stopPropagation()
          store.closePanel(true)
        }
        const onResize = () => store.closePanel(false)
        document.addEventListener('pointerdown', onPointerDown, true)
        document.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('resize', onResize)
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true)
          document.removeEventListener('keydown', onKeyDown, true)
          window.removeEventListener('resize', onResize)
        }
      }, [open, store])

      let panel = null
      if (open && state.anchor) {
        const query = state.query.trim().toLocaleLowerCase()
        const rows = query
          ? state.frozenRows.filter(row => (row.title + ' ' + row.workspaceName).toLocaleLowerCase().includes(query))
          : state.frozenRows
        const earliest = state.earliestId ? state.rows.find(row => row.id === state.earliestId) : null
        const maxHeight = Math.max(220, Math.min(520, window.innerHeight - state.anchor.top - 16))
        const onPanelKeyDown = (event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          if (!panelRef.current) return
          const focusable = [...panelRef.current.querySelectorAll('[data-revisit-row]:not(:disabled)')]
          if (focusable.length === 0) return
          const currentIndex = focusable.indexOf(document.activeElement)
          const nextIndex = event.key === 'ArrowDown'
            ? (currentIndex + 1) % focusable.length
            : (currentIndex <= 0 ? focusable.length - 1 : currentIndex - 1)
          event.preventDefault()
          focusable[nextIndex].focus()
        }

        panel = h('section', {
          key: 'panel',
          ref: panelRef,
          id: 'revisit-panel',
          className: 'revisit-panel',
          role: 'dialog',
          'aria-label': t('panelTitle'),
          style: { top: state.anchor.top + 'px', right: state.anchor.right + 'px', maxHeight: maxHeight + 'px' },
          onKeyDown: onPanelKeyDown,
          'data-revisit-panel': '',
        },
          h('div', { className: 'revisit-head' },
            h('h2', { className: 'revisit-heading' }, t('panelTitle')),
            h('button', {
              type: 'button',
              className: 'revisit-icon-btn',
              title: t('close'),
              'aria-label': t('close'),
              onClick: () => store.closePanel(true),
            }, h(Icon, { name: 'close', size: 16 })),
          ),
          h('div', { className: 'revisit-search' },
            h('span', { className: 'revisit-search-icon' }, h(Icon, { name: 'search', size: 15 })),
            h('input', {
              type: 'search',
              className: 'revisit-input',
              value: state.query,
              placeholder: t('searchPlaceholder'),
              'aria-label': t('searchLabel'),
              autoFocus: true,
              spellCheck: false,
              onChange: event => store.setQuery(event.target.value),
            }),
          ),
          h('div', { className: 'revisit-activity-slot' },
            state.stale
              ? h('button', { type: 'button', className: 'revisit-stale', onClick: () => store.refreshPanel() },
                h(Icon, { name: 'refresh', size: 14 }), t('stale'))
              : h('div', { className: 'revisit-order-hint' }, t('orderHint')),
          ),
          h('div', { className: 'revisit-list' },
            rows.length === 0
              ? h('p', { className: 'revisit-empty' }, t(query ? 'noResults' : 'noSessions'))
              : rows.map(row => {
                const current = row.id === state.current
                const absolute = formatAbsolute(row.sortTime)
                return h('button', {
                  key: row.id,
                  type: 'button',
                  className: 'revisit-row' + (current ? ' is-current' : ''),
                  'data-revisit-row': '',
                  'aria-current': current ? 'true' : undefined,
                  title: row.title + ' · ' + row.workspaceName + ' · ' + absolute,
                  onClick: () => store.goTarget(row.id),
                },
                  h('span', { className: 'revisit-row-main' },
                    h('span', { className: 'revisit-row-titleline' },
                      current ? h('span', { className: 'revisit-current-dot', 'aria-hidden': true }) : null,
                      h('span', { className: 'revisit-row-title' }, row.title),
                    ),
                    h('span', { className: 'revisit-row-meta' },
                      h('span', { className: 'revisit-workspace' }, row.workspaceName),
                      current ? h('span', { className: 'revisit-badge is-unread' }, t('current')) : null,
                      row.badges.map(badge => h('span', {
                        key: badge.kind,
                        className: 'revisit-badge is-' + badge.kind,
                      }, badge.label)),
                    ),
                  ),
                  h('time', { className: 'revisit-row-time', dateTime: new Date(row.sortTime).toISOString(), title: absolute }, formatRelative(row.sortTime)),
                )
              }),
          ),
          h('div', { className: 'revisit-foot' },
            h('button', {
              type: 'button',
              className: 'revisit-earliest',
              disabled: !earliest,
              title: earliest ? t('earliestTitle') + ': ' + earliest.title + ' · ' + formatAbsolute(earliest.createdAt) : t('earliestTitle'),
              'aria-label': earliest ? t('earliestTitle') + ': ' + earliest.title : t('earliestTitle'),
              onClick: () => store.goEarliest(),
            },
              h('span', { className: 'revisit-earliest-icon' }, h(Icon, { name: 'flag', size: 17 })),
              h('span', { className: 'revisit-earliest-body' },
                h('span', { className: 'revisit-earliest-label' }, t('earliest')),
                earliest
                  ? h('span', { className: 'revisit-earliest-title' }, earliest.title + ' · ' + formatAbsolute(earliest.createdAt))
                  : h('span', { className: 'revisit-earliest-title' }, t('noSessions')),
              ),
            ),
          ),
        )
      }

      return h(React.Fragment, null,
        h('style', { key: 'style' }, CSS),
        panel,
        h('div', { key: 'live', className: 'revisit-live-region', role: 'status', 'aria-live': 'polite', 'aria-atomic': true },
          state.notice ? h('div', { className: 'revisit-toast' }, state.notice.text) : null),
      )
    }

    return {
      inject: ['slots', 'sessions', 'workspaces', 'uiWorkspace', 'locale', 'uiSession', 'uiSession:sessionStatus'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, {
          zh, en, ja: en, es: en, fr: en, de: en, ru: en, pt: en,
        }), 'session-revisit: dictionaries')
        const t = ctx.locale.bind(NS)
        const store = new RevisitStore(ctx, t)
        ctx.effect(() => {
          const stop = store.start()
          return () => {
            stop()
            store.dispose()
          }
        }, 'session-revisit: history store')

        ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
          name: 'conversation.session.header.utilities',
          id: 'session-revisit',
          order: 0,
          locale: NS,
          inject: sessionId => ({ store, sessionId }),
        }, RevisitControls))

        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'session-revisit-overlay',
          locale: NS,
          inject: () => ({ store }),
        }, RevisitOverlay))
      },
    }
  },
})
