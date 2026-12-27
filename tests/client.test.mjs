import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')

function loadClientModule() {
  let loaded
  const react = {
    createElement: () => null,
    Fragment: Symbol('Fragment'),
    useState: value => [value, () => {}],
    useEffect: () => {},
    useRef: value => ({ current: value }),
  }
  const sandbox = {
    window: {
      __ModuleLoader__: { load: definition => { loaded = definition } },
      localStorage: { getItem: () => null, setItem: () => {} },
      innerWidth: 1280,
      innerHeight: 800,
      addEventListener: () => {},
      removeEventListener: () => {},
    },
  }
  vm.runInNewContext(source, sandbox, { filename: 'client.js' })
  assert.equal(loaded.id, 'dsh-session-revisit')
  return loaded.factory(name => {
    if (name === 'react') return react
    throw new Error(`unexpected client dependency: ${name}`)
  })
}

test('client declares the DSH 0.4 uiSession service and nested status provider', () => {
  const plugin = loadClientModule()
  assert.deepEqual([...plugin.inject].sort(), [
    'locale',
    'sessions',
    'slots',
    'uiSession',
    'uiSession:sessionStatus',
    'uiWorkspace',
    'workspaces',
  ].sort())
  assert.equal(plugin.inject.includes('uiSession.sessionStatus'), false)
  assert.ok(typeof plugin.apply === 'function')
})

test('client reads session status from the uiSession service, not a dotted service name', () => {
  assert.ok(source.includes("ctx.uiSession.sessionStatus"))
  assert.equal(source.includes("ctx.get('uiSession.sessionStatus')"), false)
  assert.equal(source.includes("ctx.get('uiSession:sessionStatus')"), false)
  assert.ok(source.includes("'uiSession:sessionStatus'"))
})

test('client subscribes to official slots and disposes through Cordis effects', () => {
  assert.ok(source.includes("conversation.session.header.utilities"))
  assert.ok(source.includes("'shell.overlay'"))
  assert.ok(source.includes("ctx.slots.inject("))
  assert.ok(source.includes("ctx.effect("))
  assert.ok(source.includes("ctx.locale.register("))
  assert.equal(source.includes('document.querySelector'), false)
  assert.equal(source.includes('fetch('), false)
})
