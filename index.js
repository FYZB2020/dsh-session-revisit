/**
 * Host half of dsh-session-revisit.
 *
 * Adds one client-visible, checkpointed Session projection. It folds only the
 * two durable instants that make a conversation recent for a person:
 * sending a human user message (`source.kind === 'user'`), or a turn reaching
 * its end state. Runtime-injected user-role context, opening a Session,
 * streaming, tool progress, renaming, and pinning do not change either value.
 */
import { z } from 'zod'

export const KEY = 'sessionRevisit'
// Version 2 excludes runtime-injected user-role context from human activity.
export const STATE_VERSION = 2
export const inject = ['sessionProjections']

const timestamp = z.number().finite().nonnegative()
const activitySchema = z.object({
  createdAt: timestamp,
  lastUserAt: timestamp,
  lastTurnEndAt: timestamp,
  lastMeaningfulAt: timestamp,
})

/**
 * Create the initial activity state for one Session.
 * @param {import('@deepseek-ai/dsh-session').SessionHeader} header - durable header.
 * @returns {{createdAt:number,lastUserAt:number,lastTurnEndAt:number,lastMeaningfulAt:number}} initial state.
 */
export function initialActivity(header) {
  const createdAt = Number.isFinite(header?.createdAt) && header.createdAt >= 0 ? header.createdAt : 0
  return { createdAt, lastUserAt: 0, lastTurnEndAt: 0, lastMeaningfulAt: 0 }
}

/**
 * Fold one committed Session event into the activity state.
 * Events unrelated to sending or completing work return the same reference.
 * @param {{createdAt:number,lastUserAt:number,lastTurnEndAt:number,lastMeaningfulAt:number}} state - prior state.
 * @param {{type:string,time:number}} event - committed Session event.
 * @returns {typeof state} next state, or the same state for ignored events.
 */
export function foldActivity(state, event) {
  if (event?.type !== 'user/message' && event?.type !== 'turn/end') return state
  if (!Number.isFinite(event.time) || event.time < 0) return state
  if (event.type === 'user/message') {
    // DSH also logs model-visible runtime context as user/message events.
    // Only a human prompt advances the conversation's recent-activity time.
    if (event.data?.source?.kind !== 'user') return state
    if (event.time <= state.lastUserAt && event.time <= state.lastMeaningfulAt) return state
    const lastUserAt = Math.max(state.lastUserAt, event.time)
    return {
      ...state,
      lastUserAt,
      lastMeaningfulAt: Math.max(state.lastMeaningfulAt, lastUserAt),
    }
  }
  if (event.time <= state.lastTurnEndAt && event.time <= state.lastMeaningfulAt) return state
  const lastTurnEndAt = Math.max(state.lastTurnEndAt, event.time)
  return {
    ...state,
    lastTurnEndAt,
    lastMeaningfulAt: Math.max(state.lastMeaningfulAt, lastTurnEndAt),
  }
}

/**
 * Build the definition registered with the Host projection registry.
 * @returns {object} projection definition with a summary-visible client view.
 */
export function activityDefinition() {
  return {
    key: KEY,
    stateSchema: activitySchema,
    stateVersion: STATE_VERSION,
    init: (header) => initialActivity(header),
    apply: foldActivity,
    wire: {
      viewSchema: activitySchema,
      view: state => state,
      summary: true,
    },
  }
}

/**
 * Register the projection on the Host. The registration is owned by this
 * plugin's fiber, so disabling or unloading the plugin removes its live unit.
 * @param {import('@deepseek-ai/cordis').Context} ctx - Host plugin context.
 * @returns {Promise<void>} resolves after the unit is installed.
 */
export async function apply(ctx) {
  await ctx.sessionProjections.register(activityDefinition())
}
