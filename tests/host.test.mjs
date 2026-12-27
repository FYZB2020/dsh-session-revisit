import test from 'node:test'
import assert from 'node:assert/strict'
import {
  KEY,
  STATE_VERSION,
  activityDefinition,
  foldActivity,
  initialActivity,
} from '../index.js'

test('host projection identity and wire contract', () => {
  assert.equal(KEY, 'sessionRevisit')
  assert.equal(STATE_VERSION, 2)
  const definition = activityDefinition()
  assert.equal(definition.key, KEY)
  assert.equal(definition.stateVersion, STATE_VERSION)
  assert.equal(definition.wire.summary, true)
  assert.deepEqual(definition.wire.view({ lastMeaningfulAt: 5 }), { lastMeaningfulAt: 5 })
  assert.equal(definition.wire.viewSchema, definition.stateSchema)
})

test('initial activity keeps a valid creation time and starts with no activity', () => {
  assert.deepEqual(initialActivity({ createdAt: 123 }), {
    createdAt: 123,
    lastUserAt: 0,
    lastTurnEndAt: 0,
    lastMeaningfulAt: 0,
  })
  assert.deepEqual(initialActivity({ createdAt: -1 }), {
    createdAt: 0,
    lastUserAt: 0,
    lastTurnEndAt: 0,
    lastMeaningfulAt: 0,
  })
})

test('real user messages advance both lastUserAt and lastMeaningfulAt', () => {
  const state = initialActivity({ createdAt: 1 })
  const next = foldActivity(state, {
    type: 'user/message',
    time: 20,
    data: { source: { kind: 'user' } },
  })
  assert.deepEqual(next, {
    createdAt: 1,
    lastUserAt: 20,
    lastTurnEndAt: 0,
    lastMeaningfulAt: 20,
  })
})

test('runtime-injected user-role context is ignored without allocating state', () => {
  const state = { createdAt: 1, lastUserAt: 20, lastTurnEndAt: 0, lastMeaningfulAt: 20 }
  for (const kind of ['runtime-context', 'skill-catalogue', 'plugin']) {
    const next = foldActivity(state, {
      type: 'user/message',
      time: 30,
      data: { source: { kind } },
    })
    assert.equal(next, state)
  }
})

test('turn/end advances activity and older or malformed events are ignored', () => {
  const state = { createdAt: 1, lastUserAt: 20, lastTurnEndAt: 0, lastMeaningfulAt: 20 }
  const next = foldActivity(state, { type: 'turn/end', time: 25 })
  assert.deepEqual(next, { createdAt: 1, lastUserAt: 20, lastTurnEndAt: 25, lastMeaningfulAt: 25 })
  assert.equal(foldActivity(next, { type: 'turn/end', time: 24 }), next)
  assert.equal(foldActivity(next, { type: 'user/message', time: 19, data: { source: { kind: 'user' } } }), next)
  assert.equal(foldActivity(next, { type: 'turn/end', time: -1 }), next)
  assert.equal(foldActivity(next, { type: 'tool/progress', time: 99 }), next)
})

test('activity schema rejects negative and non-finite timestamps', () => {
  const { stateSchema } = activityDefinition()
  assert.equal(stateSchema.parse({ createdAt: 1, lastUserAt: 2, lastTurnEndAt: 3, lastMeaningfulAt: 3 }).lastMeaningfulAt, 3)
  assert.throws(() => stateSchema.parse({ createdAt: -1, lastUserAt: 0, lastTurnEndAt: 0, lastMeaningfulAt: 0 }))
  assert.throws(() => stateSchema.parse({ createdAt: Infinity, lastUserAt: 0, lastTurnEndAt: 0, lastMeaningfulAt: 0 }))
})

test('host registration installs the projection on the calling context', async () => {
  const { apply } = await import('../index.js')
  let registered
  await apply({ sessionProjections: { register: async definition => { registered = definition } } })
  assert.equal(registered.key, 'sessionRevisit')
  assert.equal(registered.stateVersion, 2)
})
