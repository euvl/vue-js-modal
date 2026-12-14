/**
 * Dynamic modals: $modal.show(Component, props, modalProps, events, slots)
 * renders through the ModalsContainer that the plugin mounts into <body>.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { createApp, h } from 'vue'
import {
  createModalVue,
  keyup,
  setViewport,
  settle
} from '../__tests__/helpers'

let app
let root

const Content = {
  name: 'Content',
  props: ['text'],
  emits: ['close'],
  render() {
    return h('div', { class: 'content' }, [
      h('span', { class: 'text' }, this.text),
      this.$slots.footer?.({ answer: 42 }),
      h('button', {
        class: 'close',
        onClick: () => this.$emit('close', { via: 'button' })
      })
    ])
  }
}

/** The dynamic modals the container renders, with the props they get. */
const containerModals = () =>
  (
    document.getElementById('modals-container')?.__vueParentComponent.subTree
      .children ?? []
  ).map(vnode => ({ modalAttrs: vnode.props }))

beforeEach(() => {
  setViewport(1000, 800)
  const { plugin } = createModalVue({ dynamicDefaults: { draggable: true } })
  app = createApp({ render: () => h('div') }).use(plugin)
  root = app.mount(document.createElement('div'))
})

afterEach(() => {
  app.unmount()
  document.body.innerHTML = ''
})

describe('dynamic modals', () => {
  it('isOpen(name) guards against showing the same modal twice (#810)', async () => {
    const showOnce = () => {
      if (!root.$modal.isOpen('profile')) {
        root.$modal.show(Content, { text: 'hi' }, { name: 'profile' })
      }
    }

    showOnce()
    showOnce() // same tick: queued, not rendered yet
    await settle()
    showOnce()
    await settle()

    expect(containerModals()).toHaveLength(1)
    expect(root.$modal.isOpen('profile')).toBe(true)

    root.$modal.hide('profile')
    await settle()
    expect(root.$modal.isOpen('profile')).toBe(false)
  })

  it('renders the component with its props inside a modal', async () => {
    root.$modal.show(Content, { text: 'hello' })
    await settle()

    const modal = document.querySelector('.vm--modal')
    expect(modal.querySelector('.text').textContent).toBe('hello')
    expect(containerModals()).toHaveLength(1)
  })

  it('generates a unique name unless one is given', async () => {
    root.$modal.show(Content)
    root.$modal.show(Content, {}, { name: 'named' })
    await settle()

    const [first, second] = containerModals()
    expect(first.modalAttrs.name).toMatch(/^dynamic_modal_\d+$/)
    expect(second.modalAttrs.name).toBe('named')
  })

  // 2.0.1 contract: show(component, props, modalProps, events). An
  // unreleased change had moved modalProps to 4th place.
  it('takes modal props as the 3rd argument, like 2.0.1', async () => {
    root.$modal.show(
      Content,
      { text: 'hi' },
      { name: 'compat', height: 'auto' }
    )
    await settle()

    expect(containerModals()[0].modalAttrs).toMatchObject({
      name: 'compat',
      height: 'auto'
    })
    expect(document.querySelector('.text').textContent).toBe('hi')
  })

  it('merges dynamicDefaults under per-call modal props', async () => {
    root.$modal.show(Content, {}, { width: 300 })
    await settle()

    expect(containerModals()[0].modalAttrs).toMatchObject({
      draggable: true,
      width: 300
    })
  })

  it('forwards modal events to the caller', async () => {
    const opened = vi.fn()
    root.$modal.show(Content, {}, {}, { opened })
    await settle()

    expect(opened).toHaveBeenCalledWith(
      expect.objectContaining({ state: 'opened' })
    )
  })

  it('renders scoped slots passed as functions (5th argument)', async () => {
    root.$modal.show(
      Content,
      {},
      {},
      {},
      {
        footer: ({ answer }) => h('i', `answer ${answer}`)
      }
    )
    await settle()

    expect(document.querySelector('.content i').textContent).toBe('answer 42')
  })

  it('closes and removes itself when the component emits "close"', async () => {
    const beforeClose = vi.fn()
    root.$modal.show(Content, {}, {}, { 'before-close': beforeClose })
    await settle()

    document.querySelector('.content .close').click()
    await settle()

    expect(beforeClose).toHaveBeenCalledWith(
      expect.objectContaining({ params: { via: 'button' } })
    )
    expect(containerModals()).toHaveLength(0)
    expect(document.querySelector('.content')).toBeNull()
  })

  it('survives being re-shown while it is closing', async () => {
    root.$modal.show(Content, {}, { name: 'dyn' })
    await settle()

    root.$modal.hide('dyn')
    root.$modal.show('dyn')
    await settle(12)

    expect(containerModals()).toHaveLength(1)
    expect(document.querySelector('.content')).not.toBeNull()
  })

  it('removes a modal whose before-open was cancelled', async () => {
    root.$modal.show(Content, {}, {}, { 'before-open': e => e.cancel() })
    await settle()

    expect(containerModals()).toHaveLength(0)
    expect(document.querySelector('#modals-container .vm--container')).toBe(
      null
    )
  })

  it('removes a modal hidden in the same tick it was shown', async () => {
    root.$modal.show(Content, {}, { name: 'quick' })
    await root.$nextTick()
    root.$modal.hide('quick')
    await settle()

    expect(containerModals()).toHaveLength(0)
  })

  it('hideAll() removes every dynamic modal', async () => {
    root.$modal.show(Content)
    root.$modal.show(Content)
    await settle()

    root.$modal.hideAll()
    await settle()

    expect(containerModals()).toHaveLength(0)
  })

  it('hideAll() runs the normal close lifecycle', async () => {
    const closed = vi.fn()
    root.$modal.show(Content, {}, {}, { closed })
    await settle()

    root.$modal.hideAll()
    await settle()

    expect(closed).toHaveBeenCalled()
  })
})

describe('open()', () => {
  it('resolves with what the component closes with', async () => {
    const handle = root.$modal.open(Content, { text: 'Delete?' })
    await settle()

    expect(document.querySelector('.text').textContent).toBe('Delete?')
    document.querySelector('.close').click()

    await expect(handle).resolves.toEqual({ via: 'button' })
    await settle()
    expect(containerModals()).toHaveLength(0)
  })

  it('handle.close(value) closes it and resolves with value', async () => {
    const handle = root.$modal.open(Content)
    await settle()

    expect(root.$modal.isOpen(handle.name)).toBe(true)
    handle.close(true)

    await expect(handle).resolves.toBe(true)
    expect(root.$modal.isOpen(handle.name)).toBe(false)
  })

  it('hide(name, value) resolves with value', async () => {
    const handle = root.$modal.open(Content, {}, { name: 'confirm' })
    await settle()

    expect(handle.name).toBe('confirm')
    root.$modal.hide('confirm', 'from outside')

    await expect(handle).resolves.toBe('from outside')
  })

  it('resolves with undefined on Escape and hideAll()', async () => {
    const escaped = root.$modal.open(Content)
    await settle()
    keyup(window, 27, 'Escape')
    await expect(escaped).resolves.toBeUndefined()

    const hidden = root.$modal.open(Content)
    await settle()
    root.$modal.hideAll()
    await expect(hidden).resolves.toBeUndefined()
  })

  it('applies modal props over dynamicDefaults, with listeners', async () => {
    const opened = vi.fn()
    root.$modal.open(Content, {}, { width: 321, onOpened: opened })
    await settle()

    expect(containerModals()[0].modalAttrs).toMatchObject({
      width: 321,
      draggable: true
    })
    expect(opened).toHaveBeenCalled()
  })

  it('resolves with undefined when before-open cancels it', async () => {
    const handle = root.$modal.open(
      Content,
      {},
      {
        onBeforeOpen: event => event.cancel()
      }
    )

    await expect(handle).resolves.toBeUndefined()
    expect(containerModals()).toHaveLength(0)
  })

  it('stays pending while before-close cancels the close', async () => {
    const handle = root.$modal.open(
      Content,
      {},
      {
        onBeforeClose: event => event.cancel()
      }
    )
    await settle()
    const settled = vi.fn()
    handle.then(settled)

    handle.close(true)
    await settle()

    expect(settled).not.toHaveBeenCalled()
    expect(root.$modal.isOpen(handle.name)).toBe(true)
  })

  it('resolves with undefined when the app unmounts', async () => {
    const handle = root.$modal.open(Content)
    await settle()

    app.unmount()
    app = createApp({ render: () => null }) // for afterEach

    await expect(handle).resolves.toBeUndefined()
  })

  it.each([
    ['a non-component', 42, undefined],
    ['a name no modal has', 'typo', 'typo']
  ])('warns and resolves with undefined for %s', async (_, arg, name) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const handle = root.$modal.open(arg)

    expect(warn).toHaveBeenCalled()
    await expect(handle).resolves.toBeUndefined()
    expect(handle.name).toBe(name)
    warn.mockRestore()
  })
})

it('the closed event carries what the modal was closed with', async () => {
  const closed = vi.fn()
  root.$modal.show(Content, {}, { name: 'p' }, { closed })
  await settle()

  root.$modal.hide('p', { reason: 'saved' })
  await settle()

  expect(closed.mock.calls[0][0].params).toEqual({ reason: 'saved' })
})

describe('closing dynamic modals before they open', () => {
  it('handle.close(value) in the same tick settles with value, nothing opens', async () => {
    const handle = root.$modal.open(Content)
    handle.close(5)

    await expect(handle).resolves.toBe(5)
    await settle()
    expect(containerModals()).toHaveLength(0)
    expect(root.$modal.isOpen(handle.name)).toBe(false)
  })

  it('hide(name) and hideAll() in the same tick close them', async () => {
    const named = root.$modal.open(Content, {}, { name: 'x' })
    root.$modal.hide('x', 'gone')
    const other = root.$modal.open(Content)
    root.$modal.hideAll()

    await expect(named).resolves.toBe('gone')
    await expect(other).resolves.toBeUndefined()
    await settle()
    expect(containerModals()).toHaveLength(0)
  })

  it('toggle(name) in the same tick closes it', async () => {
    root.$modal.show(Content, {}, { name: 'y' })
    root.$modal.toggle('y')
    await settle()

    expect(containerModals()).toHaveLength(0)
    expect(root.$modal.isOpen('y')).toBe(false)
  })
})

describe('modals sharing a name', () => {
  it('handle.close and emit("close") close that modal only', async () => {
    const a = root.$modal.open(Content, { text: 'a' }, { name: 'x' })
    const b = root.$modal.open(Content, { text: 'b' }, { name: 'x' })
    await settle()

    a.close('A')
    await expect(a).resolves.toBe('A')
    await settle()
    expect(root.$modal.isOpen('x')).toBe(true)

    document.querySelector('.close').click()
    await expect(b).resolves.toEqual({ via: 'button' })
  })

  it('keeps a listener for "close" passed in the component props', async () => {
    const onClose = vi.fn()
    root.$modal.show(Content, { onClose })
    await settle()

    document.querySelector('.close').click()
    await settle()

    expect(onClose).toHaveBeenCalledWith({ via: 'button' })
    expect(containerModals()).toHaveLength(0)
  })
})
